import { collection, addDoc, getDocs, getDoc, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase"; // Votre instance Firestore

// 1. Définissez la structure de votre jeu
export interface Jeu {
  id?: string;
  titre: string;
  genre: string;
  anneeSortie: number;
  categorie: "Multiplayer" | "Solo";
  plateforme: string[];
  prix: string;
  editeur: string;
  avis: number;
  nbAvis: number;
  sommeNotes: number;
  pegi: number;
  taille: number;
  photo_couverture: string;
  photo_detail: string[];
  enligne: boolean;
  enLocal: boolean;
}

const jeuxDeTest: Jeu[] = [
  {
    titre: "The Legend of Zelda: Breath of the Wild",
    genre: "Aventure",
    anneeSortie: 2017,
    categorie: "Solo",
    plateforme: ["Nintendo Switch", "Wii U"],
    prix: "59.99",
    editeur: "Nintendo",
    avis: 4.9,
    nbAvis: 1,
    sommeNotes: 4.9,
    pegi: 12,
    taille: 14.4,
    photo_couverture: "photo/zelda_cover.jpg",
    photo_detail: ["photo/zelda_1.jpg", "photo/zelda_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "The Witcher 3: Wild Hunt",
    genre: "RPG",
    anneeSortie: 2015,
    categorie: "Solo",
    plateforme: ["PC", "PS4", "Xbox One", "Nintendo Switch"],
    prix: "39.99",
    editeur: "CD Projekt",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 18,
    taille: 50,
    photo_couverture: "photo/witcher3_cover.jpg",
    photo_detail: ["photo/witcher3_1.jpg", "photo/witcher3_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "FIFA 24",
    genre: "Sport",
    anneeSortie: 2023,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS5", "Xbox Series", "Nintendo Switch"],
    prix: "69.99",
    editeur: "Electronic Arts",
    avis: 3.9,
    nbAvis: 1,
    sommeNotes: 3.9,
    pegi: 3,
    taille: 100,
    photo_couverture: "photo/fifa24_cover.jpg",
    photo_detail: ["photo/fifa24_1.jpg", "photo/fifa24_2.jpg"],
    enligne: true,
    enLocal: true,
  },
  {
    titre: "Minecraft",
    genre: "Bac à sable",
    anneeSortie: 2011,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS4", "Xbox One", "Nintendo Switch", "Mobile"],
    prix: "26.95",
    editeur: "Mojang Studios",
    avis: 4.7,
    nbAvis: 1,
    sommeNotes: 4.7,
    pegi: 7,
    taille: 1,
    photo_couverture: "photo/minecraft_cover.jpg",
    photo_detail: ["photo/minecraft_1.jpg", "photo/minecraft_2.jpg"],
    enligne: true,
    enLocal: true,
  },
  {
    titre: "Elden Ring",
    genre: "RPG",
    anneeSortie: 2022,
    categorie: "Solo",
    plateforme: ["PC", "PS5", "Xbox Series"],
    prix: "59.99",
    editeur: "Bandai Namco",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 16,
    taille: 60,
    photo_couverture: "photo/eldenring_cover.jpg",
    photo_detail: ["photo/eldenring_1.jpg", "photo/eldenring_2.jpg"],
    enligne: true,
    enLocal: false,
  },
  {
    titre: "Mario Kart 8 Deluxe",
    genre: "Course",
    anneeSortie: 2017,
    categorie: "Multiplayer",
    plateforme: ["Nintendo Switch"],
    prix: "49.99",
    editeur: "Nintendo",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 3,
    taille: 7,
    photo_couverture: "photo/mk8_cover.jpg",
    photo_detail: ["photo/mk8_1.jpg", "photo/mk8_2.jpg"],
    enligne: true,
    enLocal: true,
  },
  {
    titre: "Red Dead Redemption 2",
    genre: "Action-Aventure",
    anneeSortie: 2018,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS4", "Xbox One"],
    prix: "49.99",
    editeur: "Rockstar Games",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 18,
    taille: 120,
    photo_couverture: "photo/rdr2_cover.jpg",
    photo_detail: ["photo/rdr2_1.jpg", "photo/rdr2_2.jpg"],
    enligne: true,
    enLocal: false,
  },
  {
    titre: "Hades",
    genre: "Roguelike",
    anneeSortie: 2020,
    categorie: "Solo",
    plateforme: ["PC", "PS5", "Xbox Series", "Nintendo Switch"],
    prix: "24.99",
    editeur: "Supergiant Games",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 12,
    taille: 15,
    photo_couverture: "photo/hades_cover.jpg",
    photo_detail: ["photo/hades_1.jpg", "photo/hades_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "Fortnite",
    genre: "Battle Royale",
    anneeSortie: 2017,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS5", "Xbox Series", "Nintendo Switch", "Mobile"],
    prix: "0",
    editeur: "Epic Games",
    avis: 4.1,
    nbAvis: 1,
    sommeNotes: 4.1,
    pegi: 12,
    taille: 30,
    photo_couverture: "photo/fortnite_cover.jpg",
    photo_detail: ["photo/fortnite_1.jpg", "photo/fortnite_2.jpg"],
    enligne: true,
    enLocal: false,
  },
  {
    titre: "God of War Ragnarök",
    genre: "Action-Aventure",
    anneeSortie: 2022,
    categorie: "Solo",
    plateforme: ["PS4", "PS5"],
    prix: "69.99",
    editeur: "Sony Interactive Entertainment",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 18,
    taille: 90,
    photo_couverture: "photo/gow_cover.jpg",
    photo_detail: ["photo/gow_1.jpg", "photo/gow_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "Stardew Valley",
    genre: "Simulation",
    anneeSortie: 2016,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS4", "Xbox One", "Nintendo Switch", "Mobile"],
    prix: "14.99",
    editeur: "ConcernedApe",
    avis: 4.9,
    nbAvis: 1,
    sommeNotes: 4.9,
    pegi: 12,
    taille: 0.5,
    photo_couverture: "photo/stardew_cover.jpg",
    photo_detail: ["photo/stardew_1.jpg", "photo/stardew_2.jpg"],
    enligne: true,
    enLocal: true,
  },
  {
    titre: "Counter-Strike 2",
    genre: "FPS",
    anneeSortie: 2023,
    categorie: "Multiplayer",
    plateforme: ["PC"],
    prix: "0",
    editeur: "Valve",
    avis: 4.3,
    nbAvis: 1,
    sommeNotes: 4.3,
    pegi: 18,
    taille: 85,
    photo_couverture: "photo/cs2_cover.jpg",
    photo_detail: ["photo/cs2_1.jpg", "photo/cs2_2.jpg"],
    enligne: true,
    enLocal: false,
  },
  {
    titre: "Super Mario Odyssey",
    genre: "Plateforme",
    anneeSortie: 2017,
    categorie: "Solo",
    plateforme: ["Nintendo Switch"],
    prix: "49.99",
    editeur: "Nintendo",
    avis: 4.9,
    nbAvis: 1,
    sommeNotes: 4.9,
    pegi: 7,
    taille: 5.7,
    photo_couverture: "photo/odyssey_cover.jpg",
    photo_detail: ["photo/odyssey_1.jpg", "photo/odyssey_2.jpg"],
    enligne: false,
    enLocal: true,
  },
  {
    titre: "Cyberpunk 2077",
    genre: "RPG",
    anneeSortie: 2020,
    categorie: "Solo",
    plateforme: ["PC", "PS5", "Xbox Series"],
    prix: "39.99",
    editeur: "CD Projekt",
    avis: 4.2,
    nbAvis: 1,
    sommeNotes: 4.2,
    pegi: 18,
    taille: 70,
    photo_couverture: "photo/cyberpunk_cover.jpg",
    photo_detail: ["photo/cyberpunk_1.jpg", "photo/cyberpunk_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "Rocket League",
    genre: "Sport",
    anneeSortie: 2015,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS5", "Xbox Series", "Nintendo Switch"],
    prix: "0",
    editeur: "Psyonix",
    avis: 4.5,
    nbAvis: 1,
    sommeNotes: 4.5,
    pegi: 3,
    taille: 20,
    photo_couverture: "photo/rocketleague_cover.jpg",
    photo_detail: ["photo/rocketleague_1.jpg", "photo/rocketleague_2.jpg"],
    enligne: true,
    enLocal: true,
  },
  {
    titre: "Celeste",
    genre: "Plateforme",
    anneeSortie: 2018,
    categorie: "Solo",
    plateforme: ["PC", "PS4", "Xbox One", "Nintendo Switch"],
    prix: "19.99",
    editeur: "Maddy Makes Games",
    avis: 4.8,
    nbAvis: 1,
    sommeNotes: 4.8,
    pegi: 7,
    taille: 1.2,
    photo_couverture: "photo/celeste_cover.jpg",
    photo_detail: ["photo/celeste_1.jpg", "photo/celeste_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "Resident Evil 4 Remake",
    genre: "Horreur",
    anneeSortie: 2023,
    categorie: "Solo",
    plateforme: ["PC", "PS5", "Xbox Series"],
    prix: "59.99",
    editeur: "Capcom",
    avis: 4.7,
    nbAvis: 1,
    sommeNotes: 4.7,
    pegi: 18,
    taille: 60,
    photo_couverture: "photo/re4_cover.jpg",
    photo_detail: ["photo/re4_1.jpg", "photo/re4_2.jpg"],
    enligne: false,
    enLocal: false,
  },
  {
    titre: "Among Us",
    genre: "Social",
    anneeSortie: 2018,
    categorie: "Multiplayer",
    plateforme: ["PC", "Mobile", "Nintendo Switch", "PS5"],
    prix: "4.99",
    editeur: "Innersloth",
    avis: 4.0,
    nbAvis: 1,
    sommeNotes: 4.0,
    pegi: 7,
    taille: 0.25,
    photo_couverture: "photo/amongus_cover.jpg",
    photo_detail: ["photo/amongus_1.jpg", "photo/amongus_2.jpg"],
    enligne: true,
    enLocal: true,
  },
  {
    titre: "Street Fighter 6",
    genre: "Combat",
    anneeSortie: 2023,
    categorie: "Multiplayer",
    plateforme: ["PC", "PS5", "Xbox Series"],
    prix: "59.99",
    editeur: "Capcom",
    avis: 4.6,
    nbAvis: 1,
    sommeNotes: 4.6,
    pegi: 12,
    taille: 60,
    photo_couverture: "photo/sf6_cover.jpg",
    photo_detail: ["photo/sf6_1.jpg", "photo/sf6_2.jpg"],
    enligne: true,
    enLocal: true,
  },
];

// 2. Créez une fonction réutilisable pour ajouter un jeu
async function ajouterUnJeu(donneesJeu: Jeu) {
  try {
    // Firestore crée la collection "jeux" et le document automatiquement
    const docRef = await addDoc(collection(db, "jeux"), donneesJeu);
    console.log("Jeu ajouté avec succès ! ID :", docRef.id);
  } catch (error) {
    console.error("Erreur lors de l'ajout :", error);
  }
}

export async function getJeux(): Promise<Jeu[] | undefined> {
  try {
    const jeuxCollection = collection(db, "jeux");
    const querySnapshot = await getDocs(jeuxCollection);
    return querySnapshot.docs.map((document) => {
      const donnees = document.data() as Jeu;
      return {
        ...donnees,
        id: document.id,
      };
    });
  } catch (e) {

  }
}

export async function getJeuById(id: string): Promise<Jeu> {
  if (!id.trim()) {
    throw new Error("Identifiant du jeu manquant.");
  }

  const docRef = doc(db, "jeux", id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    throw new Error("Le jeu n'existe pas en base");
  }

  return {
    id: docSnap.id,
    ...(docSnap.data() as Omit<Jeu, "id">),
  };
}

export async function insererTousLesJeux() {
  for (const jeu of jeuxDeTest) {
    await ajouterUnJeu(jeu);
  }
}

export async function getNotesUser(jeuId:string): Promise<number> {
  const user = auth.currentUser;
  if(!user) return 0;

  const noteRef = doc(db, "jeux", jeuId, "notes", user.uid);
  const noteSnap = await getDoc(noteRef);

  return noteSnap.exists() ? Number(noteSnap.data().note ?? 0) : 0;
}

export async function noterJeu(jeuId:string, nouvelleNote:number):Promise<number>{
  const user = auth.currentUser;
  if(!user) throw new Error ("Connexion requise");

  if(nouvelleNote < 1 || nouvelleNote > 5) throw new Error ("La note doit etre comprise entre 1 et 5");

  const jeuRef = doc(db, "jeux" , jeuId);
  const noteRef = doc(db, "jeux", jeuId, "notes", user.uid);

  return await runTransaction(db, async (tx) => {
    const jeuSnap = await tx.get(jeuRef);
    const noteSnap =await tx.get(noteRef);

    if(!jeuSnap.exists()) throw new Error ("Le jeu n'existe pas")

    const jeuData = jeuSnap.data();

    const initNb = Number(jeuData.nbAvis ?? 0);
    const initSomme = Number(jeuData.sommeNotes ?? (initNb > 0 ? Number(jeuData.avis ?? 0) * initNb : 0))

    let newNb = initNb;
    let newSomme = initSomme;

    if(noteSnap.exists()){
      const initNoteUser = Number(noteSnap.data().note ?? 0);
      newSomme = initSomme - initNoteUser + nouvelleNote;
    }else{
      newNb = initNb + 1;
      newSomme = initSomme + nouvelleNote;
    }

    const newMoyenne = Number((newSomme/newNb).toFixed(1));

    tx.set(noteRef,{
      userId: user.uid,
      note: nouvelleNote,
      updatedAt: serverTimestamp(),
    })

    tx.set(jeuRef,{
      nbAvis: newNb,
      sommeNotes: newSomme,
      avis: newMoyenne,
    })

    return newMoyenne;
  })
}