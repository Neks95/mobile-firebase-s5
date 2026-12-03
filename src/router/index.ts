import { createRouter, createWebHistory } from "@ionic/vue-router";
import type { RouteRecordRaw } from "vue-router";

import { auth } from "@/firebase";
import { authReady, useAuth } from "@/composable/useAuth";

import Login from "../views/Login.vue";
import Accueil from "@/views/Accueil.vue";
import Fiche from "@/views/Fiche.vue";
import AjouterJeu from "@/views/AjouterJeu.vue";
import AccesRefuse from "@/views/AccesRefuse.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/home",
  },
  {
    path: "/home",
    name: "Home",
    component: Login,
    meta: { requiresAuth: false },
  },
  {
    path: "/accueil",
    name: "Accueil",
    component: Accueil,
    meta: { requiresAuth: true, roles: ["user", "admin"] },
  },
  {
    path: "/jeux/:id",
    name: "Fiche",
    component: Fiche,
    meta: { requiresAuth: true, roles: ["user", "admin"] },
  },
  {
    path: "/ajouter",
    name: "AjouterJeu",
    component: AjouterJeu,
    meta: { requiresAuth: true, roles: ["admin"] },
  },
  {
    path: "/modifier/:id",
    name: "ModifierJeu",
    component: AjouterJeu,
    meta: { requiresAuth: true, roles: ["admin"] },
  },
  {
    path: "/refuser",
    name: "Refuser",
    component: AccesRefuse,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  await authReady;
  const estConnecte = !!auth.currentUser;

  if (to.meta.requiresAuth === true && !estConnecte) {
    return "/home";
  }

  const rolesAutorises = to.meta.roles as string[] | undefined;
  if (rolesAutorises && rolesAutorises.length > 0) {
    if (!estConnecte) {
      return "/home";
    }

    const { role, attendreRoleResolu } = useAuth();
    // Attend que le rôle soit chargé avant de vérifier les permissions
    await attendreRoleResolu();
    if (!role.value || !rolesAutorises.includes(role.value)) {
      return "/refuser";
    }
  }
});

export default router;