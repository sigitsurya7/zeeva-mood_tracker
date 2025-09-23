import React, { useRef, useState } from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { ThemedText } from "../themed-text";

export default function PinInput({ length = 6, onComplete }: { length?: number; onComplete?: (pin: string) => void }) {
  const [pin, setPin] = useState("");
  const inputRef = useRef<TextInput>(null);

  const handleChange = (text: string) => {
    if (/^\d*$/.test(text) && text.length <= length) {
      setPin(text);
      if (text.length === length && onComplete) {
        onComplete(text);
      }
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => inputRef.current?.focus()}
      style={styles.container}
    >
      {[...Array(length)].map((_, i) => (
        <View key={i} style={[styles.box, pin[i] && styles.filled]}>
          <ThemedText style={styles.text}>{pin[i] || ""}</ThemedText>
        </View>
      ))}

      {/* Hidden input */}
      <TextInput
        ref={inputRef}
        value={pin}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        style={styles.hiddenInput}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 20,
  },
  box: {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderColor: "#ccc",
    marginHorizontal: 5,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  filled: {
    borderColor: "#5da37c",
  },
  text: {
    fontSize: 20,
    fontWeight: "600",
  },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
  },
});
