
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import tanggal from '@/hooks/tanggal';
import { ScrollView, Text, View } from 'react-native';

const getGreeting = (): string => {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return 'Selamat Pagi';
  } else if (hour >= 12 && hour < 15) {
    return 'Selamat Siang';
  } else if (hour >= 15 && hour < 19) {
    return 'Selamat Sore';
  } else {
    return 'Selamat Malam';
  }
};

export default function HomeScreen() {
  const greeting = getGreeting();

  return (
    <ParallaxScrollView title='Home'>
      <ScrollView>
        <ThemedView>
          <View className='gap-3 flex-1'>
            <ThemedText type='title'>{greeting} Alisha</ThemedText>
            <ThemedText type='subtitle'>Jangan sampai hari buruk mu membuat mu merasa memiliki hidup yang buruk</ThemedText>
          </View>
        </ThemedView>
        
        <View className='flex-1 mt-safe-or-10 flex-row justify-between items-center'>
          <View className='w-max'>
            <ThemedText>{tanggal()}</ThemedText>
          </View>

          <View className='bg-gray-400 p-2 rounded-xl'>
            <Text className='text-white'>2 Kenangan</Text>
          </View>
        </View>
      </ScrollView>
    </ParallaxScrollView>
  );
}
