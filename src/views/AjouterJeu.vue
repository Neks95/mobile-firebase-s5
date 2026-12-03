<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" />
        </ion-buttons>
        <ion-title>{{ estEdition ? "Modifier le jeu" : "Ajouter un jeu" }}</ion-title>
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

          <!-- Genre : dropdown des existants ou nouveau genre -->
          <ion-item>
            <ion-label position="stacked">Genre</ion-label>
            <ion-select
              v-model="genreSelection"
              interface="action-sheet"
              placeholder="Choisir un genre"
            >
              <ion-select-option v-for="g in genresDisponibles" :key="g" :value="g">
                {{ g }}
              </ion-select-option>
              <ion-select-option value="__nouveau__">
                + Nouveau genre...
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item v-if="genreSelection === '__nouveau__'">
            <ion-input
              v-model="nouveauGenre"
              label="Nom du nouveau genre"
              label-placement="stacked"
              placeholder="Ex. Metroidvania, Stratégie..."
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

          <!-- Upload photo de couverture -->
          <ion-item lines="none">
            <div class="upload-section">
              <ion-label>Photo de couverture</ion-label>
              <input
                ref="coverInputRef"
                type="file"
                accept="image/*"
                hidden
                @change="onCoverSelected"
              />
              <ion-button
                type="button"
                fill="outline"
                size="small"
                :disabled="uploadingCover"
                @click="coverInputRef?.click()"
              >
                <ion-spinner v-if="uploadingCover" slot="start" name="crescent" />
                {{ uploadingCover ? "Envoi..." : "Choisir une couverture" }}
              </ion-button>

              <img
                v-if="photoCouverture"
                :src="photoCouverture"
                alt="Couverture"
                class="preview-cover"
              />
            </div>
          </ion-item>

          <!-- Upload photos détail (multiple) -->
          <ion-item lines="none">
            <div class="upload-section">
              <ion-label>Photos détail</ion-label>
              <input
                ref="detailInputRef"
                type="file"
                accept="image/*"
                multiple
                hidden
                @change="onDetailsSelected"
              />
              <ion-button
                type="button"
                fill="outline"
                size="small"
                :disabled="uploadingDetails"
                @click="detailInputRef?.click()"
              >
                <ion-spinner v-if="uploadingDetails" slot="start" name="crescent" />
                {{ uploadingDetails ? "Envoi..." : "Ajouter des photos détail" }}
              </ion-button>

              <div v-if="photoDetailList.length" class="details-grid">
                <div
                  v-for="(url, index) in photoDetailList"
                  :key="url + index"
                  class="detail-thumb"
                >
                  <img :src="url" :alt="`Détail ${index + 1}`" />
                  <ion-button
                    type="button"
                    size="small"
                    color="danger"
                    fill="solid"
                    @click="removeDetailPhoto(index)"
                  >
                    ×
                  </ion-button>
                </div>
              </div>
            </div>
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

        <ion-button
          expand="block"
          type="submit"
          :disabled="envoi || uploadingCover || uploadingDetails"
        >
          {{ envoi ? (estEdition ? "Modification en cours..." : "Ajout en cours...") : (estEdition ? "Modifier le jeu" : "Ajouter le jeu") }}
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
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
  IonSpinner,
  IonTitle,
  IonToolbar,
  toastController,
} from "@ionic/vue";
import { ajouterUnJeu, getJeuById, getJeux, mettreAJourJeu, type Jeu } from "@/jeux";
import { envoyerNotificationNouveauJeu } from "@/services/fcmSender";
import { traduireErreur } from "@/services/erreurs";

const CLOUD_NAME = "p14xlmbv";
const UPLOAD_PRESET = "jeux_mobile_unsigned";

const router = useRouter();
const route = useRoute();

const jeuId = computed(() => {
  const id = route.params.id;
  return Array.isArray(id) ? id[0] : id;
});
const estEdition = computed(() => !!jeuId.value);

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

