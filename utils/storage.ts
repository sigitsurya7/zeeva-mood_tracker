import AsyncStorage from "@react-native-async-storage/async-storage";

export async function setOnboarded() {
  await AsyncStorage.setItem("isOnboarded", "true");
}

export async function checkOnboarded() {
  const value = await AsyncStorage.getItem("isOnboarded");
  return value === "true";
}
