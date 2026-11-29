import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { authReady } from '@/composable/useAuth';
import { auth } from '@/firebase';

import Login from '../views/Login.vue';
import Accueil from "@/views/Accueil.vue";
import {onAuthStateChanged} from "firebase/auth";
import Fiche from '@/views/Fiche.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: Login,
    meta: { requiresAuth: true, roles: ['user', 'admin'] }
  },
  {
    path : '/accueil',
    name : 'Accueil' ,
    component: Accueil,
    meta: { requiresAuth: true, roles: ['user', 'admin'] }
  },
  {
    path: '/jeux/:id',
    name: 'Fiche',
    component: Fiche,
    meta: { requiresAuth: true, roles: ['user', 'admin'] }
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

const authPrete = new Promise<void>((resolve) => {
  const desabonner = onAuthStateChanged(auth, () => {
    desabonner();
    resolve();
  });
});

router.beforeEach(async (to) => {
  await authPrete;
  const estConnecte = !!auth.currentUser;

  if (to.path !== '/home' && !estConnecte) {
    return '/home';
  }
})

export default router;
