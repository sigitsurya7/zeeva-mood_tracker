import { useAppStore } from "@/store/useAppStore";
import { scheduleDailyNotification } from "@/utils/notification";
import { setUnlocked } from "@/utils/pinLock";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function NotificationOnboarding() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const handleFinish = async (withNotif: boolean) => {
    setLoading(true);
    try {
      if (withNotif) {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status === "granted") {
          await scheduleDailyNotification(20, 0);
        }
      }

      // ✅ update onboarded ke true
      await setOnboarded();
      await setUnlocked(true);

      // pindah ke dashboard
      router.replace("/(tabs)");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notifikasi Harian</Text>
      <Text style={styles.desc}>
        Izinkan aplikasi mengirimkan pengingat harian supaya kamu tidak lupa
        mencatat perasaanmu.
      </Text>

      <TouchableOpacity
        style={[styles.btn, { backgroundColor: "#5da37c" }]}
        onPress={() => handleFinish(true)}
        disabled={loading}
      >
        <Text style={styles.btnText}>
          {loading ? "Memproses..." : "Aktifkan Notifikasi"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, { backgroundColor: "#ccc" }]}
        onPress={() => handleFinish(false)}
        disabled={loading}
      >
        <Text style={[styles.btnText, { color: "#333" }]}>Lewati</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  desc: { fontSize: 14, textAlign: "center", color: "#666", marginBottom: 30 },
  btn: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginBottom: 12,
  },
  btnText: { color: "white", fontWeight: "600", fontSize: 16 },
});
