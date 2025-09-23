import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CustomAlert } from '@/components/ui/CustomAlert';
import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';

const moods = [
  { title: 'bahagia', icon: '😊', color: 'bg-[#FFE15D]' },
  { title: 'sedih', icon: '😢', color: 'bg-[#4A90E2]' },
  { title: 'marah', icon: '😠', color: 'bg-[#FF5D5D]' },
  { title: 'cemas', icon: '😰', color: 'bg-[#8B5ABC]' },
  { title: 'netral', icon: '😐', color: 'bg-[#A0AEC0]' },
  { title: 'tenang', icon: '😌', color: 'bg-[#6BCB77]' },
];

const topics = ['Keluarga', 'Kerja', 'Cinta', 'Sekolah', 'Diri Sendiri', 'Teman', 'Lainnya'];
const months = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

export default function ModalScreen() {
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [detail, setDetail] = useState('');
  const [plain, setPlain] = useState('');
  const countsLabel = useMemo(() => {
    const words = plain ? plain.trim().split(/\s+/).filter(Boolean).length : 0;
    const chars = plain.length;
    return `${words} kata • ${chars} karakter`;
  }, [plain]);

  const today = new Date();
  const day = today.getDate();
  const month = months[today.getMonth()];

  const editorRef = useRef<RichEditor>(null);
  const [showCancelAlert, setShowCancelAlert] = useState(false);
  const [showInfoAlert, setShowInfoAlert] = useState(false);

  const handleCancel = () => setShowCancelAlert(true);

  const colorScheme = useColorScheme();
  const router = useRouter();
  const { setJournal } = useAppStore(); // 👉 ambil dari store

  // komponen item mood dengan animasi
  const MoodItem = ({ mood }: { mood: typeof moods[0] }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const isActive = selectedMood === mood.title;

    const handlePress = () => {
      setSelectedMood(mood.title);
      Animated.spring(scaleAnim, {
        toValue: 1.08,
        friction: 3,
        useNativeDriver: true,
      }).start(() => {
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }).start();
      });
    };

    return (
      <Pressable onPress={handlePress} className="w-[47%] mb-4">
        <Animated.View
          style={{ transform: [{ scale: scaleAnim }] }}
          className={`
            rounded-2xl border-2 p-6 items-center justify-center
            ${isActive ? 'border-[#5da37c] bg-white dark:bg-slate-900 shadow-lg' : `${mood.color} border-gray-300`}
          `}
        >
          <Text className="text-5xl mb-2">{mood.icon}</Text>
          <ThemedText
            type="defaultSemiBold"
            className={isActive ? 'text-black' : 'text-gray-700'}
          >
            {mood.title.charAt(0).toUpperCase() + mood.title.slice(1)}
          </ThemedText>
        </Animated.View>
      </Pressable>
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* STEP 1: Pilih Mood */}
      {step === 1 && (
        <>
          <ThemedText type="heading" className="text-center font-semibold">
            Apa yang kamu rasakan?
          </ThemedText>

          <ThemedView className="flex-1 flex-row flex-wrap justify-between px-2 mt-10">
            {moods.map((mood, index) => (
              <MoodItem key={index} mood={mood} />
            ))}
          </ThemedView>

          <ThemedText className="text-gray-600">Tentang apa itu?</ThemedText>
          <View className="flex-row flex-wrap gap-2 mt-2 justify-center">
            {topics.map((topic) => (
              <TouchableOpacity
                key={topic}
                onPress={() => setSelectedTopic(topic)}
                className={`
                  px-4 py-2 rounded-full border 
                  ${selectedTopic === topic ? 'bg-[#a8d8b9] border-[#5da37c]' : 'border-gray-300'}
                `}
              >
                <Text
                  className={`
                    ${colorScheme === 'light'
                      ? 'text-black'
                      : selectedTopic === topic
                        ? 'text-black'
                        : 'text-white'}
                  `}
                >
                  {topic}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tombol Next di tengah */}
          <TouchableOpacity
            disabled={!selectedMood || !selectedTopic}
            onPress={() => setStep(2)}
            className={`mt-6 self-center w-1/2 py-5 rounded-xl ${
              !selectedMood || !selectedTopic ? 'bg-gray-300' : 'bg-[#5da37c]'
            }`}
          >
            <Text className="text-white text-center font-semibold">Next</Text>
          </TouchableOpacity>
        </>
      )}

      {/* STEP 2: Detail */}
      {step === 2 && (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 120 }} // kasih ruang buat tombol bawah
          showsVerticalScrollIndicator={false}
        >
          <View
            className={`py-4 px-4 mb-10 ${
              moods.find((m) => m.title === selectedMood)?.color
            } rounded-xl flex-row justify-between items-center`}
          >
            {/* Kiri: Tanggal */}
            <View>
              <Text className="text-3xl font-bold">{day}</Text>
              <Text className="text-xl">{month}</Text>
            </View>

            {/* Kanan: Mood */}
            {selectedMood && (
              <Text className="font-semibold text-4xl capitalize">
                {moods.find((m) => m.title === selectedMood)?.icon}
              </Text>
            )}
          </View>

          <ThemedText className="mb-2 font-medium">
            Mau ceritakan detailnya kepadaku?
          </ThemedText>

          <RichEditor
            ref={editorRef}
            initialContentHTML={detail}
            onChange={(html) => {
              setDetail(html);
              const textOnly = html.replace(/<[^>]+>/g, '').replace(/&nbsp;?/g, ' ').trim();
              setPlain(textOnly);
            }}
            placeholder="Tulis ceritamu di sini..."
            useContainer={true}
            editorStyle={{
              backgroundColor: colorScheme === "dark" ? "#111827" : "#ffffff",
              color: colorScheme === "dark" ? "#f3f4f6" : "#111827",
              placeholderColor: colorScheme === "dark" ? "#6b7280" : "#9ca3af",
              cssText: undefined,
              contentCSSText: `
                padding: 12px 14px;
                font-size: 17px;
                line-height: 26px;
                ${colorScheme === "dark" ? "caret-color: #5da37c;" : ""}
                p { margin: 0 0 10px; }
                h1 { font-size: 22px; margin: 12px 0; }
                h2 { font-size: 19px; margin: 10px 0; }
                ul, ol { padding-left: 20px; }
              `,
            }}
            style={{
              minHeight: 300,
              borderWidth: 1,
              borderColor: colorScheme === "dark" ? (plain ? "#374151" : "#374151") : "#e5e7eb",
              borderRadius: 16,
              marginBottom: 10,
              backgroundColor: colorScheme === "dark" ? "#111827" : "#ffffff",
            }}
          />

          <View
            style={{
              backgroundColor: colorScheme === "dark" ? "#1f2937" : "#f3f4f6",
              borderRadius: 14,
              paddingVertical: 4,
              paddingHorizontal: 6,
              marginBottom: 8,
            }}
          >
            <RichToolbar
              editor={editorRef}
              actions={[
                actions.setBold,
                actions.setItalic,
                actions.setUnderline,
                actions.setStrikethrough,
                actions.heading1,
                actions.heading2,
                actions.insertBulletsList,
                actions.insertOrderedList,
                actions.checkboxList,
                actions.undo,
                actions.redo,
              ]}
              iconTint={colorScheme === "dark" ? "#a7f3d0" : "#065f46"}
              selectedIconTint={colorScheme === "dark" ? "#ffffff" : "#000000"}
              style={{
                backgroundColor: 'transparent',
                borderRadius: 12,
              }}
            />

            {/* Small utility row */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6, paddingBottom: 4 }}>
              <Text style={{ color: colorScheme === 'dark' ? '#9ca3af' : '#6b7280', fontSize: 12 }}>
                {countsLabel}
              </Text>
              <TouchableOpacity onPress={() => editorRef.current?.blurContentEditor()}>
                <Text style={{ color: colorScheme === 'dark' ? '#a7f3d0' : '#065f46', fontWeight: '600' }}>Sembunyikan keyboard</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Topic label */}
          <View className="mt-4 flex-row px-4">
            <Text className="px-4 py-2 rounded-full border bg-[#a8d8b9] border-[#5da37c]">
              {selectedTopic}
            </Text>
          </View>
        </ScrollView>
      )}

      {step === 2 && (
        <View className="absolute bottom-6 left-0 right-0 flex-row px-4">
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-1 py-5 rounded-xl bg-gray-300 mr-2 items-center"
          >
            <Text className="text-gray-800 font-medium">Batal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={async () => {
              if (selectedMood && selectedTopic) {
                await setJournal({
                  title: `${selectedTopic} - ${selectedMood}`,
                  date: today.toISOString(),
                  mood: selectedMood,
                  topic: selectedTopic,
                  content: detail,
                });
              }
              router.back();
            }}
            className="flex-1 py-5 rounded-xl bg-[#5da37c] ml-2 items-center"
          >
            <Text className="text-white font-semibold">Simpan</Text>
          </TouchableOpacity>
        </View>
      )}

      <CustomAlert
        visible={showCancelAlert}
        title="Apa kau benar ingin membatalkan ini?"
        onClose={() => setShowCancelAlert(false)}
        onConfirm={() => {
          setShowCancelAlert(false);
          setShowInfoAlert(true); // munculin alert info
        }}
      />

      {/* Info setelah confirm */}
      <CustomAlert
        visible={showInfoAlert}
        title="Berceritalah nanti jika kau siap"
        onClose={() => {
          setShowInfoAlert(false);
          router.back(); // tutup modal screen
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    paddingTop: 80,
  },
});
