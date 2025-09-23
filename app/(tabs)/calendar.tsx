import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { getDateKey } from "@/hooks/dateKeys";
import { useJournalStore } from "@/store/useJournalStore";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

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

  return (
    <ParallaxScrollView title="Calendar">
      <View className="mt-2">
        <View className="flex-row items-center justify-between mb-2">
          <TouchableOpacity
            onPress={() => setMonthOffset((v) => v - 1)}
            className="px-3 py-2 rounded-lg bg-gray-200"
            activeOpacity={0.7}
          >
            <Text>{'‹'}</Text>
          </TouchableOpacity>
          <ThemedText type="title" className="capitalize">
            {monthName} {year}
          </ThemedText>
          <TouchableOpacity
            onPress={() => setMonthOffset((v) => v + 1)}
            className="px-3 py-2 rounded-lg bg-gray-200"
            activeOpacity={0.7}
          >
            <Text>{'›'}</Text>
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
                  <View
                    key={di}
                    className={`flex-1 items-center justify-center h-12 rounded-xl ${
                      isToday ? 'border border-[#5da37c]' : ''
                    }`}
                  >
                    {emoji ? (
                      <Text style={{ fontSize: 20 }}>{emoji}</Text>
                    ) : (
                      <Text className="dark:text-white">{day}</Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </ParallaxScrollView>
  );
}
