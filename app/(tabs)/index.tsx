import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import moodColor from '@/constants/moodColor';
import { getDateKey } from '@/hooks/dateKeys';
import tanggal from '@/hooks/tanggal';
import { useAppStore } from '@/store/useAppStore';
import { useJournalStore } from "@/store/useJournalStore";
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Modal, Text, TouchableOpacity, View } from 'react-native';

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Selamat Pagi';
  if (hour >= 12 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 19) return 'Selamat Sore';
  return 'Selamat Malam';
};

export default function HomeScreen() {
  const greeting = getGreeting();
  const { profile } = useAppStore();
  const { journals, loadJournals } = useJournalStore();
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadJournals();
    }, [])
  );

  // Grouping jurnal berdasarkan HARI (bukan full ISO)
  const grouped: Record<string, any[]> = useMemo(() => {
    return (journals || []).reduce(
      (acc: Record<string, any[]>, j) => {
        const key = getDateKey(j.date);
        if (!acc[key]) acc[key] = [];
        acc[key].push(j);
        return acc;
      },
      {} as Record<string, any[]>
    );
  }, [journals]);

  type Mood = 'bahagia' | 'sedih' | 'marah' | 'cemas' | 'netral' | 'tenang';
  const moodQuotes: Record<Mood, string> = {
    bahagia: 'Kamu tampak bahagia. Ayo rayakan momen kecil hari ini ✨',
    sedih: 'Sedih itu manusiawi. Tulis pelan-pelan, aku temani kamu 🌙',
    marah: 'Tarik napas dulu ya. Kita tulis biar lega ❤️‍🔥',
    cemas: 'Langkah kecil juga maju. Ceritakan apa yang kamu rasakan 🌿',
    netral: 'Hari yang tenang juga berarti. Apa yang ingin kamu bagi?',
    tenang: 'Ritme yang nyaman. Jaga alurnya, tulis hal baik hari ini ☀️',
  };

  const defaultQuote = 'Jangan sampai hari burukmu membuatmu merasa memiliki hidup yang buruk';
  const todayKey = getDateKey(new Date());
  const subtitleText = useMemo(() => {
    const items = grouped[todayKey] || [];
    if (items.length === 0) return defaultQuote;
    const count: Partial<Record<Mood, number>> = {};
    items.forEach((j: any) => {
      const m = j.mood as Mood;
      count[m] = (count[m] ?? 0) + 1;
    });
    let best: Mood | null = null;
    let max = 0;
    (Object.keys(count) as Mood[]).forEach((m) => {
      const c = count[m] ?? 0;
      if (c > max) { max = c; best = m; }
    });
    return best ? moodQuotes[best] : defaultQuote;
  }, [grouped, todayKey]);

  // urutkan tanggal terbaru dulu
  const allDateKeys = Object.keys(grouped);

  // Batasi 5 hari ke belakang, hari ini, 5 hari ke depan (total 11 hari)
  const windowKeys = useMemo(() => {
    const base = new Date();
    const keys: string[] = [];
    for (let i = -5; i <= 5; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      keys.push(getDateKey(d));
    }
    // Tampilkan hanya hari yang ada jurnalnya (mengikuti perilaku sekarang)
    const inWindow = allDateKeys.filter((k) => keys.includes(k));
    // urutkan terbaru dulu
    return inWindow.sort((a, b) => (a < b ? 1 : -1));
  }, [allDateKeys]);

  return (
    <ParallaxScrollView title="Home">
      {/* Header Greeting */}
      <View className="gap-3 flex-1">
        <ThemedText type="title">
          {greeting} {profile?.name || ""}
        </ThemedText>
        <ThemedText type="subtitle">
          {subtitleText}
        </ThemedText>
      </View>

      {/* List tanggal (FlatList) */}
      <FlatList
        data={windowKeys}
        keyExtractor={(k) => k}
        scrollEnabled={false}
        contentContainerStyle={{ paddingTop: 8 }}
        renderItem={({ item: dateKey }) => {
          const items = grouped[dateKey] || [];
          return (
            <View className="mt-6">
              {/* Header per tanggal */}
              <View className="flex-row justify-between items-center mb-3">
                <ThemedText>{tanggal(dateKey)}</ThemedText>
                <TouchableOpacity
                  onPress={() => setSelectedDate(dateKey)}
                  activeOpacity={0.7}
                  className="bg-green-700 px-3 py-1 rounded-xl"
                >
                  <Text className="text-white">{items.length} Kenangan</Text>
                </TouchableOpacity>
              </View>

              {/* Card list */}
              {items.slice(0, 2).map((j: any) => (
                <TouchableOpacity
                  key={j.id}
                  activeOpacity={0.8}
                  onPress={() => router.push({ pathname: '/journal/[id]', params: { id: String(j.id) } })}
                  className="rounded-2xl p-4 mb-4"
                  style={{ backgroundColor: moodColor[j.mood as keyof typeof moodColor] }}
                >
                  <Text className="text-lg font-bold mb-2 text-white">{j.title}</Text>

                  <Text className="text-white mb-3" numberOfLines={3}>
                    {j.content.replace(/<[^>]+>/g, '')}
                  </Text>

                  <View className="flex-row gap-2">
                    <View className="border border-white px-3 py-1 rounded-full">
                      <Text className="text-white uppercase text-xs">{j.mood}</Text>
                    </View>
                    <View className="border border-white px-3 py-1 rounded-full">
                      <Text className="text-white text-xs">{j.topic}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          );
        }}
      />

      {/* Modal: Daftar Kenangan per Tanggal */}
      <Modal
        visible={!!selectedDate}
        animationType="slide"
        onRequestClose={() => setSelectedDate(null)}
        transparent={false}
      >
        <ThemedView className="flex-1 px-5 pt-14">
          <View className="flex-row justify-between items-center mb-4">
            <ThemedText type="title">{selectedDate ? tanggal(selectedDate) : ''}</ThemedText>
            <TouchableOpacity
              onPress={() => setSelectedDate(null)}
              className="px-3 py-2 rounded-xl bg-gray-200"
            >
              <Text>Tutup</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={selectedDate ? grouped[selectedDate] || [] : []}
            keyExtractor={(j: any) => String(j.id)}
            renderItem={({ item: j }: { item: any }) => (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setSelectedDate(null);
                  router.push({ pathname: '/journal/[id]', params: { id: String(j.id) } });
                }}
                className="rounded-2xl p-4 mb-4"
                style={{ backgroundColor: moodColor[j.mood as keyof typeof moodColor] }}
              >
                <Text className="text-lg font-bold mb-2 text-white">{j.title}</Text>
                <Text className="text-white mb-3" numberOfLines={4}>
                  {j.content.replace(/<[^>]+>/g, '')}
                </Text>
                <View className="flex-row gap-2">
                  <View className="border border-white px-3 py-1 rounded-full">
                    <Text className="text-white uppercase text-xs">{j.mood}</Text>
                  </View>
                  <View className="border border-white px-3 py-1 rounded-full">
                    <Text className="text-white text-xs">{j.topic}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={selectedDate ? (
              <View className="items-center mt-10">
                <Text className="text-gray-500 dark:text-gray-300">Belum ada kenangan pada tanggal ini.</Text>
              </View>
            ) : null}
            showsVerticalScrollIndicator={false}
          />
        </ThemedView>
      </Modal>
    </ParallaxScrollView>
  );
}
