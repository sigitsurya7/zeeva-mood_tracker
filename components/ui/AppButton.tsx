import React from "react";
import { Text, TouchableOpacity } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

export const AppButton: React.FC<Props> = ({
  label,
  onPress,
  variant = "primary",
  disabled = false,
}) => {
  const baseStyle =
    "flex-1 py-3 rounded-xl items-center mx-2 shadow-sm";

  const variantStyle =
    variant === "primary"
      ? "bg-blue-500"
      : "bg-gray-300";

  const textStyle =
    variant === "primary"
      ? "text-white font-semibold"
      : "text-gray-800 font-medium";

  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      className={`${baseStyle} ${variantStyle} ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <Text className={textStyle}>{label}</Text>
    </TouchableOpacity>
  );
};
