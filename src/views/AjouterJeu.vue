<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" />
        </ion-buttons>
        <ion-title>Ajouter un jeu</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form @submit.prevent="submit">
        <ion-list>
          <ion-item>
            <ion-input
              v-model="titre"
              label="Titre"
              label-placement="stacked"
              placeholder="Nom du jeu"
              required
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="genre"
              label="Genre"
              label-placement="stacked"
              placeholder="Ex. RPG, Sport..."
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="editeur"
              label="Éditeur"
              label-placement="stacked"
              placeholder="Ex. Nintendo..."
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="anneeSortie"
              label="Année de sortie"
              label-placement="stacked"
              type="number"
              placeholder="2024"
            />
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Catégorie</ion-label>
            <ion-segment v-model="categorie">
              <ion-segment-button value="Solo">
                <ion-label>Solo</ion-label>
              </ion-segment-button>
              <ion-segment-button value="Multiplayer">
                <ion-label>Multiplayer</ion-label>
              </ion-segment-button>
            </ion-segment>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Plateformes</ion-label>
            <ion-select v-model="plateforme" :multiple="true" interface="action-sheet">
              <ion-select-option v-for="p in plateformes" :key="p" :value="p">
                {{ p }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="prix"
              label="Prix ($)"
              label-placement="stacked"
              type="number"
              step="0.01"
              placeholder="0 pour gratuit"
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="avis"
              label="Note (avis)"
              label-placement="stacked"
              type="number"
              step="0.1"
              min="0"
              max="5"
              placeholder="4.5"
            />
          </ion-item>

          <ion-item>
            <ion-label position="stacked">PEGI</ion-label>
            <ion-select v-model="pegi" interface="action-sheet">
              <ion-select-option :value="3">3</ion-select-option>
              <ion-select-option :value="7">7</ion-select-option>
              <ion-select-option :value="12">12</ion-select-option>
              <ion-select-option :value="16">16</ion-select-option>
              <ion-select-option :value="18">18</ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="taille"
              label="Taille (Go)"
              label-placement="stacked"
              type="number"
              step="0.1"
              placeholder="50"
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="photoCouverture"
              label="Photo de couverture (chemin)"
              label-placement="stacked"
              placeholder="/photos/mon-jeu.jpg"
            />
          </ion-item>

          <ion-item>
            <ion-input
              v-model="photoDetail"
              label="Photos détail (séparées par des virgules)"
              label-placement="stacked"
              placeholder="/photos/detail1.jpg, /photos/detail2.jpg"
            />
          </ion-item>

          <ion-item lines="none">
            <ion-checkbox v-model="enligne" />
            <ion-label>Jouable en ligne</ion-label>
          </ion-item>

          <ion-item lines="none">
            <ion-checkbox v-model="enLocal" />
            <ion-label>Multijoueur local</ion-label>
          </ion-item>
        </ion-list>

        <p v-if="erreur" class="erreur" role="alert">{{ erreur }}</p>

        <ion-button expand="block" type="submit" :disabled="envoi">
          {{ envoi ? "Ajout en cours..." : "Ajouter le jeu" }}
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from "@ionic/vue";
import { ajouterUnJeu, type Jeu } from "@/jeux";

const router = useRouter();

const plateformes = [
  "PC",
  "PS4",
  "PS5",
  "Xbox One",
  "Xbox Series",
  "Nintendo Switch",
  "Wii U",
  "Mobile",
];

const titre = ref("");
const genre = ref("");
const editeur = ref("");
const anneeSortie = ref("");
const categorie = ref("Solo");
const plateforme = ref<string[]>([]);
const prix = ref("");
const avis = ref("");
const pegi = ref("12");
const taille = ref("");
const photoCouverture = ref("");
const photoDetail = ref("");
const enligne = ref(false);
const enLocal = ref(false);

const erreur = ref("");
const envoi = ref(false);

async function submit() {
  erreur.value = "";

  if (!titre.value.trim()) {
    erreur.value = "Le titre est requis.";
    return;
  }

  const photo_detail = photoDetail.value
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const jeu: Jeu = {
    titre: titre.value.trim(),
    genre: genre.value.trim(),
    editeur: editeur.value.trim(),
    anneeSortie: Number(anneeSortie.value) || 0,
    categorie: categorie.value === "Multiplayer" ? "Multiplayer" : "Solo",
    plateforme: plateforme.value,
    prix: prix.value.trim() || "0",
    avis: Number(avis.value) || 0,
    pegi: Number(pegi.value) || 3,
    taille: Number(taille.value) || 0,
    photo_couverture: photoCouverture.value.trim(),
    photo_detail,
    enligne: enligne.value,
    enLocal: enLocal.value,
  };

  envoi.value = true;
  try {
    await ajouterUnJeu(jeu);
    router.replace("/accueil");
  } catch (e) {
    erreur.value =
      e instanceof Error ? e.message : "Erreur lors de l'ajout du jeu.";
  } finally {
    envoi.value = false;
  }
}
</script>

<style scoped>
.erreur {
  color: #c62828;
  font-size: 0.9rem;
  margin: 8px 4px;
}
</style>
