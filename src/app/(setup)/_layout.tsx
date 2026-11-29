import { Tabs } from "expo-router";
import { ActivityIndicator, Easing, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GameBackdrop } from "@/components/game/backdrop";
import { useGameTheme } from "@/components/game/theme";
import { GameDock, SetupHeader } from "@/components/game/ui";
import { useGame } from "@/game/store";

export default function SetupLayout() {
  const { C, s } = useGameTheme();
  const { ready } = useGame();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <GameBackdrop />
      <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
        <View style={s.shell}>
          {ready ? (
            <>
              <Tabs
                tabBar={(props) => (
                  <SetupHeader
                    activeRoute={props.state.routes[props.state.index]?.name}
                    onSelectTab={(name) => {
                      const route = props.state.routes.find(
                        (r) => r.name === name,
                      );
                      if (route) props.navigateToTab(route.key);
                    }}
                  />
                )}
                screenOptions={{
                  tabBarPosition: "top",
                  headerShown: false,
                  lazy: false,
                  animation: "shift",
                  sceneStyle: { backgroundColor: "transparent" },
                  transitionSpec: {
                    animation: "timing",
                    config: {
                      duration: 100,
                      easing: Easing.out(Easing.cubic),
                    },
                  },
                  sceneStyleInterpolator: ({ current }) => ({
                    sceneStyle: {
                      opacity: current.progress.interpolate({
                        inputRange: [-1, 0, 1],
                        outputRange: [0, 1, 0],
                      }),
                      transform: [
                        {
                          translateX: current.progress.interpolate({
                            inputRange: [-1, 0, 1],
                            outputRange: [-12, 0, 12],
                          }),
                        },
                      ],
                    },
                  }),
                }}
              >
                <Tabs.Screen name="index" />
                <Tabs.Screen name="players" />
                <Tabs.Screen name="categories" />
                <Tabs.Screen name="settings" />
              </Tabs>
              <SafeAreaView edges={["bottom"]} style={s.footer}>
                <GameDock />
              </SafeAreaView>
            </>
          ) : (
            <>
              <SetupHeader activeRoute="index" />
              <View
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ActivityIndicator color={C.dangerText} />
              </View>
            </>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}
