import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from "react-native";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";

export default function WelcomeOnboarding() {
  const router = useRouter();
  const colorScheme = useColorScheme();

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title" style={styles.title}>Selamat Datang</ThemedText>
        <Text
          style={{
            fontSize: 34,
            fontWeight: '800',
            textAlign: 'center',
            color: colorScheme === 'light' ? '#1C3B30' : '#a8d8b9',
            marginBottom: 4,
          }}
        >
          KWALA 🐨 <Text style={{ color: '#54B3A0' }}>SPACE</Text>
        </Text>
        <Text
          style={{
            textAlign: 'center',
            color: colorScheme === 'light' ? '#1C3B30' : '#a8d8b9',
          }}
        >
          Di sini semua rasa diterima
        </Text>
      </View>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => router.push("/onboarding/profile")}
        activeOpacity={0.8}
      >
        <Text style={styles.btnText}>Mulai</Text>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  content: { alignItems: "center", marginBottom: "auto", marginTop: "auto" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 8, textAlign: "center" },
  brand: { fontSize: 32, fontWeight: "800", marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 16, textAlign: "center", color: "#666" },
  btn: {
    backgroundColor: "#5da37c",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginTop: "auto",
  },
  btnText: { color: "white", fontWeight: "600", fontSize: 16 },
});
