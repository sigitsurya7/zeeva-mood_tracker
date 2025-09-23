import { useAppStore } from "@/store/useAppStore";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View } from "react-native";

export default function PinOnboarding() {
  const router = useRouter();
  const setPinDb = useAppStore((state) => state.setPin);

  const [pin, setPin] = useState("");
  const inputRef = useRef<TextInput>(null);
  const length = 6;

  const colorScheme = useColorScheme()

  const handleChange = (text: string) => {
    if (/^\d*$/.test(text) && text.length <= length) {
      setPin(text);
    }
  };

  const handleNext = async () => {
    if (pin.length === length) {
      await setPinDb(pin);
      router.push("/onboarding/notification");
    }
  };

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Buat PIN Aplikasi</Text>

      <TouchableOpacity
        activeOpacity={1}
        onPress={() => inputRef.current?.focus()}
        style={styles.pinRow}
      >
        {[...Array(length)].map((_, i) => (
          <View key={i} style={[styles.box, pin[i] && styles.filled]}>
            <Text style={[styles.text, {color: colorScheme === 'light' ? 'black' : 'white'}]}>{pin[i] || ""}</Text>
          </View>
        ))}
        <TextInput
          ref={inputRef}
          value={pin}
          onChangeText={handleChange}
          keyboardType="number-pad"
          maxLength={length}
          style={styles.hiddenInput}
        />
      </TouchableOpacity>

      <Text className="text-gray-500 mb-4">Masukkan 6 digit PIN</Text>

      <TouchableOpacity
        style={[
          styles.btn,
          { backgroundColor: pin.length === length ? "#5da37c" : "#ccc" },
        ]}
        disabled={pin.length !== length}
        onPress={handleNext}
      >
        <Text style={styles.btnText}>Lanjut</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  pinRow: { flexDirection: "row", justifyContent: "center", marginVertical: 20 },
  box: {
    width: 50, height: 50, borderWidth: 2, borderColor: "#ccc",
    marginHorizontal: 5, justifyContent: "center", alignItems: "center", borderRadius: 8,
  },
  filled: { borderColor: "#5da37c" },
  text: { fontSize: 20, fontWeight: "600" },
  hiddenInput: { position: "absolute", opacity: 0 },
  btn: {
    paddingVertical: 16, borderRadius: 12, alignItems: "center", width: "100%",
    marginTop: "auto",
  },
  btnText: { color: "white", fontWeight: "600", fontSize: 16 },
});
