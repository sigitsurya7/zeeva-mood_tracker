import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
} from 'react-native-reanimated';

import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';

import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';

const HEADER_HEIGHT = 100;

type Props = PropsWithChildren<{
  title: string
}>;

export default function ParallaxScrollView({
  children,
  title
}: Props) {
  const backgroundColor = useThemeColor({}, 'background');
  const colorScheme = useColorScheme() ?? 'light';
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollOffset(scrollRef);
  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollOffset.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [-HEADER_HEIGHT / 2, 0, HEADER_HEIGHT * 0.75]
          ),
        },
        {
          scale: interpolate(scrollOffset.value, [-HEADER_HEIGHT, 0, HEADER_HEIGHT], [2, 1, 1]),
        },
      ],
    };
  });

  return (
    <Animated.ScrollView
      ref={scrollRef}
      style={{ backgroundColor, flex: 1 }}
      scrollEventThrottle={16}>
      <Animated.View
        style={[
          styles.header,
          headerAnimatedStyle,
        ]}>
          <View className='flex-1 items-center justify-between flex-row pt-16 px-6'>
            <View>
              <Text className='text-4xl'>🐨</Text>
            </View>

            <View>
              <Text className='text-xl text-center text-[#1C3B30] dark:text-[#a8d8b9]'>KWALA<Text className='text-[#54B3A0] dark:text-[#54b3a0]'>SPACE</Text></Text>
              <Text className='dark:text-[#a8d8b9] text-center text-[#1C3B30]'>Di sini semua rasa diterima</Text>
            </View>

            <View className='gap-2 flex-row'>
              <Link href={'/settings'}>
                <Ionicons name='settings-outline' size={28} color={`${colorScheme == 'light' ? 'black' : 'white'}`} />
              </Link>
            </View>
          </View>
      </Animated.View>
      <ThemedView style={styles.content}>{children}</ThemedView>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: HEADER_HEIGHT,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: 32,
    gap: 16,
    overflow: 'hidden',
  },
});
