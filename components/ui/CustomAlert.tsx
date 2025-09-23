import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";
import { ThemedText } from "../themed-text";

export function CustomAlert({
  visible,
  title,
  onClose,
  onConfirm,
  confirmText = "Iya",
  cancelText = "Tidak",
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}) {
  return (
    <Modal isVisible={visible} onBackdropPress={onClose} backdropOpacity={0.4}>
      <View className="bg-white dark:bg-[#1c1c1c] rounded-2xl p-6 items-center">
        <ThemedText className="text-lg font-semibold mb-4 text-center">{title}</ThemedText>

        <View className="flex-row mt-2 w-full">
          {onConfirm ? (
            <>
              <TouchableOpacity
                className="flex-1 py-5 mr-2 rounded-xl bg-gray-200 items-center"
                onPress={onClose}
              >
                <Text className="font-medium text-gray-800">{cancelText}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 py-5 ml-2 rounded-xl bg-[#5da37c] items-center"
                onPress={onConfirm}
              >
                <Text className="font-semibold text-white">{confirmText}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              className="flex-1 py-5 rounded-xl bg-[#5da37c] items-center"
              onPress={onClose}
            >
              <Text className="font-semibold text-white">Oke</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}
