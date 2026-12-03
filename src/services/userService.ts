import { db } from "@/firebase";
import { User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

export type UserRole = 'admin' | 'user';

export interface userProfile{
    uid: string
    email: string
    role: UserRole;
    createdAt?: unknown;
}

export async function creerProfileUser(user: User, role: UserRole = 'user' ) {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if(!userSnap.exists()){
        await setDoc(userRef,{
            uid: user.uid,
            email: user.email,
            role,
            createdAt: serverTimestamp(),
        })
    }
}

// Dans userService.ts
export async function getUserRole(uid: string): Promise<UserRole> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    return 'user';
  }

  const rawRole = String(userSnap.data().role ?? '').trim();
  return rawRole === 'admin' ? 'admin' : 'user';
}