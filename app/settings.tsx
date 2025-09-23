import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import Modal from "react-native-modal";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CustomAlert } from "@/components/ui/CustomAlert";
import PinInput from "@/components/ui/PinInput";
import { clearAllTables } from "@/utils/db";
import {
  cancelDailyNotifications,
  registerForPushNotificationsAsync,
  scheduleDailyNotification,
} from "@/utils/notification";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";

import { useAppStore } from "@/store/useAppStore";

export default function SettingsScreen() {
  const colorScheme = useColorScheme();

  // store
  const { profile, setProfile, setPin, loadProfile } = useAppStore();

  const [notifications, setNotifications] = useState(true);

  // modal states
  const [showProfile, setShowProfile] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showData, setShowData] = useState(false);

  // profile form
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // PIN
  const [pin, setPinState] = useState("");

  // Alert
  const [showResetAlert, setShowResetAlert] = useState(false);

  // Data size
  const [dataSize, setDataSize] = useState("0 MB");

  // Load data profile dan db size
  // Load profile once
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // When profile changes or modal opened, hydrate form
  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setGender(profile.gender ?? "");
      setBirthDate(profile.birthDate ? new Date(profile.birthDate) : null);
    }
  }, [profile, showProfile]);

  const isProfileValid = useMemo(() => !!name && !!gender && !!birthDate, [name, gender, birthDate]);

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="text-center text-black dark:text-white text-4xl my-4">
          Pengaturan
        </Text>

        {/* Profile */}
        <TouchableOpacity
          style={styles.itemRow}
          onPress={() => setShowProfile(true)}
        >
          <Ionicons
            name="person-circle-outline"
            size={22}
            color={colorScheme === "light" ? "black" : "white"}
          />
          <ThemedText style={styles.itemText}>Profil</ThemedText>
        </TouchableOpacity>

        {/* Privasi & Keamanan */}
        <TouchableOpacity
          style={styles.itemRow}
          onPress={() => setShowPrivacy(true)}
        >
          <Ionicons
            name="lock-closed-outline"
            size={22}
            color={colorScheme === "light" ? "black" : "white"}
          />
          <ThemedText style={styles.itemText}>Privasi & Keamanan</ThemedText>
        </TouchableOpacity>

        {/* Notifikasi */}
        <View style={styles.itemRow}>
          <Ionicons
            name="notifications-outline"
            size={22}
            color={colorScheme === "light" ? "black" : "white"}
          />
          <ThemedText style={styles.itemText}>Notifikasi Harian</ThemedText>
          <View style={{ flex: 1 }} />
          <Switch
            value={notifications}
            onValueChange={async (val) => {
              setNotifications(val);
              if (val) {
                const granted = await registerForPushNotificationsAsync();
                if (granted) await scheduleDailyNotification(20, 0);
              } else {
                await cancelDailyNotifications();
              }
            }}
          />
        </View>

        {/* Tentang */}
        <View style={styles.itemRow}>
          <Ionicons
            name="information-circle-outline"
            size={22}
            color={colorScheme === "light" ? "black" : "white"}
          />
          <View>
            <ThemedText style={styles.itemText}>Kwala Space v1.0.0</ThemedText>
            <Text style={styles.itemSubText}>Dibuat dengan ❤️ oleh Zeeva</Text>
          </View>
        </View>
      </ScrollView>

      {/* =========== MODALS =========== */}

      {/* Profile Modal */}
      <Modal isVisible={showProfile} onBackdropPress={() => setShowProfile(false)}>
        <ThemedView style={styles.modalBox}>
          <ThemedText type="heading" style={{ marginBottom: 10 }}>
            Profil
          </ThemedText>
          <TextInput
            placeholder="Nama"
            value={name}
            onChangeText={setName}
            style={[styles.input, { color: colorScheme === "light" ? "black" : "white" }]}
            placeholderTextColor="#888"
          />

          {/* Gender */}
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={gender}
              onValueChange={setGender}
              dropdownIconColor={colorScheme === "dark" ? "#fff" : "#000"}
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

          {/* Birthdate */}
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={{ color: birthDate ? (colorScheme === "dark" ? "white" : "black") : "#888" }}>
              {birthDate
                ? birthDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: '2-digit' })
                : "Pilih Tanggal Lahir"}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={birthDate || new Date()}
              mode="date"
              display="calendar"
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (date) setBirthDate(date);
              }}
            />
          )}

          <Text className="text-xs text-gray-500 mb-4">
            Data ini hanya disimpan di perangkatmu (offline).
          </Text>

          <TouchableOpacity
            disabled={!isProfileValid}
            style={[styles.primaryBtn, !isProfileValid && styles.btnDisabled]}
            onPress={async () => {
              await setProfile({
                name,
                gender,
                isOnboarded: true,
                birthDate: birthDate?.toISOString() || '',
              });
              setShowProfile(false);
            }}
          >
            <Text style={styles.btnText}>Simpan</Text>
          </TouchableOpacity>
        </ThemedView>
      </Modal>

      {/* Privacy Modal */}
      <Modal isVisible={showPrivacy} onBackdropPress={() => setShowPrivacy(false)}>
        <ThemedView style={styles.modalBox}>
          <ThemedText type="heading" style={{ marginBottom: 20 }}>
            Privasi & Keamanan
          </ThemedText>

          {/* PIN */}
          <ThemedText style={{ marginBottom: 6 }}>Atur PIN Aplikasi</ThemedText>
          <View className="p-2">
            <PinInput length={6} onComplete={(val) => setPinState(val)} />
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={async () => {
              if (!pin || pin.length !== 6) {
                alert("Masukkan PIN 6 digit!");
                return;
              }
              await setPin(pin);
              setShowPrivacy(false);
            }}
          >
            <Text style={styles.btnText}>Simpan PIN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dangerBtn, { marginTop: 20 }]}
            onPress={() => {
              setShowPrivacy(false);
              setShowResetAlert(true); // Tampilkan konfirmasi dulu
            }}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>
              Reset Semua Data
            </Text>
          </TouchableOpacity>
        </ThemedView>
      </Modal>

      {/* Reset Alert */}
      <CustomAlert
        visible={showResetAlert}
        title="Apakah kamu yakin ingin mereset semua data?"
        onClose={() => setShowResetAlert(false)}
        onConfirm={async () => {
          await clearAllTables();
          setShowResetAlert(false);
          await loadProfile();
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 80 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#ddd",
  },
  itemText: { marginLeft: 12, fontSize: 16 },
  itemSubText: { marginLeft: 12, fontSize: 12, color: "#666" },
  modalBox: { borderRadius: 16, padding: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: "#5da37c",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnText: { color: "white", fontWeight: "600" },
  dangerBtn: {
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 12,
    borderColor: "#ccc",
    overflow: "hidden",
  },
});
