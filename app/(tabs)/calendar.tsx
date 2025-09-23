import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import moodColor from "@/constants/moodColor";
import { getDateKey } from "@/hooks/dateKeys";
import tanggal from "@/hooks/tanggal";
import { useJournalStore } from "@/store/useJournalStore";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Modal, Text, TouchableOpacity, View } from "react-native";

// Mulai dari Senin agar penempatan hari akurat untuk ID
const dayNames = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] as const;
type Mood = 'bahagia' | 'sedih' | 'marah' | 'cemas' | 'netral' | 'tenang';
const moodEmoji: Record<Mood, string> = {
  bahagia: "😊",
  sedih: "😢",
  marah: "😠",
  cemas: "😰",
  netral: "😐",
  tenang: "😌",
};
const isMood = (m: string): m is Mood => (m as Mood) in moodEmoji;

export default function CalendarTab() {
  const { journals, loadJournals } = useJournalStore();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadJournals();
    }, [])
  );

  // Current month/year and navigation state
  const today = new Date();
  const [monthOffset, setMonthOffset] = useState(0); // 0 = this month
  const displayDate = useMemo(
    () => new Date(today.getFullYear(), today.getMonth() + monthOffset, 1),
    [today, monthOffset]
  );
  const year = displayDate.getFullYear();
  const month = displayDate.getMonth(); // 0-11

  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Ubah ke indeks Senin-awal: 0 = Sen, 6 = Min
  const startWeekdayMon = (firstDayOfMonth.getDay() + 6) % 7;

  // Map dateKey -> mood (pick the first journal of that day)
  const moodByDate = useMemo(() => {
    const map: Record<string, Mood> = {};
    (journals || []).forEach((j) => {
      const key = getDateKey(j.date);
      if (!map[key] && typeof j.mood === 'string' && isMood(j.mood)) {
        map[key] = j.mood;
      }
    });
    return map;
  }, [journals]);

  // Build calendar cells including leading blanks (Senin-awal)
  const cells: (number | null)[] = [
    ...Array.from<number | null>({ length: startWeekdayMon }, () => null),
    ...Array.from<number | null>({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Lengkapi trailing blanks agar setiap minggu 7 kolom
  while (cells.length % 7 !== 0) cells.push(null);

  // Chunk into weeks of 7
  const weeks: Array<Array<number | null>> = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const monthName = displayDate.toLocaleString('id-ID', { month: 'long' });

  // Ambil jurnal pada bulan yang sedang ditampilkan
  const monthJournals = useMemo(() => {
    return (journals || []).filter((j) => {
      const d = new Date(j.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }, [journals, year, month]);

  // Hitung mood terbanyak pada bulan ini
  const topMoodInMonth: Mood | null = useMemo(() => {
    const counts: Partial<Record<Mood, number>> = {};
    monthJournals.forEach((j: any) => {
      if (typeof j.mood === 'string' && isMood(j.mood)) {
        const m = j.mood as Mood;
        counts[m] = (counts[m] ?? 0) + 1;
      }
    });
    let best: Mood | null = null;
    let max = 0;
    (Object.keys(counts) as Mood[]).forEach((m) => {
      const c = counts[m] ?? 0;
      if (c > max) { max = c; best = m; }
    });
    return best;
  }, [monthJournals]);

  // Quote yang nyaman, aman, dan playful berdasarkan mood terbanyak
  const moodQuotes: Record<Mood, string> = {
    bahagia: 'Kamu sering merasa bahagia bulan ini. Rayakan momen kecil ✨',
    sedih: 'Ada sedih yang terasa. Pelan-pelan ya, kamu nggak sendiri 🌙',
    marah: 'Emosi itu valid. Tarik napas dulu, tulis biar lega ❤️‍🔥',
    cemas: 'Langkah kecil juga maju. Ceritakan apa yang kamu rasakan 🌿',
    netral: 'Hari yang tenang juga berarti. Apa yang ingin kamu bagi?',
    tenang: 'Ritme yang nyaman. Jaga alurnya, tulis hal baik ☀️',
  };
  const defaultQuote = 'Jangan sampai hari burukmu membuatmu merasa memiliki hidup yang buruk';
  const quoteText = topMoodInMonth ? moodQuotes[topMoodInMonth] : defaultQuote;

  return (
    <ParallaxScrollView title="Calendar">
      <View className="mt-2">
        <View className="flex-row items-center justify-between mb-2">
          <TouchableOpacity
            onPress={() => setMonthOffset((v) => v - 1)}
            className="px-3 py-2 rounded-xl bg-green-50 dark:bg-slate-800 border border-green-100 dark:border-slate-700"
            activeOpacity={0.7}
          >
            <ThemedText>{'‹'}</ThemedText>
          </TouchableOpacity>
          <ThemedText type="title" className="capitalize">
            {monthName} {year}
          </ThemedText>
          <TouchableOpacity
            onPress={() => setMonthOffset((v) => v + 1)}
            className="px-3 py-2 rounded-xl bg-green-50 dark:bg-slate-800 border border-green-100 dark:border-slate-700"
            activeOpacity={0.7}
          >
            <ThemedText>{'›'}</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Day headers */}
        <View className="flex-row justify-between mb-2">
          {dayNames.map((d) => (
            <View key={d} className="flex-1 items-center">
              <Text className="dark:text-white text-gray-500">{d}</Text>
            </View>
          ))}
        </View>

        {/* Weeks */}
        <View>
          {weeks.map((week, wi) => (
            <View key={wi} className="flex-row mb-2">
              {week.map((day, di) => {
                if (day === null) {
                  return <View key={di} className="flex-1 items-center justify-center h-12" />;
                }

                const key = getDateKey(new Date(year, month, day));
                const mood = moodByDate[key];
                const emoji = mood ? moodEmoji[mood] : null;
                const isToday = monthOffset === 0 && day === today.getDate();

                return (
                  <TouchableOpacity
                    key={di}
                    activeOpacity={0.8}
                    onPress={() => setSelectedDate(key)}
                    className={`flex-1 items-center justify-center h-12 rounded-2xl border ${
                      isToday ? 'border-[#5da37c] bg-green-50 dark:bg-slate-800' : 'border-transparent'
                    }`}
                  >
                    {emoji ? (
                      <Text style={{ fontSize: 20 }}>{emoji}</Text>
                    ) : (
                      <Text className="dark:text-white">{day}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* Quote berdasarkan mood terbanyak di bulan ini */}
        <View className="mt-4 p-4 rounded-2xl bg-green-50 dark:bg-slate-800 border border-green-100 dark:border-slate-700 shadow-sm flex-row items-start gap-3">
          {topMoodInMonth ? (
            <Text style={{ fontSize: 26 }}>
              {moodEmoji[topMoodInMonth]}
            </Text>
          ) : (
            <Text style={{ fontSize: 26 }}>🌈</Text>
          )}
          <View className="flex-1">
            <ThemedText type="subtitle">{quoteText}</ThemedText>
            {topMoodInMonth && (
              <Text className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                Mood terbanyak bulan ini: {topMoodInMonth}
              </Text>
            )}
          </View>
        </View>

        {/* Kenangan Bulan Ini (card seperti di dashboard) */}
        {monthJournals.length > 0 && (
          <View className="mt-5">
            <ThemedText type="defaultSemiBold">Kenangan bulan ini</ThemedText>
            <View className="mt-3">
              {monthJournals
                .slice()
                .sort((a: any, b: any) => (a.date < b.date ? 1 : -1))
                .slice(0, 3)
                .map((j: any) => (
                  <TouchableOpacity
                    key={j.id}
                    activeOpacity={0.85}
                    onPress={() => router.push({ pathname: '/journal/[id]', params: { id: String(j.id) } })}
                    className="rounded-2xl p-4 mb-4 shadow-sm"
                    style={{ backgroundColor: moodColor[j.mood as keyof typeof moodColor] }}
                  >
                    <Text className="text-lg font-bold mb-2 text-white">{j.title}</Text>
                    <Text className="text-white mb-3" numberOfLines={3}>
                      {String(j.content || '').replace(/<[^>]+>/g, '')}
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
          </View>
        )}
      </View>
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
            data={selectedDate ? (journals || []).filter((j: any) => getDateKey(j.date) === selectedDate) : []}
            keyExtractor={(j: any) => String(j.id)}
            renderItem={({ item: j }: { item: any }) => (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  setSelectedDate(null);
                  router.push({ pathname: '/journal/[id]', params: { id: String(j.id) } });
                }}
                className="rounded-2xl p-4 mb-4 shadow-sm"
                style={{ backgroundColor: moodColor[j.mood as keyof typeof moodColor] }}
              >
                <Text className="text-lg font-bold mb-2 text-white">{j.title}</Text>
                <Text className="text-white mb-3" numberOfLines={4}>
                  {String(j.content || '').replace(/<[^>]+>/g, '')}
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
