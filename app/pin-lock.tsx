import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CustomAlert } from '@/components/ui/CustomAlert';
import { useAppStore } from '@/store/useAppStore';
import { clearAllTables } from '@/utils/db';
import { clearLock, computeLockSeconds, getAttemptsToday, getLockUntil, incrementAttempts, isUnlocked, setLockUntil, setUnlocked } from '@/utils/pinLock';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View } from 'react-native';

export default function PinLockScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);

  const [pin, setPin] = useState('');
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState<number>(Date.now());
  const [attempts, setAttempts] = useState<number>(0);
  const length = 6;
  const inputRef = useRef<TextInput>(null);
  const [showResetAlert, setShowResetAlert] = useState(false);
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const remainingMs = lockedUntil ? Math.max(0, lockedUntil - now) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const locked = remainingMs > 0;

  useEffect(() => {
    // hydrate lock state
    (async () => {
      setAttempts(await getAttemptsToday());
      const until = await getLockUntil();
      setLockedUntil(until);
      const unlocked = await isUnlocked();
      if (unlocked) {
        // already unlocked this session
        router.replace('/(tabs)');
      }
    })();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!locked) {
      // focus when not locked
      const t = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(t);
    }
  }, [locked]);

  const handleChange = (text: string) => {
    if (/^\d*$/.test(text) && text.length <= length) {
      setPin(text);
    }
  };

  const verify = async () => {
    if (!profile?.pin) return; // safety
    if (locked) return;
    if (pin.length !== length) return;

    if (pin === profile.pin) {
      await setUnlocked(true);
      await clearLock();
      setPin('');
      router.replace('/(tabs)');
      return;
    }

    const nextAttempts = await incrementAttempts();
    setAttempts(nextAttempts);
    setPin('');
    setError(true);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(() => setError(false), 400);
    });

    const seconds = computeLockSeconds(nextAttempts);
    if (seconds) {
      const until = Date.now() + seconds * 1000;
      await setLockUntil(until);
      setLockedUntil(until);
    }
  };

  const attemptsToNextLock = useMemo(() => {
    const mod = attempts % 3;
    return mod === 0 ? 3 : 3 - mod;
  }, [attempts]);

  // Auto verify when PIN length reached and not locked
  useEffect(() => {
    if (!locked && pin.length === length) {
      verify();
    }
  }, [pin, locked]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 8 }}>Masukkan PIN</ThemedText>
      {locked ? (
        <ThemedText style={{ textAlign: 'center', marginBottom: 8 }}>
          Terkunci selama {remainingSec}s
        </ThemedText>
      ) : (
        <ThemedText style={{ textAlign: 'center', marginBottom: 8 }}>
          Kesempatan ke kunci: {attemptsToNextLock} percobaan
        </ThemedText>
      )}

      <Animated.View
        style={[
          styles.pinRow,
          {
            transform: [
              {
                translateX: shakeAnim.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => !locked && inputRef.current?.focus()}
          style={{ flexDirection: 'row' }}
        >
          {[...Array(length)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.box,
                pin[i] && styles.filled,
                error && { borderColor: '#ef4444' },
              ]}
            >
              <Text style={[styles.text, { color: colorScheme === 'light' ? 'black' : 'white' }]}>
                {pin[i] ? '*' : ''}
              </Text>
            </View>
          ))}
          <TextInput
            ref={inputRef}
            value={pin}
            onChangeText={handleChange}
            editable={!locked}
            keyboardType="number-pad"
            maxLength={length}
            style={styles.hiddenInput}
          />
        </TouchableOpacity>
      </Animated.View>

      <TouchableOpacity onPress={() => setShowResetAlert(true)} style={{ marginTop: 16 }}>
        <Text style={{ color: '#ef4444', textDecorationLine: 'underline', textAlign: 'center' }}>Lupa PIN?</Text>
      </TouchableOpacity>

      <CustomAlert
        visible={showResetAlert}
        title="Reset PIN akan menghapus semua data. Lanjutkan?"
        onClose={() => setShowResetAlert(false)}
        onConfirm={async () => {
          setShowResetAlert(false);
          await clearAllTables();
          await setUnlocked(false);
          router.replace('/onboarding/welcome');
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' },
  pinRow: { flexDirection: 'row', justifyContent: 'center', marginVertical: 20 },
  box: {
    width: 50,
    height: 50,
    borderWidth: 2,
    borderColor: '#ccc',
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  filled: { borderColor: '#5da37c' },
  text: { fontSize: 20, fontWeight: '600' },
  hiddenInput: { position: 'absolute', opacity: 0 },
  btn: { paddingVertical: 16, borderRadius: 12, alignItems: 'center', width: '100%' },
  btnText: { color: 'white', fontWeight: '600', fontSize: 16 },
});
