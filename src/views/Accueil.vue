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
            <ion-button fill="clear" color="danger" @click="logOut()">
              <ion-icon slot="icon-only" :icon="logOutOutline" />
            </ion-button>
            <ion-button fill="clear" color="primary" @click="allerAjouter()">
              <ion-icon slot="icon-only" :icon="add" />
            </ion-button>
          </div>
          <ion-button v-if="!isAdmin" id="notif-bell-btn" fill="clear" class="notif-btn" @click="popoverOuvert = true">
            <ion-icon slot="icon-only" :icon="notificationsOutline" />
            <ion-badge v-if="nombreNouveauxJeux > 0" color="danger" class="notif-badge">
              {{ nombreNouveauxJeux > 99 ? "99+" : nombreNouveauxJeux }}
            </ion-badge>
          </ion-button>

          <ion-popover trigger="notif-bell-btn" :is-open="popoverOuvert" @didDismiss="fermerPopover">
            <ion-content class="ion-padding">
              <h3 class="notif-title">Nouveaux jeux ({{ nombreNouveauxJeux }})</h3>
              <p v-if="!nouveauxJeux.length" class="notif-empty">
                Aucun nouveau jeu pour le moment.
              </p>
              <ion-list v-else lines="full">
                <ion-item v-for="item in nouveauxJeux" :key="item.id" button @click="ouvrirJeu(item.id)">
                  <ion-label>
                    <strong>{{ item.titre }}</strong>
                    <p v-if="item.genre">{{ item.genre }}</p>
                  </ion-label>
                </ion-item>
              </ion-list>
            </ion-content>
          </ion-popover>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Barre de recherche -->
      <ion-searchbar v-model="recherche" placeholder="Rechercher par titre ou éditeur" animated class="searchbar" />

      <!-- Filtres -->
      <div class="filters">
        <ion-segment v-model="categorieFiltre">
          <ion-segment-button value="all">
            <ion-label>Tous</ion-label>
          </ion-segment-button>
          <ion-segment-button value="Solo">
            <ion-label>Solo</ion-label>
          </ion-segment-button>
          <ion-segment-button value="Multiplayer">
            <ion-label>Multi</ion-label>
          </ion-segment-button>
        </ion-segment>

        <div class="filters-row">
          <ion-item>
            <ion-label position="stacked">Plateforme</ion-label>
            <ion-select v-model="plateformeFiltre" interface="action-sheet" placeholder="Toutes">
              <ion-select-option :value="''">Toutes</ion-select-option>
              <ion-select-option v-for="p in plateformesDisponibles" :key="p" :value="p">
                {{ p }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Genre</ion-label>
            <ion-select v-model="genreFiltre" interface="action-sheet" placeholder="Tous">
              <ion-select-option :value="''">Tous</ion-select-option>
              <ion-select-option v-for="g in genresDisponibles" :key="g" :value="g">
                {{ g }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-label position="stacked">Tri</ion-label>
            <ion-select v-model="tri" interface="action-sheet">
              <ion-select-option value="avis">Avis (mieux notés)</ion-select-option>
              <ion-select-option value="prix-asc">Prix croissant</ion-select-option>
              <ion-select-option value="prix-desc">Prix décroissant</ion-select-option>
              <ion-select-option value="annee">Année (plus récents)</ion-select-option>
            </ion-select>
          </ion-item>
        </div>

        <div class="filters-row checkboxes">
          <ion-item lines="none">
            <ion-checkbox v-model="gratuitUniquement" />
            <ion-label>Gratuit</ion-label>
          </ion-item>
          <ion-item lines="none">
            <ion-checkbox v-model="enligneFiltre" />
            <ion-label>En ligne</ion-label>
          </ion-item>
          <ion-item lines="none">
            <ion-checkbox v-model="enLocalFiltre" />
            <ion-label>Multijoueur local</ion-label>
          </ion-item>
        </div>
      </div>

      <h2 class="section-title">Catalogue de jeux du moment</h2>
      <p class="count">{{ jeuxAffiche.length }} jeu(x)</p>

      <div v-if="chargement" class="spinner-container">
        <ion-spinner name="crescent"></ion-spinner>
      </div>

      <ion-grid v-else>
        <ion-row>
          <ion-col v-for="jeu in jeuxPagines" :key="jeu.id ?? jeu.titre" size="12" size-md="6" size-lg="4">
            <JeuxCard :jeux="jeu" />
          </ion-col>
        </ion-row>

        <div v-if="!jeuxAffiche.length" class="empty">
          <p>Aucun jeu ne correspond à vos critères.</p>
          <ion-button fill="outline" size="small" @click="reinitialiserFiltres">
            Réinitialiser les filtres
          </ion-button>
        </div>
      </ion-grid>

      <ion-infinite-scroll threshold="100px" :disabled="!hasMore" @ionInfinite="loadMore($event)">
        <ion-infinite-scroll-content loading-spinner="crescent" loading-text="Chargement..." />
      </ion-infinite-scroll>


    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  IonButton,
  IonButtons,
  IonCheckbox,
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonPage,
  IonRow,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  type InfiniteScrollCustomEvent,
} from "@ionic/vue";
import { add, logOutOutline, notificationsOutline } from "ionicons/icons";
import { useAuth } from "@/composable/useAuth";
import { getJeux, type Jeu } from "@/jeux";
import { extrairePrix } from "@/util";
import JeuxCard from "@/views/JeuxCard.vue";
import { useNewGameNotification } from "@/composable/Notification";

const router = useRouter();
const { user, logOut, isAdmin } = useAuth();

const jeux = ref<Jeu[]>([]);
const chargement = ref(true);
const insertionEnCours = ref(false);
const messageSeed = ref("");
const erreurSeed = ref("");

// Recherche
const recherche = ref("");

// Filtres
const plateformeFiltre = ref("");
const genreFiltre = ref("");
const categorieFiltre = ref("all");
const gratuitUniquement = ref(false);
const enligneFiltre = ref(false);
const enLocalFiltre = ref(false);

// Tri
const tri = ref("avis");

// Pagination
const taillePage = 9;
const nombreVisible = ref(taillePage);

const init = computed(
  () => user.value?.email?.charAt(0).toUpperCase() ?? "?"
);

const plateformesDisponibles = computed(() => {
  const set = new Set<string>();
  jeux.value.forEach((jeu) => {
    if (Array.isArray(jeu.plateforme)) {
      jeu.plateforme.forEach((p) => {
        if (p) set.add(p);
      });
    }
  });
  return [...set].sort();
});

const genresDisponibles = computed(() => {
  const set = new Set<string>();
  jeux.value.forEach((jeu) => {
    if (jeu.genre) set.add(jeu.genre);
  });
  return [...set].sort();
});

const jeuxAffiche = computed(() => {
  const q = recherche.value.trim().toLowerCase();

  const liste = jeux.value.filter((jeu) => {
    if (!jeu) return false;

    // Recherche par titre ou éditeur
    if (q) {
      const dansTitre = (jeu.titre ?? "").toLowerCase().includes(q);
      const dansEditeur = (jeu.editeur ?? "").toLowerCase().includes(q);
      if (!dansTitre && !dansEditeur) return false;
    }

    // Filtre plateforme (string[])
    if (
      plateformeFiltre.value &&
      (!Array.isArray(jeu.plateforme) ||
        !jeu.plateforme.includes(plateformeFiltre.value))
    ) {
      return false;
    }

    // Filtre genre
    if (genreFiltre.value && jeu.genre !== genreFiltre.value) {
      return false;
    }

    // Filtre catégorie (Solo / Multiplayer)
    if (
      categorieFiltre.value !== "all" &&
      jeu.categorie !== categorieFiltre.value
    ) {
      return false;
    }

    // Filtre prix : uniquement les gratuits
    if (gratuitUniquement.value && extrairePrix(jeu.prix) !== 0) {
      return false;
    }

    // Modes disponibles
    if (enligneFiltre.value && !jeu.enligne) {
      return false;
    }
    if (enLocalFiltre.value && !jeu.enLocal) {
      return false;
    }

    return true;
  });

  const trie = [...liste];
  switch (tri.value) {
    case "prix-asc":
      trie.sort((a, b) => extrairePrix(a.prix) - extrairePrix(b.prix));
      break;
    case "prix-desc":
      trie.sort((a, b) => extrairePrix(b.prix) - extrairePrix(a.prix));
      break;
    case "annee":
      trie.sort((a, b) => (b.anneeSortie ?? 0) - (a.anneeSortie ?? 0));
      break;
    case "avis":
    default:
      trie.sort((a, b) => (b.avis ?? 0) - (a.avis ?? 0));
      break;
  }

  return trie;
});

const jeuxPagines = computed(() =>
  jeuxAffiche.value.slice(0, nombreVisible.value)
);

const hasMore = computed(
  () => nombreVisible.value < jeuxAffiche.value.length
);
const { nouveauxJeux, nombreNouveauxJeux, marquerCommeLus } =
  useNewGameNotification();

const popoverOuvert = ref(false);

function fermerPopover() {
  popoverOuvert.value = false;
  marquerCommeLus();
}

function ouvrirJeu(id: string) {
  popoverOuvert.value = false;
  marquerCommeLus();
  router.push({ name: "Fiche", params: { id } });
}

function loadMore(event: InfiniteScrollCustomEvent) {
  nombreVisible.value += taillePage;
  event.target.complete();
}

watch(
  [
    recherche,
    plateformeFiltre,
    genreFiltre,
    categorieFiltre,
    gratuitUniquement,
    enligneFiltre,
    enLocalFiltre,
    tri,
  ],
  () => {
    nombreVisible.value = taillePage;
  }
);

function reinitialiserFiltres() {
  recherche.value = "";
  plateformeFiltre.value = "";
  genreFiltre.value = "";
  categorieFiltre.value = "all";
  gratuitUniquement.value = false;
  enligneFiltre.value = false;
  enLocalFiltre.value = false;
  tri.value = "avis";
}

async function charger() {
  chargement.value = true;
  nombreVisible.value = taillePage;
  try {
    const data = await getJeux();
    jeux.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Erreur lors du chargement des jeux :", error);
    jeux.value = [];
  } finally {
    chargement.value = false;
  }
}

onIonViewWillEnter(() => {
  charger();
});

function allerAjouter() {
  router.push("/ajouter");
}
</script>

<style scoped>
ion-toolbar {
  --background: #141b2b;
  --color: #ffffff;
}

ion-fab {
  position: fixed;
  right: calc(16px + env(safe-area-inset-right, 0px));
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  z-index: 9999;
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

.searchbar {
  --background: #ffffff;
  padding-top: 8px;
}

.filters {
  padding: 0 12px;
}

.filters-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
}

.filters-row ion-item {
  --background: #ffffff;
  --border-radius: 10px;
  border-radius: 10px;
  font-size: 0.9rem;
}

.filters-row.checkboxes {
  grid-template-columns: repeat(3, auto);
  justify-content: start;
  flex-wrap: wrap;
}

.filters-row.checkboxes ion-item {
  --background: transparent;
  --padding-start: 0;
  font-size: 0.85rem;
}

.section-title {
  margin: 18px 16px 6px;
  color: #1c2434;
  font-size: 1.15rem;
  font-weight: 700;
}

.count {
  margin: 0 16px 8px;
  color: #737d90;
  font-size: 0.8rem;
}

.spinner-container {
  display: flex;
  justify-content: center;
  padding: 48px 0;
}

.spinner-container ion-spinner {
  color: var(--ion-color-primary);
}

.empty {
  padding: 40px 16px;
  text-align: center;
  color: #737d90;
}

@media (max-width: 480px) {
  .user-info {
    display: none;
  }

  .filters-row {
    grid-template-columns: 1fr;
  }

  .notif-btn {
    position: relative;
    overflow: visible;
  }

  .notif-badge {
    position: absolute;
    top: 2px;
    right: 0;
    font-size: 0.7rem;
    border-radius: 999px;
  }
}
</style>
