import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getDb } from "@/utils/db";
import { getDateKey } from "@/hooks/dateKeys";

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

  const content = await buildPersonalizedContent();

  await Notifications.scheduleNotificationAsync({
    content,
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

type Mood = 'bahagia' | 'sedih' | 'marah' | 'cemas' | 'netral' | 'tenang';

const notifByMood: Record<Mood, string> = {
  bahagia: "Kemarin kamu bahagia, ada cerita apa hari ini?",
  sedih: "Kemarin kamu sedih. Semoga hari ini lebih ringan. Mau cerita?",
  marah: "Kemarin kamu marah. Ambil napas dulu, yuk. Ada apa hari ini?",
  cemas: "Kemarin kamu cemas. Aku di sini untukmu. Mau berbagi?",
  netral: "Kemarin harimu netral. Ayo tulis apa pun yang terlintas hari ini.",
  tenang: "Kemarin kamu tenang. Jaga ritmenya, ya. Ada hal baik lagi?",
};

async function buildPersonalizedContent(): Promise<Notifications.NotificationContentInput> {
  try {
    const db = getDb();
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yKey = getDateKey(yesterday);

    type Row = { mood: string };
    const rows = await db.getAllAsync<Row>(
      "SELECT mood FROM journaling WHERE date LIKE ?",
      [`${yKey}%`]
    );

    const mood = topMood(rows.map(r => r.mood));
    const body = mood ? notifByMood[mood] : "Bagikan ceritamu hari ini — apa kabarmu?";

    return {
      title: "📓 Saatnya journaling!",
      body,
    };
  } catch (e) {
    return {
      title: "📓 Saatnya journaling!",
      body: "Hei, sudahkah kamu isi mood hari ini?",
    };
  }
}

function topMood(moods: string[]): Mood | null {
  const counts: Partial<Record<Mood, number>> = {};
  for (const m of moods) {
    if (!m) continue;
    const key = m as Mood;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  let best: Mood | null = null;
  let max = 0;
  (Object.keys(counts) as Mood[]).forEach((k) => {
    const c = counts[k] ?? 0;
    if (c > max) { max = c; best = k; }
  });
  return best;
}
