import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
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
import { cancelDailyNotifications, registerForPushNotificationsAsync, scheduleDailyNotification } from "@/utils/notification";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);

  const colorScheme = useColorScheme()

  // state modal
  const [showProfile, setShowProfile] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showData, setShowData] = useState(false);

  // form profile
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // PIN
  const [pin, setPin] = useState("");

  // Alert
  const [showResetAlert, setShowResetAlert] = useState(false);

  const dataSize = "1.2 MB";

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Profile */}
        <TouchableOpacity
          style={styles.itemRow}
          onPress={() => setShowProfile(true)}
        >
          <Ionicons name="person-circle-outline" size={22} color={ colorScheme === 'light' ? 'black' : 'white' } />
          <ThemedText style={styles.itemText}>Profil</ThemedText>
        </TouchableOpacity>

        {/* Privasi & Keamanan */}
        <TouchableOpacity
          style={styles.itemRow}
          onPress={() => setShowPrivacy(true)}
        >
          <Ionicons name="lock-closed-outline" size={22} color={ colorScheme === 'light' ? 'black' : 'white' } />
          <ThemedText style={styles.itemText}>Privasi & Keamanan</ThemedText>
        </TouchableOpacity>

        {/* Data & Penyimpanan */}
        <TouchableOpacity
          style={styles.itemRow}
          onPress={() => setShowData(true)}
        >
          <Ionicons name="folder-outline" size={22} color={ colorScheme === 'light' ? 'black' : 'white' } />
          <ThemedText style={styles.itemText}>Data & Penyimpanan</ThemedText>
        </TouchableOpacity>

        {/* Pengalaman Pengguna */}
        <View style={styles.itemRow}>
          <Ionicons name="notifications-outline" size={22} color={ colorScheme === 'light' ? 'black' : 'white' } />
          <ThemedText style={styles.itemText}>Notifikasi Harian</ThemedText>
          <Switch
            value={notifications}
            onValueChange={async (val) => {
              setNotifications(val);
              if (val) {
                const granted = await registerForPushNotificationsAsync();
                if (granted) {
                  await scheduleDailyNotification(20, 0); // contoh jam 20:00
                }
              } else {
                await cancelDailyNotifications();
              }
            }}
            style={{ marginLeft: "auto" }}
          />
        </View>

        {/* Tentang */}
        <View style={styles.itemRow}>
          <Ionicons name="information-circle-outline" size={22} color={ colorScheme === 'light' ? 'black' : 'white' } />
          <View>
            <ThemedText style={styles.itemText}>Kwala Space v1.0.0</ThemedText>
            <Text style={styles.itemSubText}>
              Dibuat dengan ❤️ oleh Zeeva
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* ================== MODALS ================== */}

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
            style={styles.input}
            placeholderTextColor={colorScheme === 'light' ? 'black' : 'white'}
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
              {birthDate ? birthDate.toISOString().split("T")[0] : "Pilih Tanggal Lahir"}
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
            Data ini hanya disimpan di perangkatmu. Aplikasi ini berjalan sepenuhnya offline.
          </Text>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              if (!name || !gender || !birthDate) {
                alert("Harap lengkapi semua data profil.");
                return;
              }
              console.log("Profil disimpan:", { name, gender, birthDate });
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

          {/* Atur PIN */}
          <ThemedText style={{ marginBottom: 6 }}>Atur PIN Aplikasi</ThemedText>
          <View className="p-2">
            <PinInput
              length={6}
              onComplete={(pin) => {
                console.log("PIN lengkap:", pin);
                setPin(pin);
              }}
            />
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              console.log("PIN diset:", pin);
              setShowPrivacy(false);
            }}
          >
            <Text style={styles.btnText}>Simpan PIN</Text>
          </TouchableOpacity>

          {/* Reset Data */}
          <TouchableOpacity
            style={[styles.dangerBtn, { marginTop: 20 }]}
            onPress={() => {
              setShowPrivacy(false);
              setShowResetAlert(true);
            }}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>Reset Semua Data</Text>
          </TouchableOpacity>
        </ThemedView>
      </Modal>

      {/* Data & Penyimpanan Modal */}
      <Modal isVisible={showData} onBackdropPress={() => setShowData(false)}>
        <ThemedView style={styles.modalBox}>
          <ThemedText type="heading" style={{ marginBottom: 20 }}>
            Data & Penyimpanan
          </ThemedText>
          <ThemedText>Ukuran data tersimpan: {dataSize}</ThemedText>

          <TouchableOpacity
            style={[styles.primaryBtn, { marginTop: 20 }]}
            onPress={() => {
              console.log("Cache dibersihkan");
              setShowData(false);
            }}
          >
            <Text style={styles.btnText}>Bersihkan Cache</Text>
          </TouchableOpacity>
        </ThemedView>
      </Modal>

      {/* Reset Confirm Alert */}
      <CustomAlert
        visible={showResetAlert}
        title="Apakah kamu yakin ingin mereset semua data?"
        onClose={() => setShowResetAlert(false)}
        onConfirm={() => {
          setShowResetAlert(false);
          console.log("Data direset");
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 20,
    textAlign: "center",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#ddd",
  },
  itemText: {
    marginLeft: 12,
    fontSize: 16,
  },
  itemSubText: {
    marginLeft: 12,
    fontSize: 12,
    color: "#666",
  },
  modalBox: {
    borderRadius: 16,
    padding: 20,
  },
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
  btnText: {
    color: "white",
    fontWeight: "600",
  },
  dangerBtn: {
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
});
