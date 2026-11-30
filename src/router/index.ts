import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { auth } from '@/firebase';
import { onAuthStateChanged } from 'firebase/auth';

import Login from '../views/Login.vue';
import Accueil from '@/views/Accueil.vue';
import Fiche from '@/views/Fiche.vue';
import AjouterJeu from '@/views/AjouterJeu.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: Login,
    meta: { requiresAuth: false, roles: ['user', 'admin'] },
  },
  {
    path: '/accueil',
    name: 'Accueil',
    component: Accueil,
    meta: { requiresAuth: true, roles: ['user', 'admin'] },
  },
  {
    path: '/jeux/:id',
    name: 'Fiche',
    component: Fiche,
    meta: { requiresAuth: true, roles: ['user', 'admin'] },
  },
  {
    path: '/ajouter',
    name: 'AjouterJeu',
    component: AjouterJeu,
    meta: { requiresAuth: false, roles: ['user', 'admin'] },
  },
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

  if (to.meta.requiresAuth === true && !estConnecte) {
    return '/home';
  }
});

export default router;
