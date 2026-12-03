<template>
  <ion-app>
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { IonApp, IonRouterOutlet, toastController } from "@ionic/vue";
import router from "@/router";
import { useFavoris } from "@/composable/useFavoris";

let notificationListeners: PluginListenerHandle[] = [];

onMounted(async () => {
  // Charge les favoris localement (Preferences), dès le démarrage.
  const { chargerFavoris } = useFavoris();
  void chargerFavoris();

  if (Capacitor.getPlatform() !== "android") return;

  notificationListeners = await Promise.all([
    PushNotifications.addListener("pushNotificationReceived", async (notification) => {
      const toast = await toastController.create({
        header: notification.title || "Nouvelle notification",
        message: notification.body || "",
        duration: 4000,
        position: "top",
      });
      await toast.present();
    }),
    PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
      const jeuId = notification.data?.jeuId ?? notification.data?.gameId;
      if (typeof jeuId === "string" && jeuId.length > 0) {
        void router.push({ name: "Fiche", params: { id: jeuId } });
      }
    }),
  ]);
});

onUnmounted(() => {
  void Promise.all(notificationListeners.map((listener) => listener.remove()));
});
</script>
