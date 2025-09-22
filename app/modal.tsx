import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const mood = [
  {
    title: "happy",
    icon: "😊",
    description: "Koala senyum lebar, pegang heart-shaped leaf",
    color: "border-[#FFD700]"
  },
  {
    title: "sad",
    icon: "😢",
    description: "Koala murung, daun layu, ada tetes air mata",
    color: "border-[#1E90FF]"
  },
  {
    title: "angry",
    icon: "😠",
    description: "Koala marah, tangan di pinggang, kaki tap-tap",
    color: "border-[#FF4500]"
  },
  {
    title: "anxious",
    icon: "😰",
    description: "Koala nervous, keringat, pegang leaf erat-erat",
    color: "border-[#9370DB]"
  },
  {
    title: "neutral",
    icon: "😐",
    description: "Koala santai, lagi makan leaf biasa",
    color: "border-[#808080]"
  },
  {
    title: "calm",
    icon: "😌",
    description: "Koala tenang, mata tertutup, senyum lembut",
    color: "border-[#32CD32]"
  }
]


export default function ModalScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="heading" className='text-center font-semibold'>Apa yang kamu rasakan ?</ThemedText>

      <ThemedView className='flex-1 flex-row gap-4 px-4 flex-wrap justify-center mt-10'>
        {
          mood.map((value, index) => (
            <TouchableOpacity key={index}>
              <View className={`${value.color} h-14 rounded-xl border-2 p-2`}>
                <Text className='text-4xl'>{value.icon}</Text>
              </View>
            </TouchableOpacity>
          ))
        }
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    // justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
