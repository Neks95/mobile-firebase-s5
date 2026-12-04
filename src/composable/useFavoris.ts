import {
  computed,
  ref,
  unref,
  watch,
  type Ref,
} from "vue";
import { Preferences } from "@capacitor/preferences";

const PREFIXE_CLE = "favoris-jeux";

function cleDe(personneId: string): string {
  return `${PREFIXE_CLE}:${encodeURIComponent(personneId)}`;
}

interface EtatFavoris {
  favoris: Ref<string[]>;
  chargement: Promise<void> | null;
  charge: boolean;
}

const etats = new Map<string, EtatFavoris>();

function obtenirEtat(personneId: string): EtatFavoris {
  let etat = etats.get(personneId);
  if (!etat) {
    etat = { favoris: ref<string[]>([]), chargement: null, charge: false };
    etats.set(personneId, etat);
  }
  return etat;
}

function chargerFavoris(personneId: string): Promise<void> {
  const etat = obtenirEtat(personneId);
  if (etat.charge) return Promise.resolve();
  if (etat.chargement) return etat.chargement;

  etat.chargement = (async () => {
    try {
      const { value } = await Preferences.get({ key: cleDe(personneId) });
      if (value) {
        const parse = JSON.parse(value);
        etat.favoris.value = Array.isArray(parse)
          ? parse.filter((id): id is string => typeof id === "string")
          : [];
      } else {
        etat.favoris.value = [];
      }
    } catch (error) {
      console.error(
        `Erreur lors de la lecture des favoris de "${personneId}" :`,
        error,
      );
      etat.favoris.value = [];
    } finally {
      etat.charge = true;
      etat.chargement = null;
    }
  })();

  return etat.chargement;
}

async function persisterFavoris(personneId: string): Promise<void> {
  const etat = obtenirEtat(personneId);
  try {
    await Preferences.set({
      key: cleDe(personneId),
      value: JSON.stringify(etat.favoris.value),
    });
  } catch (error) {
    console.error(
      `Erreur lors de l'écriture des favoris de "${personneId}" :`,
      error,
    );
  }
}

type SourcePersonne =
  | string
  | null
  | undefined
  | Ref<string | null | undefined>
  | (() => string | null | undefined);

function resoudrePersonne(source: SourcePersonne): string | null {
  const valeur = typeof source === "function" ? source() : unref(source);
  return valeur ?? null;
}

export function useFavoris(sourcePersonne: SourcePersonne) {
  // Accepte un id brut, une ref ou un getter -> réactif aux changements de personne
  const personneId = computed<string | null>(() => resoudrePersonne(sourcePersonne));

  const favoris = computed<string[]>(() => {
    const id = personneId.value;
    return id ? obtenirEtat(id).favoris.value : [];
  });

  const favorisSet = computed(() => new Set(favoris.value));

  // Recharge automatiquement quand la personne change (et au montage)
  watch(
    personneId,
    (id) => {
      if (id) void chargerFavoris(id);
    },
    { immediate: true },
  );

  function estFavori(idJeu: string | undefined): boolean {
    return !!idJeu && favoris.value.includes(idJeu);
  }

  async function basculerFavori(idJeu: string | undefined): Promise<void> {
    const id = personneId.value;
    if (!id || !idJeu) return;

    const etat = obtenirEtat(id);
    etat.favoris.value = etat.favoris.value.includes(idJeu)
      ? etat.favoris.value.filter((fav) => fav !== idJeu)
      : [...etat.favoris.value, idJeu];

    await persisterFavoris(id);
  }

  async function retirerFavori(idJeu: string | undefined): Promise<void> {
    const id = personneId.value;
    if (!id || !idJeu) return;

    const etat = obtenirEtat(id);
    etat.favoris.value = etat.favoris.value.filter((fav) => fav !== idJeu);

    await persisterFavoris(id);
  }

  // Permet de forcer un rechargement (ex. après synchro distante)
  async function recharger(): Promise<void> {
    const id = personneId.value;
    if (id) {
      obtenirEtat(id).charge = false;
      await chargerFavoris(id);
    }
  }

  return {
    personneId,
    favoris,
    favorisSet,
    estFavori,
    basculerFavori,
    retirerFavori,
    recharger,
  };
}
