import { Capacitor, CapacitorHttp } from "@capacitor/core";
import {
  collection,
  deleteField,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/firebase";

interface ServiceAccount {
  project_id: string;
  private_key: string;
  client_email: string;
  token_uri?: string;
}

interface OAuthTokenResponse {
  access_token?: string;
  expires_in?: number;
  error_description?: string;
  error?: string;
}

interface FcmSendResponse {
  error?: {
    message?: string;
    status?: string;
    details?: Array<{ errorCode?: string }>;
  };
}

const serviceAccountFiles = import.meta.glob<ServiceAccount>(
  "@/assets/firebase-service-account.json",
  { eager: true, import: "default" }
);

let cachedAccessToken: string | null = null;
let accessTokenExpiresAt = 0;

function getServiceAccount(): ServiceAccount {
  const serviceAccount = Object.values(serviceAccountFiles)[0];

  if (
    !serviceAccount?.project_id ||
    !serviceAccount.client_email ||
    !serviceAccount.private_key
  ) {
    throw new Error(
      "Clé de compte de service manquante ou invalide. Ajoutez " +
        "src/assets/firebase-service-account.json (voir src/assets/README.md)."
    );
  }

  return serviceAccount;
}

function encodeBase64Url(value: string | Uint8Array): string {
  const bytes =
    typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodePrivateKey(pem: string): ArrayBuffer {
  const base64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");
  const binary = atob(base64);
  const keyBuffer = new ArrayBuffer(binary.length);
  const keyBytes = new Uint8Array(keyBuffer);
  for (let index = 0; index < binary.length; index += 1) {
    keyBytes[index] = binary.charCodeAt(index);
  }
  return keyBuffer;
}

async function createSignedJwt(serviceAccount: ServiceAccount): Promise<string> {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = encodeBase64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: serviceAccount.token_uri || "https://oauth2.googleapis.com/token",
      iat: nowInSeconds,
      exp: nowInSeconds + 3600,
    })
  );
  const unsignedToken = `${header}.${claims}`;

  const privateKey = await crypto.subtle.importKey(
    "pkcs8",
    decodePrivateKey(serviceAccount.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    privateKey,
    new TextEncoder().encode(unsignedToken)
  );

  return `${unsignedToken}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export function getFcmProjectId(): string {
  return getServiceAccount().project_id;
}

export async function obtenirAccessTokenFcm(): Promise<string> {
  if (Capacitor.getPlatform() !== "android") {
    throw new Error("L'envoi FCM depuis le compte de service est prévu pour Android.");
  }

  if (cachedAccessToken && Date.now() < accessTokenExpiresAt) {
    return cachedAccessToken;
  }

  const serviceAccount = getServiceAccount();
  const tokenUrl =
    serviceAccount.token_uri || "https://oauth2.googleapis.com/token";
  const assertion = await createSignedJwt(serviceAccount);
  const response = await CapacitorHttp.post({
    url: tokenUrl,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    data: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
    responseType: "json",
  });

  const body = response.data as OAuthTokenResponse;
  if (response.status < 200 || response.status >= 300 || !body.access_token) {
    throw new Error(
      body.error_description || body.error || `Échec OAuth (${response.status}).`
    );
  }

  cachedAccessToken = body.access_token;
  accessTokenExpiresAt =
    Date.now() + Math.max((body.expires_in ?? 3600) - 60, 0) * 1000;

  return cachedAccessToken;
}

export async function envoyerNotificationNouveauJeu(
  jeuId: string,
  titre: string
): Promise<{ total: number; envoyes: number; echecs: number }> {
  const utilisateurs = await getDocs(collection(db, "users"));
  const message = `${titre} vient d'être ajouté.`;

  for (let debut = 0; debut < utilisateurs.docs.length; debut += 500) {
    const lot = writeBatch(db);
    const tranche = utilisateurs.docs.slice(debut, debut + 500);

    for (const utilisateur of tranche) {
      lot.set(
        doc(db, "users", utilisateur.id, "notifications", jeuId),
        {
          jeuId,
          titre: "Nouveau jeu disponible",
          message,
          lu: false,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    await lot.commit();
  }

  const destinataires = utilisateurs.docs.flatMap((utilisateur) => {
    const token = utilisateur.data().fcmToken;
    return typeof token === "string" && token.length > 0
      ? [{ uid: utilisateur.id, token }]
      : [];
  });

  if (destinataires.length === 0) {
    return { total: 0, envoyes: 0, echecs: 0 };
  }

  const accessToken = await obtenirAccessTokenFcm();
  const endpoint = `https://fcm.googleapis.com/v1/projects/${getFcmProjectId()}/messages:send`;
  let envoyes = 0;
  let echecs = 0;

  for (const destinataire of destinataires) {
    try {
      const response = await CapacitorHttp.post({
        url: endpoint,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        data: {
          message: {
            token: destinataire.token,
            notification: {
              title: "Nouveau jeu disponible",
              body: message,
            },
            data: { jeuId },
            android: { priority: "HIGH" },
          },
        },
        responseType: "json",
      });

      const body = response.data as FcmSendResponse;
      if (response.status >= 200 && response.status < 300) {
        envoyes += 1;
        continue;
      }

      const tokenInvalide =
        response.status === 404 ||
        body.error?.details?.some(
          (detail) => detail.errorCode === "UNREGISTERED"
        );

      if (tokenInvalide) {
        await updateDoc(doc(db, "users", destinataire.uid), {
          fcmToken: deleteField(),
          fcmTokenUpdatedAt: deleteField(),
        });
      } else {
        echecs += 1;
        console.error(
          `Échec d'envoi FCM pour ${destinataire.uid} :`,
          body.error?.message || response.status
        );
      }
    } catch (error) {
      echecs += 1;
      console.error(`Erreur d'envoi FCM pour ${destinataire.uid} :`, error);
    }
  }

  return { total: destinataires.length, envoyes, echecs };
}
