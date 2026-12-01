# TODO — compiler l’APK et tester les notifications FCM

## Déjà fait

- [x] Mettre Node.js à jour pour pouvoir utiliser Capacitor.
- [x] Compiler le bundle web avec `npm run build`.
- [x] Synchroniser le projet Android avec `npx cap sync android`.
- [x] Configurer le compte de service à l’emplacement `src/assets/firebase-service-account.json`.

## Installer le SDK Android depuis VS Code

- [ ] Télécharger les [Android Command-line Tools pour Linux](https://developer.android.com/studio#command-line-tools-only) depuis le site officiel.
- [ ] Extraire les outils dans le SDK local :

  ```bash
  mkdir -p /home/tsiky/Android/Sdk/cmdline-tools
  unzip ~/Downloads/commandlinetools-linux-15859902_latest.zip -d /tmp/android-cmdline-tools
  mv /tmp/android-cmdline-tools/cmdline-tools /home/tsiky/Android/Sdk/cmdline-tools/latest
  ```

  Si le nom du ZIP téléchargé diffère, l’utiliser dans la commande `unzip`.

- [ ] Configurer le terminal courant :

  ```bash
  export ANDROID_HOME=/home/tsiky/Android/Sdk
  export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
  ```

- [ ] Installer les outils et la plateforme demandés par le projet (`compileSdkVersion = 36`) :

  ```bash
  sdkmanager --sdk_root="$ANDROID_HOME" "platform-tools" "platforms;android-36" "build-tools;36.0.0"
  ```

- [ ] Accepter les licences Android :

  ```bash
  sdkmanager --licenses
  ```

- [ ] Depuis le dossier `android`, créer `local.properties` avec le chemin réel du SDK :

  ```bash
  printf 'sdk.dir=/home/tsiky/Android/Sdk\n' > local.properties
  ```

## Compiler l’APK

- [ ] Depuis le dossier `android`, compiler l’APK debug :

  ```bash
  ./gradlew assembleDebug
  ```

- [ ] Vérifier que l’APK existe ici :

  ```text
  android/app/build/outputs/apk/debug/app-debug.apk
  ```

- [ ] Installer cet APK sur deux téléphones Android (ou un téléphone et un émulateur Android avec Google Play Services).

## Vérifier le flux de bout en bout

- [ ] Sur l’appareil destinataire, se connecter avec un compte utilisateur et autoriser les notifications.
- [ ] Vérifier dans Firestore que le token est enregistré dans `users/{uid}.fcmToken`.
- [ ] Sur l’autre appareil, se connecter comme admin et ajouter un jeu depuis l’APK.
- [ ] App destinataire ouverte : vérifier le toast FCM et la cloche avec son badge mis à jour.
- [ ] App destinataire en arrière-plan : ajouter un autre jeu et vérifier la notification dans le panneau Android.
- [ ] Rouvrir directement l’app, sans cliquer sur le push : vérifier que le badge de la cloche est restauré depuis Firestore.
- [ ] Cliquer sur un élément de la cloche ou sur le push : vérifier que la fiche du jeu s’ouvre.

> Ajouter un jeu depuis la version web sur PC permet de vérifier l’écriture Firestore et la cloche, mais ne déclenche pas l’envoi FCM. Pour vérifier le push, ajouter le jeu depuis l’APK Android.

> Les règles Firestore actuelles autorisent tout accès jusqu’au 23 décembre 2026. Il faudra les mettre à jour avant leur expiration si les tests continuent après cette date.
