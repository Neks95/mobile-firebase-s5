import { collection, addDoc, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "./firebase"; // Votre instance Firestore

const CLOUD_NAME = "p14xlmbv";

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
  pegi: number;
  taille: number;
  photo_couverture: string;
  photo_detail: string[];
  enligne: boolean;
  enLocal: boolean;
}

// Transforme un chemin local ("/photos/zeldabow.jpg") en URL Cloudinary finale
function toCloudinaryUrl(localPath: string): string {
  if (localPath.startsWith("http://") || localPath.startsWith("https://")) {
    return localPath;
  }
  const fileName = localPath.split("/").pop() || localPath;
  const publicId = fileName.replace(/\.[^/.]+$/, "");
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,w_500/${publicId}`;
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
    pegi: 12,
    taille: 14.4,
    photo_couverture: "/photos/zeldabow.jpg",
    photo_detail: ["/photos/zeldabow.jpg"],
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
    pegi: 18,
    taille: 50,
    photo_couverture: "/photos/thewitcher.jpg",
    photo_detail: ["/photos/thewitcher.jpg"],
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
    pegi: 3,
    taille: 100,
    photo_couverture: "/photos/fc24.jpg",
    photo_detail: ["/photos/fc24.jpg"],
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
    pegi: 7,
    taille: 1,
    photo_couverture: "/photos/minecraft.jpg",
    photo_detail: ["/photos/minecraft.jpg"],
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
    pegi: 16,
    taille: 60,
    photo_couverture: "/photos/eldenring.jpg",
    photo_detail: ["/photos/eldenring.jpg"],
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
    pegi: 3,
    taille: 7,
    photo_couverture: "/photos/mariodeluxe8.jpg",
    photo_detail: ["/photos/mariodeluxe8.jpg"],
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
    pegi: 18,
    taille: 120,
    photo_couverture: "/photos/red.jpg",
    photo_detail: ["/photos/red.jpg"],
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
    pegi: 12,
    taille: 15,
    photo_couverture: "/photos/hades.jpg",
    photo_detail: ["/photos/hades.jpg"],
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
    pegi: 12,
    taille: 30,
    photo_couverture: "/photos/fortnite.jpg",
    photo_detail: ["/photos/fortnite.jpg"],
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
    pegi: 18,
    taille: 90,
    photo_couverture: "/photos/gowr.jpg",
    photo_detail: ["/photos/gowr.jpg"],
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
    pegi: 12,
    taille: 0.5,
    photo_couverture: "/photos/stardew.jpg",
    photo_detail: ["/photos/stardew.jpg"],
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
    pegi: 18,
    taille: 85,
    photo_couverture: "/photos/counterstrike.jpg",
    photo_detail: ["/photos/counterstrike.jpg"],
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
    pegi: 7,
    taille: 5.7,
    photo_couverture: "/photos/mario.jpg",
    photo_detail: ["/photos/mario.jpg"],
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
    pegi: 18,
    taille: 70,
    photo_couverture: "/photos/cyberpunk.jpg",
    photo_detail: ["/photos/cyberpunk.jpg"],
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
    pegi: 3,
    taille: 20,
    photo_couverture: "/photos/rocket.jpg",
    photo_detail: ["/photos/rocket.jpg"],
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
    pegi: 7,
    taille: 1.2,
    photo_couverture: "/photos/celeste.jpg",
    photo_detail: ["/photos/celeste.jpg"],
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
    pegi: 18,
    taille: 60,
    photo_couverture: "/photos/revil.jpg",
    photo_detail: ["/photos/revil.jpg"],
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
    pegi: 7,
    taille: 0.25,
    photo_couverture: "/photos/among.jpg",
    photo_detail: ["/photos/among.jpg"],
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
    pegi: 12,
    taille: 60,
    photo_couverture: "/photos/stf.jpg",
    photo_detail: ["/photos/stf.jpg"],
    enligne: true,
    enLocal: true,
  },
];

export async function ajouterUnJeu(donneesJeu: Jeu): Promise<string> {
  const jeuFormate: Jeu = {
    ...donneesJeu,
    photo_couverture: toCloudinaryUrl(donneesJeu.photo_couverture),
    photo_detail: donneesJeu.photo_detail.map(toCloudinaryUrl),
  };

  const docRef = await addDoc(collection(db, "jeux"), jeuFormate);
  console.log("Jeu ajouté avec succès ! ID :", docRef.id);
  return docRef.id;
}

export async function getJeux(): Promise<Jeu[]> {
  const jeuxCollection = collection(db, "jeux");
  const querySnapshot = await getDocs(jeuxCollection);
  return querySnapshot.docs.map((document) => ({
    ...(document.data() as Jeu),
    id: document.id,
  }));
}

export async function getJeuById(id: string): Promise<Jeu> {
  const docRef = doc(db, "jeux", id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    throw new Error("Jeu introuvable.");
  }

  return {
    ...(docSnap.data() as Jeu),
    id: docSnap.id,
  };
}

export async function insererTousLesJeux(): Promise<void> {
  for (const jeu of jeuxDeTest) {
    await ajouterUnJeu(jeu);
  }
}