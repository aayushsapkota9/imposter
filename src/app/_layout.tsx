import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GameProvider } from "@/game/store";
import { GameThemeProvider, useGameTheme } from "@/components/game/theme";
import { palettes } from "@/game/appearance";
import { ActivityIndicator, useColorScheme, View } from "react-native";

function Navigation() {
  const { C, dark } = useGameTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          title: "Imposter",
          headerShown: false,
          contentStyle: { backgroundColor: C.bg },
          animation: "fade",
          animationDuration: 140,
        }}
      />
    </GestureHandlerRootView>
  );
}
export default function RootLayout() {
  const system = useColorScheme();
  const C = palettes[system === "dark" ? "dark" : "light"];
  const [loaded, error] = useFonts({
    DM: DMSans_400Regular,
    DMMedium: DMSans_500Medium,
    DMBold: DMSans_700Bold,
  });
  if (!loaded && !error)
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: C.bg,
        }}
      >
        <ActivityIndicator color={C.red} />
      </View>
    );
  return (
    <SafeAreaProvider>
      <GameProvider>
        <GameThemeProvider>
          <Navigation />
        </GameThemeProvider>
      </GameProvider>
    </SafeAreaProvider>
  );
}