// Genres par défaut + genres existants récupérés depuis Firestore
const genresDisponibles = ref<string[]>([
  "Action-Aventure",
  "Aventure",
  "Bac à sable",
  "Battle Royale",
  "Combat",
  "Course",
  "FPS",
  "Horreur",
  "Plateforme",
  "Roguelike",
  "RPG",
  "Simulation",
  "Social",
  "Sport",
]);

const titre = ref("");
const genreSelection = ref("");
const nouveauGenre = ref("");
const editeur = ref("");
const anneeSortie = ref("");
const categorie = ref("Solo");
const plateforme = ref<string[]>([]);
const prix = ref("");
const avis = ref("");
const pegi = ref(12);
const taille = ref("");
const photoCouverture = ref("");
const photoDetailList = ref<string[]>([]);
const enligne = ref(false);
const enLocal = ref(false);

const coverInputRef = ref<HTMLInputElement | null>(null);
const detailInputRef = ref<HTMLInputElement | null>(null);
const uploadingCover = ref(false);
const uploadingDetails = ref(false);

const erreur = ref("");
const envoi = ref(false);

onMounted(async () => {
  try {
    const jeux = await getJeux();
    const existants = jeux.map((j) => j.genre.trim()).filter(Boolean);
    genresDisponibles.value = Array.from(
      new Set([...genresDisponibles.value, ...existants])
    ).sort((a, b) => a.localeCompare(b, "fr"));
  } catch {
    // Garde la liste par défaut si Firestore est inaccessible
  }

  // En mode édition, charge le jeu et pré-remplit le formulaire.
  if (estEdition.value && jeuId.value) {
    try {
      const jeu = await getJeuById(jeuId.value);
      remplirFormulaire(jeu);
    } catch (e) {
      erreur.value = traduireErreur(e, "Impossible de charger le jeu à modifier.");
    }
  }
});

