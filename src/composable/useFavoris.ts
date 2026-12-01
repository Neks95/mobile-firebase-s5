import { computed, readonly, ref } from "vue";
import { Preferences } from "@capacitor/preferences";

const CLE_FAVORIS = "favoris-jeux";

// État partagé entre tous les composants (Accueil, JeuxCard, Fiche...)
const favoris = ref<string[]>([]);

let chargementEnCours: Promise<void> | null = null;
let dejaCharge = false;

function chargerFavoris(): Promise<void> {
  if (dejaCharge) return Promise.resolve();
  if (chargementEnCours) return chargementEnCours;

  chargementEnCours = (async () => {
    try {
      const { value } = await Preferences.get({ key: CLE_FAVORIS });
      if (value) {
        const parse = JSON.parse(value);
        favoris.value = Array.isArray(parse)
          ? parse.filter((id): id is string => typeof id === "string")
          : [];
      } else {
        favoris.value = [];
      }
    } catch (error) {
      console.error("Erreur lors de la lecture des favoris :", error);
      favoris.value = [];
    } finally {
      dejaCharge = true;
    }
  })();

  return chargementEnCours;
}

async function persisterFavoris(): Promise<void> {
  try {
    await Preferences.set({
      key: CLE_FAVORIS,
      value: JSON.stringify(favoris.value),
    });
  } catch (error) {
    console.error("Erreur lors de l'écriture des favoris :", error);
  }
}

export function useFavoris() {
  const favorisSet = computed(() => new Set(favoris.value));

  function estFavori(id: string | undefined): boolean {
    return !!id && favoris.value.includes(id);
  }

  async function basculerFavori(id: string | undefined): Promise<void> {
    if (!id) return;
    if (favoris.value.includes(id)) {
      favoris.value = favoris.value.filter((fav) => fav !== id);
    } else {
      favoris.value = [...favoris.value, id];
    }
    await persisterFavoris();
  }

  async function retirerFavori(id: string | undefined): Promise<void> {
    if (!id) return;
    favoris.value = favoris.value.filter((fav) => fav !== id);
    await persisterFavoris();
  }

  return {
    favoris: readonly(favoris),
    favorisSet,
    estFavori,
    basculerFavori,
    retirerFavori,
    chargerFavoris,
  };
}
