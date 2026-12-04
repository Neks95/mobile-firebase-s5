<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title class="app-title">Jeux</ion-title>
        <ion-buttons slot="end">
          <div class="user-avatar" :title="user?.email ?? ''">{{ init }}</div>
          <ion-button id="notif-bell-btn" fill="clear" class="notif-btn" @click="popoverOuvert = true">
            <ion-icon slot="icon-only" :icon="notificationsOutline" />
            <ion-badge v-if="nombreNouveauxJeux > 0" color="danger" class="notif-badge">
              {{ nombreNouveauxJeux > 99 ? "99+" : nombreNouveauxJeux }}
            </ion-badge>
          </ion-button>
          <ion-button fill="clear" color="danger" @click="logOut()" title="Se déconnecter">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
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
      <ion-refresher slot="fixed" @ionRefresh="rafraichir($event)">
        <ion-refresher-content
          pulling-icon="chevron-down-circle-outline"
          pulling-text="Tirer pour rafraîchir"
          refreshing-spinner="crescent"
          refreshing-text="Chargement..."
        />
      </ion-refresher>
      <div class="segment-wrap">
        <ion-segment v-model="vueActive">
          <ion-segment-button value="catalogue">
            <ion-label>Catalogue</ion-label>
          </ion-segment-button>
          <ion-segment-button value="favoris">
            <ion-label>Favoris</ion-label>
          </ion-segment-button>
        </ion-segment>
      </div>

      <template v-if="vueActive === 'catalogue'">
        <!-- Barre de recherche -->
        <ion-searchbar v-model="recherche" placeholder="Rechercher par titre ou éditeur" animated class="searchbar" />

        <!-- Bannière "Jeu du moment" -->
        <div v-if="meilleurJeu" class="featured-banner" @click="ouvrirJeu(meilleurJeu.id)">
          <ion-img :src="meilleurJeu.photo_couverture" :alt="`Couverture de ${meilleurJeu.titre}`" />
          <div class="featured-info">
            <span class="featured-label">Jeu du moment</span>
            <strong class="featured-title">{{ meilleurJeu.titre }}</strong>
            <span class="featured-rating">
              <ion-icon :icon="star" />
              {{ meilleurJeu.avis }} / 5
            </span>
          </div>
        </div>

        <!-- Barre des filtres -->
        <div class="filter-bar">
          <ion-button fill="clear" size="small" @click="filtresOuverts = !filtresOuverts">
            <ion-icon slot="start" :icon="optionsOutline" />
            Filtres
            <ion-badge v-if="nombreFiltresActifs > 0" color="primary" class="filter-badge">
              {{ nombreFiltresActifs }}
            </ion-badge>
          </ion-button>
          <ion-button
            v-if="nombreFiltresActifs > 0"
            fill="clear"
            size="small"
            color="danger"
            @click="reinitialiserFiltres"
          >
            Réinitialiser
          </ion-button>
        </div>

        <!-- Filtres (repliables) -->
        <div v-show="filtresOuverts" class="filters">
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
      </template>

      <template v-else>
        <h2 class="section-title">Mes favoris</h2>
      </template>

      <p class="count">{{ jeuxAffiche.length }} jeu(x)</p>

      <!-- Skeleton loading -->
      <div v-if="chargement" class="skeleton-grid">
        <div v-for="i in 6" :key="i" class="skeleton-card">
          <ion-skeleton-text :animated="true" class="skeleton-cover" />
          <ion-skeleton-text :animated="true" class="skeleton-line w-70" />
          <ion-skeleton-text :animated="true" class="skeleton-line w-40" />
        </div>
      </div>

      <ion-grid v-else>
        <ion-row>
          <ion-col v-for="jeu in jeuxPagines" :key="jeu.id ?? jeu.titre" size="12" size-md="6" size-lg="4">
            <JeuxCard :jeux="jeu" />
          </ion-col>
        </ion-row>

        <div v-if="!jeuxAffiche.length" class="empty">
          <ion-icon :icon="vueActive === 'favoris' ? heartOutline : searchOutline" class="empty-icon" />
          <p>{{ messageVide }}</p>
          <ion-button
            v-if="vueActive === 'catalogue'"
            fill="outline"
            size="small"
            @click="reinitialiserFiltres"
          >
            Réinitialiser les filtres
          </ion-button>
        </div>
      </ion-grid>

      <ion-infinite-scroll threshold="100px" :disabled="!hasMore" @ionInfinite="loadMore($event)">
        <ion-infinite-scroll-content loading-spinner="crescent" loading-text="Chargement..." />
      </ion-infinite-scroll>
    </ion-content>

    <ion-fab v-if="isAdmin" vertical="bottom" horizontal="end" slot="fixed">
      <ion-fab-button @click="allerAjouter">
        <ion-icon :icon="add" />
      </ion-fab-button>
    </ion-fab>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  IonBadge,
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
  IonImg,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonPopover,
  IonRow,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  type InfiniteScrollCustomEvent,
  IonRefresher,
  IonRefresherContent,
  type RefresherCustomEvent,
} from "@ionic/vue";
import {
  add,
  heartOutline,
  logOutOutline,
  notificationsOutline,
  optionsOutline,
  searchOutline,
  star,
} from "ionicons/icons";
import { useAuth } from "@/composable/useAuth";
import { getJeux, type Jeu } from "@/jeux";
import { extrairePrix } from "@/util";
import JeuxCard from "@/views/JeuxCard.vue";
import { useNewGameNotification } from "@/composable/Notification";
import { useFavoris } from "@/composable/useFavoris";

