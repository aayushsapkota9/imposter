import { useGameTheme } from "@/components/game/theme";
import { View } from "react-native";
import { router } from "expo-router";
import { Button, Heading, Screen, T } from "@/components/game/ui";
export default function HowToPlay() {
  const { C, s } = useGameTheme();
  return (
    <Screen
      game
      footer={<Button title="Got it" onPress={() => router.navigate("/")} />}
    >
      <Heading title="How to play" subtitle="3–20 players · One phone" />
      {[
        [
          "Pass",
          "Follow the saved player order. Look only when your name appears.",
        ],
        [
          "Reveal",
          "Swipe up to see your card. It stays open until you tap Pass. Imposters do not get the word.",
        ],
        [
          "Clue",
          "Starting with the announced player, give one subtle clue each. Don’t say the word.",
        ],
        [
          "Vote",
          "With Voting mode on, agree on a suspect and vote. With it off, give clues, then tap Reveal imposters to see the word and imposters.",
        ],
        [
          "Win",
          "Catch all imposters to win. Usually, imposters win when they match the number of innocent players. If the round starts with half or more imposters, play until one team is out.",
        ],
      ].map(([title, body], index) => (
        <View
          key={title}
          style={[
            s.row,
            {
              alignItems: "flex-start",
              gap: 15,
              paddingVertical: 15,
              borderBottomWidth: 1,
              borderColor: C.line,
            },
          ]}
        >
          <T
            style={{
              color: C.active,
              fontFamily: "DMBold",
              fontSize: 17,
              width: 20,
            }}
          >
            {index + 1}
          </T>
          <View style={{ flex: 1, gap: 5 }}>
            <T style={{ fontFamily: "DMBold", fontSize: 18 }}>{title}</T>
            <T style={{ color: C.muted, fontSize: 15, lineHeight: 24 }}>
              {body}
            </T>
          </View>
        </View>
      ))}
    </Screen>
  );
}
