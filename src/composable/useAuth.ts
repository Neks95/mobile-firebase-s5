import { computed, readonly, ref } from "vue";
import {onAuthStateChanged, signOut, type User} from "firebase/auth";
import { auth } from "@/firebase";
import router from "@/router";
import { getUserRole, UserRole } from "@/services/userService";

const user = ref<User | null>(null);
const ready = ref(false);
const role = ref<UserRole | null>(null);

let resolveAuthReady!: () => void;
export const authReady = new Promise<void>((resolve) => {
  resolveAuthReady = resolve;
});

onAuthStateChanged(auth, async (currentUser) => {
  user.value = currentUser;
  role.value = currentUser ? await getUserRole(currentUser.uid) : null;

  if (!ready.value) {
    ready.value = true;
    resolveAuthReady();
  }
});

 async function logOut() {
  await signOut(auth);
  await router.replace("/");
}

export function useAuth() {
  const isAdmin = computed(() => role.value === 'admin')
  return {
    user: readonly(user),
    ready: readonly(ready),
    logOut,
    role,
    isAdmin
  };
}
