import { computed, ref, watch } from "vue";
import {
  collection,
  doc,
  onSnapshot,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/composable/useAuth";

export interface NouveauJeuNotif {
  id: string;
  jeuId: string;
  titre: string;
  genre?: string;
  message: string;
  lu: boolean;
  createdAt?: unknown;
}

const nouveauxJeux = ref<NouveauJeuNotif[]>([]);
let unsubscribe: (() => void) | null = null;
let ecouteInitialisee = false;
let utilisateurEcoute: string | null = null;

function arreterEcoute() {
  unsubscribe?.();
  unsubscribe = null;
  utilisateurEcoute = null;
}

function demarrerEcoute(uid: string) {
  if (utilisateurEcoute === uid && unsubscribe) return;

  arreterEcoute();
  utilisateurEcoute = uid;

  const notificationsRef = collection(db, "users", uid, "notifications");
  unsubscribe = onSnapshot(
    notificationsRef,
    (snapshot) => {
      if (utilisateurEcoute !== uid) return;
      nouveauxJeux.value = snapshot.docs
        .map((notification) => {
          const data = notification.data();
          const message =
            typeof data.message === "string" ? data.message : "Nouveau jeu ajouté.";

          return {
            id: notification.id,
            jeuId:
              typeof data.jeuId === "string" ? data.jeuId : notification.id,
            titre: message,
            genre: typeof data.genre === "string" ? data.genre : undefined,
            message,
            lu: data.lu === true,
            createdAt: data.createdAt,
          };
        })
        .sort((a, b) => {
          const dateA = a.createdAt as { toMillis?: () => number } | undefined;
          const dateB = b.createdAt as { toMillis?: () => number } | undefined;
          return (dateB?.toMillis?.() ?? 0) - (dateA?.toMillis?.() ?? 0);
        });
    },
    (error) => {
      console.error("Erreur écoute notifications utilisateur :", error);
    }
  );
}

export function useNewGameNotification() {
  const { user } = useAuth();

  if (!ecouteInitialisee) {
    ecouteInitialisee = true;
    watch(
      user,
      (currentUser) => {
        arreterEcoute();
        nouveauxJeux.value = [];
        if (currentUser) demarrerEcoute(currentUser.uid);
      },
      { immediate: true }
    );
  }

  const nombreNouveauxJeux = computed(
    () => nouveauxJeux.value.filter((notification) => !notification.lu).length
  );

  async function marquerCommeLus() {
    const uid = utilisateurEcoute;
    const aMarquer = nouveauxJeux.value.filter((notification) => !notification.lu);
    if (!uid || aMarquer.length === 0) return;

    try {
      for (let debut = 0; debut < aMarquer.length; debut += 500) {
        const lot = writeBatch(db);
        for (const notification of aMarquer.slice(debut, debut + 500)) {
          lot.update(
            doc(db, "users", uid, "notifications", notification.id),
            { lu: true }
          );
        }
        await lot.commit();
      }
    } catch (error) {
      console.error("Impossible de marquer les notifications comme lues :", error);
    }
  }

  function retirerNotification(id: string) {
    nouveauxJeux.value = nouveauxJeux.value.filter(
      (notification) => notification.id !== id
    );
  }

  return {
    nouveauxJeux,
    nombreNouveauxJeux,
    marquerCommeLus,
    retirerNotification,
  };
}