async function uploadToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Échec de l'envoi vers Cloudinary.");
  }

  // Retourne l'URL optimisée cohérente avec vos autres jeux
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,w_500/${data.public_id}`;
}

async function onCoverSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  erreur.value = "";
  uploadingCover.value = true;
  try {
    photoCouverture.value = await uploadToCloudinary(file);
  } catch (e) {
    erreur.value =
      e instanceof Error ? e.message : "Erreur lors de l'upload de la couverture.";
  } finally {
    uploadingCover.value = false;
    input.value = "";
  }
}

async function onDetailsSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = input.files ? Array.from(input.files) : [];
  if (!files.length) return;

  erreur.value = "";
  uploadingDetails.value = true;
  try {
    const urls = await Promise.all(files.map((file) => uploadToCloudinary(file)));
    photoDetailList.value.push(...urls);
  } catch (e) {
    erreur.value =
      e instanceof Error ? e.message : "Erreur lors de l'upload des photos détail.";
  } finally {
    uploadingDetails.value = false;
    input.value = "";
  }
}

function removeDetailPhoto(index: number) {
  photoDetailList.value.splice(index, 1);
}

async function submit() {
  erreur.value = "";

  if (!titre.value.trim()) {
    erreur.value = "Le titre est requis.";
    return;
  }

  const genreFinal =
    genreSelection.value === "__nouveau__"
      ? nouveauGenre.value.trim()
      : genreSelection.value.trim();

  if (!genreFinal) {
    erreur.value = "Veuillez sélectionner ou saisir un genre.";
    return;
  }

  const jeuBase: Omit<Jeu, "nbAvis" | "sommeNotes"> = {
    titre: titre.value.trim(),
    genre: genreFinal,
    editeur: editeur.value.trim(),
    anneeSortie: Number(anneeSortie.value) || 0,
    categorie: categorie.value === "Multiplayer" ? "Multiplayer" : "Solo",
    plateforme: plateforme.value,
    prix: prix.value.trim() || "0",
    avis: Number(avis.value) || 0,
    pegi: Number(pegi.value) || 3,
    taille: Number(taille.value) || 0,
    photo_couverture: photoCouverture.value,
    photo_detail:
      photoDetailList.value.length > 0
        ? photoDetailList.value
        : photoCouverture.value
          ? [photoCouverture.value]
          : [],
    enligne: enligne.value,
    enLocal: enLocal.value,
  };

  envoi.value = true;
  try {
    if (estEdition.value && jeuId.value) {
      // En édition, on ne touche pas à nbAvis / sommeNotes (notes des utilisateurs).
      await mettreAJourJeu(jeuId.value, jeuBase);
      const toast = await toastController.create({
        message: "Le jeu a été modifié avec succès !",
        duration: 2500,
        position: "bottom",
        color: "success",
      });
      await toast.present();
    } else {
      const nouveauJeu: Jeu = {
        ...jeuBase,
        nbAvis: 0,
        sommeNotes: Number(avis.value) || 0,
      };
      const id = await ajouterUnJeu(nouveauJeu);
      try {
        const resultat = await envoyerNotificationNouveauJeu(id, nouveauJeu.titre);
        if (resultat.echecs > 0) {
          console.warn("Certaines notifications n'ont pas pu être envoyées.");
        }
      } catch (notificationError) {
        console.error(
          "Le jeu est ajouté, mais l'envoi des notifications a échoué :",
          notificationError
        );
      }

      const toast = await toastController.create({
        message: "Le jeu a été ajouté avec succès !",
        duration: 2500,
        position: "bottom",
        color: "success",
      });
      await toast.present();
    }

    // Réinitialise le formulaire avant de naviguer.
    resetFormulaire();
    router.replace("/accueil");
  } catch (e) {
    console.error("Erreur lors de l'enregistrement du jeu :", e);
    erreur.value = traduireErreur(e, "Erreur lors de l'enregistrement du jeu.");
    const toast = await toastController.create({
      message: erreur.value,
      duration: 3000,
      position: "bottom",
      color: "danger",
    });
    await toast.present();
  } finally {
    envoi.value = false;
  }
}

function remplirFormulaire(jeu: Jeu) {
  titre.value = jeu.titre ?? "";
  genreSelection.value = jeu.genre ?? "";
  editeur.value = jeu.editeur ?? "";
  anneeSortie.value = String(jeu.anneeSortie ?? "");
  categorie.value = jeu.categorie === "Multiplayer" ? "Multiplayer" : "Solo";
  plateforme.value = Array.isArray(jeu.plateforme) ? [...jeu.plateforme] : [];
  prix.value = String(jeu.prix ?? "");
  avis.value = String(jeu.avis ?? "");
  pegi.value = Number(jeu.pegi ?? 12);
  taille.value = String(jeu.taille ?? "");
  photoCouverture.value = jeu.photo_couverture ?? "";
  photoDetailList.value = Array.isArray(jeu.photo_detail)
    ? [...jeu.photo_detail]
    : [];
  enligne.value = jeu.enligne === true;
  enLocal.value = jeu.enLocal === true;
}

function resetFormulaire() {
  titre.value = "";
  genreSelection.value = "";
  nouveauGenre.value = "";
  editeur.value = "";
  anneeSortie.value = "";
  categorie.value = "Solo";
  plateforme.value = [];
  prix.value = "";
  avis.value = "";
  pegi.value = 12;
  taille.value = "";
  photoCouverture.value = "";
  photoDetailList.value = [];
  enligne.value = false;
  enLocal.value = false;
  erreur.value = "";
}
</script>

<style scoped>
.erreur {
  color: #c62828;
  font-size: 0.9rem;
  margin: 8px 4px;
}

.upload-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 0;
  width: 100%;
}

.preview-cover {
  width: 100%;
  max-height: 200px;
  object-fit: cover;
  border-radius: 8px;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.detail-thumb {
  position: relative;
}

.detail-thumb img {
  width: 100%;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
}

.detail-thumb ion-button {
  position: absolute;
  top: 2px;
  right: 2px;
  margin: 0;
  --padding-start: 6px;
  --padding-end: 6px;
}
</style>
