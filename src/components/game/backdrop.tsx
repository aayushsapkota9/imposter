import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { useGameTheme } from "./theme";

const scenes = {
  day: require("@/assets/scenes/outpost-day.png"),
  night: require("@/assets/scenes/outpost-night.png"),
};

export function GameBackdrop() {
  const { C, dark } = useGameTheme();
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={StyleSheet.absoluteFill}
    >
      <Image
        source={dark ? scenes.night : scenes.day}
        style={[StyleSheet.absoluteFill, { opacity: dark ? 0.18 : 0.1 }]}
        contentFit="cover"
        contentPosition="bottom"
        transition={180}
        priority="high"
        accessible={false}
      />
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: C.sceneShade }]}
      />
    </View>
  );
}
