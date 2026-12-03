# Clé de compte de service Firebase (envoi FCM)

Le fichier `firebase-service-account.json` (gitignoré) est requis pour **envoyer
les notifications push** depuis l'application (admin → autres utilisateurs).

## Comment l'obtenir

1. Ouvre la [console Firebase](https://console.firebase.google.com/) et sélectionne
   le projet **`mobile-firebase-s5`**.
2. Va dans **Paramètres du projet → Compte[README.md](README.md)s de service**.
3. Clique sur **Générer une nouvelle clé privée**.
4. Télécharge le fichier JSON.
5. Copie-le ici en le renommant exactement **`firebase-service-account.json`** :

   ```text
   src/assets/firebase-service-account.json
   ```

Tu peux t'inspirer du modèle ``firebase-service-account.json`.json`` (ce dossier).

> ⚠️ Ce fichier contient une clé privée : ne le commite **jamais** dans Git
> (il est déjà exclu via `.gitignore`).

> Sans ce fichier, les notifications in-app (la cloche) continuent de fonctionner,
> mais l'envoi du push natif échoue.
