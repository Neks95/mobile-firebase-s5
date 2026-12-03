import { computed, readonly, ref, watch } from "vue";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/firebase";
import router from "@/router";
import { getUserRole, type UserRole } from "@/services/userService";
import {
  arreterEnregistrementTokenFcm,
  enregistrerTokenFcm,
} from "@/services/fcmService";

const user = ref<User | null>(null);
const ready = ref(false);
const role = ref<UserRole | null>(null);

let resolveAuthReady!: () => void;
export const authReady = new Promise<void>((resolve) => {
  resolveAuthReady = resolve;
});

let unsubscribeRole: (() => void) | null = null;

function normaliserRole(raw: unknown): UserRole {
  return String(raw ?? "").trim() === "admin" ? "admin" : "user";
}

onAuthStateChanged(auth, (currentUser) => {
  user.value = currentUser;

  if (unsubscribeRole) {
    unsubscribeRole();
    unsubscribeRole = null;
  }

  if (!currentUser) {
    role.value = null;
    void arreterEnregistrementTokenFcm();
    if (!ready.value) {
      ready.value = true;
      resolveAuthReady();
    }
    return;
  }

  role.value = null;

  const userDocRef = doc(db, "users", currentUser.uid);
  unsubscribeRole = onSnapshot(
    userDocRef,
    (snap) => {
      role.value = snap.exists() ? normaliserRole(snap.data()?.role) : "user";
      if (snap.exists()) {
        void enregistrerTokenFcm(currentUser.uid);
      } else {
        void arreterEnregistrementTokenFcm();
      }
      if (!ready.value) {
        ready.value = true;
        resolveAuthReady();
      }
    },
    async () => {
      role.value = await getUserRole(currentUser.uid);
      void enregistrerTokenFcm(currentUser.uid);
      if (!ready.value) {
        ready.value = true;
        resolveAuthReady();
      }
    }
  );
});

watch(user, (currentUser) => {
  if (!currentUser) return;
  void router.isReady().then(() => {
    const path = router.currentRoute.value.path;
    if (path === "/home" || path === "/") {
      void router.replace("/accueil");
    }
  });
});

function attendreRoleResolu(): Promise<void> {
  if (role.value !== null) return Promise.resolve();
  return new Promise((resolve) => {
    const stop = watch(role, (valeur) => {
      if (valeur !== null) {
        stop();
        resolve();
      }
    });
  });
}

async function logOut() {
  await signOut(auth);
  await router.replace("/");
}

export function useAuth() {
  const isAdmin = computed(() => role.value === "admin");
  return {
    user: readonly(user),
    ready: readonly(ready),
    logOut,
    role,
    isAdmin,
    attendreRoleResolu,
  };
}
