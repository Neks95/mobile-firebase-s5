<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Connexion</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="auth-hero">
        <div class="auth-logo">
          <ion-icon :icon="gameControllerOutline" />
        </div>
        <h1 class="auth-title">GameStore</h1>
        <p class="auth-subtitle">Découvrez, notez et suivez vos jeux préférés</p>
      </div>

      <form class="auth-form" @submit.prevent="submit">
        <ion-item class="form-item">
          <ion-icon slot="start" :icon="mailOutline" />
          <ion-input
            v-model="email"
            type="email"
            label="Email"
            label-placement="stacked"
            autocomplete="email"
            placeholder="vous@exemple.com"
            required
          />
        </ion-item>

        <ion-item class="form-item">
          <ion-icon slot="start" :icon="lockClosedOutline" />
          <ion-input
            v-model="password"
            :type="motDePasseVisible ? 'text' : 'password'"
            label="Mot de passe"
            label-placement="stacked"
            autocomplete="current-password"
            placeholder="Votre mot de passe"
            required
          >
            <ion-button
              slot="end"
              fill="clear"
              type="button"
              class="toggle-mdp"
              :aria-label="motDePasseVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              @click="motDePasseVisible = !motDePasseVisible"
            >
              <ion-icon
                slot="icon-only"
                :icon="motDePasseVisible ? eyeOffOutline : eyeOutline"
              />
            </ion-button>
          </ion-input>
        </ion-item>

        <p v-if="error" role="alert" class="error">{{ error }}</p>

        <ion-button expand="block" type="submit" :disabled="enCours" class="submit-btn">
          <ion-spinner v-if="enCours" slot="start" name="crescent" />
          {{ enCours ? "Patientez..." : isRegistering ? "Créer un compte" : "Se connecter" }}
        </ion-button>

        <ion-button
          expand="block"
          fill="clear"
          type="button"
          class="toggle-btn"
          @click="isRegistering = !isRegistering"
        >
          {{ isRegistering ? "Vous avez déjà un compte ? Se connecter" : "Pas encore de compte ? Créer un compte" }}
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import type { User } from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonRouter,
} from "@ionic/vue";
import {
  eyeOffOutline,
  eyeOutline,
  gameControllerOutline,
  lockClosedOutline,
  mailOutline,
} from "ionicons/icons";
import { auth } from "@/firebase";
import router from "@/router";
import { creerProfileUser } from "@/services/userService";
import { insererTousLesJeux } from "@/jeux";
import { traduireErreur } from "@/services/erreurs";

const email = ref("tsiky@gmail.com");
const password = ref("12345678");
const isRegistering = ref(false);
const user = ref<User | null>(null);
const error = ref("");
const ionRouter = useIonRouter();
const enCours = ref(false);

// 👁️ Visibilité du mot de passe
const motDePasseVisible = ref(false);

let unsubscribe: (() => void) | undefined;

onMounted(() => {
  unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    user.value = currentUser;
  });
});

onUnmounted(() => unsubscribe?.());

async function submit() {
  error.value = "";
  enCours.value = true;

  try {
    if (isRegistering.value) {
      const u = await createUserWithEmailAndPassword(auth, email.value, password.value);
      await creerProfileUser(u.user, 'user');
    } else {
      await signInWithEmailAndPassword(auth, email.value, password.value);
    }
    ionRouter.navigate('/accueil','root','replace');
  } catch (err) {
    console.error("Erreur d'authentification :", err);
    error.value = traduireErreur(err, "Échec de l'authentification.");
  } finally {
    enCours.value = false;
  }
}

async function logOut() {
  await signOut(auth);
}
</script>

<style scoped>
ion-content {
  --background: #f4f6fa;
}

.auth-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px 0 24px;
}

.auth-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 22px;
  background: linear-gradient(135deg, #3659d9, #6a85ff);
  color: #fff;
  box-shadow: 0 10px 24px rgba(54, 89, 217, 0.28);
}

.auth-logo ion-icon {
  font-size: 2.2rem;
}

.auth-title {
  margin: 14px 0 4px;
  font-size: 1.6rem;
  font-weight: 800;
  color: #1c2434;
}

.auth-subtitle {
  margin: 0;
  color: #737d90;
  font-size: 0.9rem;
}

.auth-form {
  max-width: 440px;
  margin: 0 auto;
}

.form-item {
  --background: #ffffff;
  --border-radius: 14px;
  margin-bottom: 12px;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(25, 35, 55, 0.05);
}

.form-item ion-icon {
  color: #3659d9;
  font-size: 1.2rem;
  margin-right: 6px;
}

/* 👁️ Bouton toggle mot de passe */
.toggle-mdp {
  margin: 0;
  height: 34px;
  width: 34px;
  --padding-start: 0;
  --padding-end: 0;
  --color: #737d90;
}

.toggle-mdp ion-icon {
  font-size: 1.15rem;
  margin: 0;
}

.error {
  margin: 0 4px 12px;
  color: #c62828;
  font-size: 0.85rem;
  text-align: center;
}

.submit-btn {
  margin-top: 8px;
  --border-radius: 14px;
  font-weight: 700;
}

.toggle-btn {
  margin-top: 4px;
  font-size: 0.85rem;
  text-transform: none;
}

.seed-box {
  max-width: 440px;
  margin: 24px auto 0;
  text-align: center;
}

.seed-message {
  margin: 8px 4px 0;
  font-size: 0.85rem;
  color: #3659d9;
  text-align: center;
}
</style>
