import { ThemedText } from "@/components/themed-text";
import { useAppStore } from "@/store/useAppStore";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View } from "react-native";

export default function ProfileOnboarding() {
  const router = useRouter();
  const setProfile = useAppStore((state) => state.setProfile);

  const colorScheme = useColorScheme()

  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const isValid = useMemo(() => !!name && !!gender && !!birthDate, [name, gender, birthDate]);
  const handleNext = async () => {
    if (!isValid || !birthDate) return;
    await setProfile({ name, gender, birthDate: birthDate.toISOString(), isOnboarded: false });
    router.push("/onboarding/pin");
  };

  return (
    <View style={styles.container}>
      <ThemedText type="title" style={styles.title}>Lengkapi Profil</ThemedText>

      <TextInput
        placeholder="Nama"
        value={name}
        onChangeText={setName}
        style={[styles.input, {color: colorScheme === 'light' ? 'black' : 'white'}]}
        placeholderTextColor={colorScheme === 'light' ? '#666' : '#888'}
      />

        <View
            style={{
            borderWidth: 1,
            borderColor: colorScheme === "dark" ? "#555" : "#ccc",
            borderRadius: 10,
            marginBottom: 12,
            position: "relative",
            overflow: "hidden", // biar radius kepake
            }}
        >
            <Picker
            selectedValue={gender}
            onValueChange={(val) => setGender(val)}
            dropdownIconColor={colorScheme === "dark" ? "#fff" : "#000"} // icon bawaan
            style={{
                color: colorScheme === "dark" ? "#fff" : "#000",
                backgroundColor: colorScheme === "dark" ? "#1c1c1c" : "#fff",
            }}
            >
            <Picker.Item label="Pilih Gender" value="" />
            <Picker.Item label="Laki-laki" value="male" />
            <Picker.Item label="Perempuan" value="female" />
            </Picker>
        </View>

        <TouchableOpacity
            style={[
              styles.input,
              { borderColor: colorScheme === "dark" ? "#555" : "#ccc" },
            ]}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={{ color: birthDate ? (colorScheme === "dark" ? "#fff" : "#000") : "#888" }}>
              {birthDate ? birthDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: '2-digit' }) : "Pilih Tanggal Lahir"}
            </Text>
        </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={birthDate || new Date()}
          mode="date"
          display="calendar"
          onChange={(e, d) => {
            setShowDatePicker(false);
            if (d) setBirthDate(d);
          }}
        />
      )}

      <Text style={styles.note}>
        Data ini hanya disimpan di perangkatmu. Aplikasi ini berjalan sepenuhnya offline.
      </Text>

      <TouchableOpacity
        style={[
          styles.btn,
          { backgroundColor: isValid ? "#5da37c" : "#ccc" },
        ]}
        disabled={!isValid}
        onPress={handleNext}
      >
        <Text style={styles.btnText}>Lanjut</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 64, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  input: {
    borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 12, marginBottom: 12,
  },
  note: { fontSize: 12, color: "#666", marginBottom: 16 },
  btn: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginTop: "auto",
  },
  btnText: { color: "white", fontWeight: "600", fontSize: 16 },
});
