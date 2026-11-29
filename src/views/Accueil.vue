<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title class="app-title">Jeux</ion-title>
        <ion-buttons slot="end">
          <div class="user-box">
            <div class="user-avatar">{{ init }}</div>
            <div class="user-info">
              <span class="email">{{ user?.email }}</span>
            </div>
            <ion-button
              fill="clear"
              color="danger"
              @click="logOut()"
            >
              <ion-icon slot="icon-only" :icon="logOutOutline" />
            </ion-button>
          </div>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="header-row">
        <h2 class="section-title">Catalogue de jeux du moment</h2>
        <ion-button
          
          size="small"
          fill="outline"
          :disabled="insertionEnCours || chargement"
          @click="reinsererJeuxTest"
        >
          <ion-icon slot="start" :icon="refreshOutline" />
          {{ insertionEnCours ? "Insertion..." : "Réinsérer jeux test" }}
        </ion-button>
      </div>

      <p v-if="messageSeed" class="feedback-msg success-msg">{{ messageSeed }}</p>
      <p v-if="erreurSeed" class="feedback-msg error-msg">{{ erreurSeed }}</p>

      <div v-if="chargement" class="spinner-container">
        <ion-spinner name="crescent"></ion-spinner>
      </div>
      <ion-grid v-else>
        <ion-row>
          <ion-col
            v-for="jeu in jeux"
            :key="jeu.id ?? jeu.titre"
            size="12"
            size-md="6"
            size-lg="4"
          >
            <JeuxCard :jeux="jeu" />
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonPage,
  IonRow,
  IonTitle,
  IonToolbar,
  IonSpinner,
} from "@ionic/vue";
import { logOutOutline, refreshOutline } from "ionicons/icons";
import { useAuth } from "@/composable/useAuth";
import { getJeux, insererTousLesJeux, type Jeu } from "@/jeux";
import JeuxCard from "@/views/JeuxCard.vue";

const { user, isAdmin, logOut } = useAuth();

const jeux = ref<Jeu[] | undefined | null>(null);
const chargement = ref(true);
const insertionEnCours = ref(false);
const messageSeed = ref("");
const erreurSeed = ref("");

const init = computed(
  () => user.value?.email?.charAt(0).toUpperCase() ?? "?"
);

async function charger() {
  try {
    jeux.value = await getJeux();
  } catch (error) {
    console.error(error);
  } finally {
    chargement.value = false;
  }
}

async function reinsererJeuxTest() {
  if (insertionEnCours.value) return;

  insertionEnCours.value = true;
  messageSeed.value = "";
  erreurSeed.value = "";

  try {
    await insererTousLesJeux();
    await charger();
    messageSeed.value = "Les jeux de test ont bien été insérés.";
  } catch (error) {
    console.error(error);
    erreurSeed.value =
      error instanceof Error
        ? error.message
        : "Erreur lors de l'insertion des jeux de test.";
  } finally {
    insertionEnCours.value = false;
  }
}

onMounted(charger);
</script>

<style scoped>
ion-toolbar {
  --background: #141b2b;
  --color: #ffffff;
}

.app-title {
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.user-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--ion-color-primary);
  color: #ffffff;
  font-weight: 700;
  font-size: 1rem;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  text-align: right;
}

.salut {
  font-size: 0.7rem;
  opacity: 0.75;
}

.email {
  font-size: 0.78rem;
  font-weight: 600;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

ion-content {
  --background: #f4f6fa;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin: 18px 16px 6px;
}

.section-title {
  margin: 0;
  color: #1c2434;
  font-size: 1.15rem;
  font-weight: 700;
}

.feedback-msg {
  margin: 6px 16px 0;
  font-size: 0.85rem;
  font-weight: 600;
}

.success-msg {
  color: #157347;
}

.error-msg {
  color: #b02a37;
}

.spinner-container {
  display: flex;
  justify-content: center;
  padding: 48px 0;
}

.spinner-container ion-spinner {
  color: var(--ion-color-primary);
}

/* Sur petit écran, on cache le texte pour garder de la place */
@media (max-width: 480px) {
  .user-info {
    display: none;
  }
}
</style>