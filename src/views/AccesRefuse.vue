<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Accès refusé</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="refuse-box">
        <ion-icon :icon="lockClosedOutline" class="refuse-icon" />
        <h1>Accès refusé</h1>
        <p>Vous n'avez pas les droits nécessaires pour accéder à cette page.</p>
        <ion-button expand="block" @click="retourner">Retour à l'accueil</ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonTitle,
  IonToolbar,
} from "@ionic/vue";
import { lockClosedOutline } from "ionicons/icons";
import { useRouter } from "vue-router";

const router = useRouter();

function retourner() {
  router.replace("/accueil");
}
</script>

<style scoped>
ion-content {
  --background: #f4f6fa;
}

.refuse-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 64px 16px;
}

.refuse-icon {
  font-size: 4rem;
  color: #c62828;
}

.refuse-box h1 {
  margin: 16px 0 8px;
  font-size: 1.4rem;
  color: #1c2434;
}

.refuse-box p {
  margin: 0 0 24px;
  color: #737d90;
  max-width: 320px;
}
</style>
