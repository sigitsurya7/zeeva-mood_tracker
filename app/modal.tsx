import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

const moods = [
  { title: 'happy', icon: '😊' },
  { title: 'sad', icon: '😢' },
  { title: 'angry', icon: '😠' },
  { title: 'anxious', icon: '😰' },
  { title: 'neutral', icon: '😐' },
  { title: 'calm', icon: '😌' },
];

const topics = ['Keluarga', 'Kerja', 'Cinta', 'Sekolah', 'Lainnya'];

// mapping warna background sesuai mood
const bgColors: Record<string, string> = {
  happy: 'bg-yellow-100',
  sad: 'bg-blue-100',
  angry: 'bg-red-100',
  anxious: 'bg-purple-100',
  neutral: 'bg-gray-100',
  calm: 'bg-green-100',
};

export default function ModalScreen() {
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [detail, setDetail] = useState('');

  const colorScheme = useColorScheme();
  const router = useRouter();

  const handleCancel = () => {
    Alert.alert(
      'Konfirmasi',
      'Apa kau benar ingin membatalkan ini?',
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: 'Iya',
          onPress: () => {
            Alert.alert('Berceritalah nanti jika kau siap');
            router.back();
          },
        },
      ],
      { cancelable: true }
    );
  };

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
            ${bgColors[mood.title]} 
            ${isActive ? 'border-blue-500 shadow-lg' : 'border-gray-300'}
          `}
        >
          <Text className="text-5xl mb-2">{mood.icon}</Text>
          <ThemedText
            type="defaultSemiBold"
            className={isActive ? 'text-blue-700' : 'text-gray-700'}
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

          <ThemedText className="mt-4 text-gray-600">Tentang apa itu?</ThemedText>
          <View className="flex-row flex-wrap gap-2 mt-2 justify-center">
            {topics.map((topic) => (
              <TouchableOpacity
                key={topic}
                onPress={() => setSelectedTopic(topic)}
                className={`
                  px-4 py-2 rounded-full border 
                  ${selectedTopic === topic ? 'bg-[#8bc9a8] border-[#5da37c]' : 'border-gray-300'}
                `}
              >
                <Text
                  className={`${
                    colorScheme === 'light'
                      ? 'text-black'
                      : selectedTopic === topic
                      ? 'text-black'
                      : 'text-white'
                  }`}
                >
                  {topic}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            disabled={!selectedMood || !selectedTopic}
            onPress={() => setStep(2)}
            className={`mt-6 w-full py-3 rounded-xl ${
              !selectedMood || !selectedTopic ? 'bg-gray-300' : 'bg-[#5da37c]'
            }`}
          >
            <Text className="text-white text-center font-semibold">Next</Text>
          </TouchableOpacity>
        </>
      )}

      {/* STEP 2: Detail */}
      {step === 2 && (
        <View className="flex-1 w-full">
          <ThemedText type="heading" className="font-bold">
            Kau sedang {selectedMood}
          </ThemedText>
          <ThemedText className="text-gray-600 mb-4">
            Tentang {selectedTopic}
          </ThemedText>

          <ThemedText className="mb-2 font-medium">
            Mau ceritakan detailnya ke aku?
          </ThemedText>
          <TextInput
            multiline
            value={detail}
            onChangeText={setDetail}
            className="h-40 border border-gray-300 rounded-xl p-3 text-base"
            placeholder="Tulis ceritamu di sini..."
          />

          {/* Tombol bawah */}
          <View className="absolute bottom-6 left-0 right-0 flex-row px-4">
            <TouchableOpacity
              onPress={handleCancel}
              className="flex-1 py-3 rounded-xl bg-gray-300 mr-2 items-center"
            >
              <Text className="text-gray-800 font-medium">Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                console.log('Simpan:', { selectedMood, selectedTopic, detail });
                router.back();
              }}
              className="flex-1 py-3 rounded-xl bg-blue-500 ml-2 items-center"
            >
              <Text className="text-white font-semibold">Simpan</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
});
