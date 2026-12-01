import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/firebase";

let activeUid: string | null = null;
let setupPromise: Promise<void> | null = null;
let listenerHandles: PluginListenerHandle[] = [];
let registrationGeneration = 0;

async function saveFcmToken(uid: string, token: string, generation: number) {
  if (!token || activeUid !== uid || generation !== registrationGeneration) return;

  try {
    await updateDoc(doc(db, "users", uid), {
      fcmToken: token,
      fcmTokenUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Impossible d'enregistrer le token FCM :", error);
  }
}

async function stopRegistration() {
  registrationGeneration += 1;
  activeUid = null;
  setupPromise = null;

  const handles = listenerHandles;
  listenerHandles = [];
  await Promise.all(handles.map((handle) => handle.remove()));
}

export async function enregistrerTokenFcm(uid: string) {
  if (Capacitor.getPlatform() !== "android") return;
  if (activeUid === uid && setupPromise) return setupPromise;

  await stopRegistration();
  activeUid = uid;
  const generation = registrationGeneration;

  setupPromise = (async () => {
    const permission = await PushNotifications.requestPermissions();
    if (permission.receive !== "granted") {
      console.info("L'utilisateur n'a pas autorisé les notifications.");
      return;
    }

    listenerHandles.push(
      await PushNotifications.addListener("registration", ({ value }) => {
        void saveFcmToken(uid, value, generation);
      })
    );
    listenerHandles.push(
      await PushNotifications.addListener("registrationError", (error) => {
        console.error("Erreur d'enregistrement FCM :", error);
      })
    );

    await PushNotifications.register();
  })().catch((error: unknown) => {
    console.error("Impossible d'activer les notifications FCM :", error);
  });

  return setupPromise;
}

export async function arreterEnregistrementTokenFcm() {
  await stopRegistration();
}
