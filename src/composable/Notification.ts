import { computed, ref, watch } from "vue";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase"; 
import { useAuth } from "@/composable/useAuth";

export interface NouveauJeuNotif {
  id: string;
  titre: string;
  genre?: string;
}

const nouveauxJeux = ref<NouveauJeuNotif[]>([]);
let unsubscribe: (() => void) | null = null;
let ecouteInitialisee = false;

function arreterEcoute() {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
}

function demarrerEcoute() {
  if (unsubscribe) return; // Évite de créer plusieurs listeners simultanés

  let initialSnapshotDone = false;
  const jeuxRef = collection(db, "jeux");

  unsubscribe = onSnapshot(
    jeuxRef,
    (snapshot) => {
      if (!initialSnapshotDone) {
        initialSnapshotDone = true;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const data = change.doc.data();
          const dejaPresent = nouveauxJeux.value.some((j) => j.id === change.doc.id);
          if (!dejaPresent) {
            nouveauxJeux.value.unshift({
              id: change.doc.id,
              titre: data.titre || "Nouveau jeu",
              genre: data.genre,
            });
          }
        }
      });
    },
    (error) => {
      console.error("Erreur écoute nouveaux jeux :", error);
    }
  );
}

export function useNewGameNotification() {
  const { user, isAdmin } = useAuth();

  // Démarre l'observateur d'authentification une seule fois pour toute l'app
  if (!ecouteInitialisee) {
    ecouteInitialisee = true;
    watch(
      [user, isAdmin],
      ([currentUser, admin]) => {
        if (currentUser && !admin) {
          demarrerEcoute();
        } else {
          arreterEcoute();
          nouveauxJeux.value = [];
        }
      },
      { immediate: true }
    );
  }

  const nombreNouveauxJeux = computed(() => nouveauxJeux.value.length);

  function marquerCommeLus() {
    nouveauxJeux.value = [];
  }

  function retirerNotification(id: string) {
    nouveauxJeux.value = nouveauxJeux.value.filter((j) => j.id !== id);
  }

  return {
    nouveauxJeux,
    nombreNouveauxJeux,
    marquerCommeLus,
    retirerNotification,
  };
}