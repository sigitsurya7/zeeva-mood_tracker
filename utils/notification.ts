import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowAlert: true, // penting untuk Android
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Minta izin notifikasi
export async function registerForPushNotificationsAsync() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return finalStatus === "granted";
}

// Jadwalkan notifikasi harian
export async function scheduleDailyNotification(hour: number, minute: number) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "📓 Saatnya journaling!",
      body: "Hei, sudahkah kamu isi mood hari ini?",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY, // ini daily
      hour,
      minute,
    },
  });
}

// Hapus semua notifikasi terjadwal
export async function cancelDailyNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
