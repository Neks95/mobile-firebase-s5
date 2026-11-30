import { computed, readonly, ref } from "vue";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/firebase";
import router from "@/router";
import { getUserRole, type UserRole } from "@/services/userService";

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
    if (!ready.value) {
      ready.value = true;
      resolveAuthReady();
    }
    return;
  }

  const userDocRef = doc(db, "users", currentUser.uid);
  unsubscribeRole = onSnapshot(
    userDocRef,
    (snap) => {
      role.value = snap.exists() ? normaliserRole(snap.data()?.role) : "user";
      if (!ready.value) {
        ready.value = true;
        resolveAuthReady();
      }
    },
    async () => {
      role.value = await getUserRole(currentUser.uid);
      if (!ready.value) {
        ready.value = true;
        resolveAuthReady();
      }
    }
  );
});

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
  };
}