const router = useRouter();
const { user, logOut, isAdmin } = useAuth();

const jeux = ref<Jeu[]>([]);
const chargement = ref(true);

// Vue active : catalogue ou favoris
const vueActive = ref<"catalogue" | "favoris">("catalogue");

// Recherche
const recherche = ref("");

// Filtres
const plateformeFiltre = ref("");
const genreFiltre = ref("");
const categorieFiltre = ref("all");
const gratuitUniquement = ref(false);
const enligneFiltre = ref(false);
const enLocalFiltre = ref(false);

const tri = ref("avis");

const filtresOuverts = ref(false);

const taillePage = 9;
const nombreVisible = ref(taillePage);

const init = computed(
  () => user.value?.email?.charAt(0).toUpperCase() ?? "?"
);

const { favoris, recharger } = useFavoris(() => user.value?.uid);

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

const jeuxFavoris = computed(() =>
  jeux.value.filter((jeu) => jeu.id && favoris.value.includes(jeu.id))
);

const meilleurJeu = computed<Jeu | null>(() => {
  const notes = jeux.value.filter(
    (jeu) => Number(jeu.avis) > 0 && (Number(jeu.nbAvis ?? 0) >= 1)
  );
  if (!notes.length) return null;
  return [...notes].sort((a, b) => Number(b.avis) - Number(a.avis))[0];
});

const messageVide = computed(() =>
  vueActive.value === "favoris"
    ? "Aucun favori pour le moment. Touchez le cœur sur un jeu pour l'ajouter."
    : "Aucun jeu ne correspond à vos critères."
);

const nombreFiltresActifs = computed(() => {
  let nombre = 0;
  if (categorieFiltre.value !== "all") nombre += 1;
  if (plateformeFiltre.value) nombre += 1;
  if (genreFiltre.value) nombre += 1;
  if (gratuitUniquement.value) nombre += 1;
  if (enligneFiltre.value) nombre += 1;
  if (enLocalFiltre.value) nombre += 1;
  return nombre;
});

const jeuxAffiche = computed(() => {
  if (vueActive.value === "favoris") {
    return [...jeuxFavoris.value].sort(
      (a, b) => Number(b.avis ?? 0) - Number(a.avis ?? 0)
    );
  }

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

function ouvrirJeu(id: string | undefined) {
  if (!id) return;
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
    vueActive,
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
  // useFavoris se charge tout seul via son watch(immediate: true).
  // On n'appelle donc plus chargerFavoris() ici.
  charger();
});

function allerAjouter() {
  router.push("/ajouter");
}

async function rafraichir(event: RefresherCustomEvent) {
  // On recharge les jeux ET les favoris de la personne courante
  await Promise.all([charger(), recharger()]);
  event.target.complete();
}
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
  margin-inline-end: 2px;
}

ion-content {
  --background: #f4f6fa;
}

.segment-wrap {
  padding: 8px 12px 4px;
}

.segment-wrap ion-segment,
.filters ion-segment {
  width: 100%;
}

.searchbar {
  --background: #ffffff;
  padding-top: 4px;
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
}

.filter-bar ion-button {
  margin: 0;
  font-size: 0.85rem;
  text-transform: none;
}

.filter-badge {
  margin-left: 6px;
  border-radius: 999px;
}

.featured-banner {
  position: relative;
  display: flex;
  align-items: flex-end;
  margin: 8px 12px 4px;
  height: 140px;
  border-radius: 16px;
  overflow: hidden;
  background: #141b2b;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(25, 35, 55, 0.12);
}

.featured-banner ion-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.featured-banner ion-img::part(image) {
  object-fit: cover;
}

.featured-info {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 14px 16px;
  background: linear-gradient(transparent, rgba(20, 27, 43, 0.92));
  color: #fff;
}

.featured-label {
  display: block;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.85;
}

.featured-title {
  display: block;
  margin-top: 2px;
  font-size: 1.05rem;
  font-weight: 700;
}

.featured-rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #ffd166;
}

.featured-rating ion-icon {
  font-size: 0.9rem;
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

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  padding: 0 16px;
}

.skeleton-card {
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(25, 35, 55, 0.08);
  padding-bottom: 16px;
}

.skeleton-cover {
  width: 100%;
  height: 190px;
  border-radius: 18px 18px 0 0;
}

.skeleton-line {
  display: block;
  margin: 12px 16px 0;
  height: 16px;
  border-radius: 8px;
}

.skeleton-line.w-70 {
  width: calc(70% - 32px);
}

.skeleton-line.w-40 {
  width: calc(40% - 32px);
}

.empty {
  padding: 40px 16px;
  text-align: center;
  color: #737d90;
}

.empty-icon {
  font-size: 3rem;
  color: #c3cad6;
}

.empty p {
  margin: 12px 0 16px;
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

.notif-title {
  margin: 0 0 8px;
  font-size: 1rem;
  color: #1c2434;
}

.notif-empty {
  margin: 0;
  color: #737d90;
}

@media (max-width: 480px) {
  .filters-row {
    grid-template-columns: 1fr;
  }

  .skeleton-grid {
    grid-template-columns: 1fr;
  }
}
</style>
