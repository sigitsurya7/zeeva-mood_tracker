import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import moodColor from '@/constants/moodColor';
import { useJournalStore } from '@/store/useJournalStore';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

type Journal = {
  id?: number;
  title: string;
  date: string;
  mood: string;
  topic: string;
  content: string;
};

export default function JournalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getJournalById } = useJournalStore();
  const [journal, setJournal] = useState<Journal | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      const data = await getJournalById(Number(id));
      if (mounted) setJournal(data);
    })();
    return () => { mounted = false };
  }, [id]);

  if (!journal) {
    return (
      <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText>Memuat...</ThemedText>
      </ThemedView>
    );
  }

  const bg = moodColor[journal.mood as keyof typeof moodColor] || '#3B8B7A';
  const title = `${journal.topic} - ${journal.mood}`;

  return (
    <ThemedView style={{ flex: 1 }}>
      <View style={{ paddingTop: 80, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: bg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <ThemedText type="title" className="text-white">{title}</ThemedText>
          <TouchableOpacity onPress={() => router.back()} className="px-3 py-2 rounded-xl bg-black/20">
            <Text className="text-white">Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        <ThemedText style={{ fontSize: 16, lineHeight: 22 }}>
          {journal.content.replace(/<[^>]+>/g, '')}
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

