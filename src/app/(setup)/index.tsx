import { useGameTheme } from "@/components/game/theme";
import { Palette } from "@/game/appearance";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Screen, T } from "@/components/game/ui";
import { Icon, Mask } from "@/components/game/icons";
import { categories, maxImpostors } from "@/game/engine";
import { useGame } from "@/game/store";

export default function HomeScreen() {
  const { C, s } = useGameTheme();
  const h = createHomeStyles(C);
  const { state, group } = useGame();
  const selected = categories.filter((c) =>
    state.selectedCategories.includes(c.id),
  );
  const count =
    state.settings.impostorCount === "random"
      ? "Random"
      : Math.min(
          state.settings.impostorCount,
          maxImpostors(group.players.length),
        );
  return (
    <Screen tab>
      <View style={h.identity}>
        <View style={h.heroStage}>
          <View
            style={{
              position: "absolute",
              left: 24,
              top: 29,
              transform: [{ rotate: "-18deg" }],
            }}
          >
            <Mask size={67} color={C.blue} />
          </View>
          <View
            style={{
              position: "absolute",
              right: 21,
              top: 24,
              transform: [{ rotate: "16deg" }],
            }}
          >
            <Mask size={67} color={C.green} />
          </View>
          <View style={{ transform: [{ rotate: "-6deg" }] }}>
            <Mask size={104} color={C.red} />
          </View>
        </View>
        <T accessibilityRole="header" style={h.wordmark}>
          IMPOSTER
        </T>
        <T style={{ color: C.muted, fontSize: 14 }}>
          Pass the phone. Find the fake.
        </T>
      </View>
      <View style={{ gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit players"
          onPress={() => router.navigate("/players")}
          style={h.roster}
        >
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <View style={s.row}>
              <T style={{ fontFamily: "DMBold", fontSize: 18 }}>
                {group.name || "Untitled group"}
              </T>
              <T style={{ color: C.muted, fontSize: 14 }}>
                {group.players.length}
              </T>
            </View>
            <Icon name="chevron" color={C.muted} size={17} />
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 15,
            }}
          >
            {group.players.slice(0, 8).map((p, i) => (
              <View
                key={p.id}
                style={{ width: 43, alignItems: "center", gap: 5 }}
              >
                <Avatar name={p.name} index={i} size={39} />
                <T
                  numberOfLines={1}
                  style={{ fontSize: 12, lineHeight: 18, color: C.muted }}
                >
                  {p.name || "Player"}
                </T>
              </View>
            ))}
            {group.players.length > 8 && (
              <T style={{ color: C.muted, alignSelf: "center", fontSize: 14 }}>
                +{group.players.length - 8}
              </T>
            )}
          </View>
        </Pressable>
        <View style={h.settings}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose word packs"
            onPress={() => router.navigate("/categories")}
            style={h.settingRow}
          >
            <View style={h.iconBadge}>
              <Icon name="cards" size={25} color={C.selectionInk} />
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: "DMMedium", fontSize: 16 }}>Word packs</T>
              <T numberOfLines={1} style={{ fontSize: 14, color: C.muted }}>
                {selected.length
                  ? selected
                      .slice(0, 2)
                      .map((c) => c.name)
                      .join(", ") +
                    (selected.length > 2 ? ` +${selected.length - 2}` : "")
                  : "None selected"}
              </T>
            </View>
            <T style={{ fontSize: 16, color: C.active }}>{selected.length}</T>
            <Icon name="chevron" size={17} color={C.muted} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Customize rules"
            onPress={() => router.navigate("/settings")}
            style={[h.settingRow, { borderTopWidth: 1, borderColor: C.line }]}
          >
            <View style={h.iconBadge}>
              <Icon name="settings" size={25} color={C.selectionInk} />
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: "DMMedium", fontSize: 16 }}>Game rules</T>
              <T style={{ fontSize: 14, color: C.muted }}>
                {state.settings.showCount
                  ? `${count} imposter${typeof count === "number" && count === 1 ? "" : "s"}`
                  : "Hidden imposter count"}{" "}
                · {state.settings.wordDifficulty} words · Hints{" "}
                {state.settings.showHint
                  ? state.settings.hintDifficulty
                  : "off"}
                {state.settings.nepaliMode ? " · नेपाली" : ""}
              </T>
            </View>
            <Icon name="chevron" size={17} color={C.muted} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}
const createHomeStyles = (C: Palette) =>
  StyleSheet.create({
    identity: {
      alignItems: "center",
      paddingTop: 14,
      paddingBottom: 18,
      gap: 5,
    },
    heroStage: { width: 240, height: 112, alignItems: "center" },
    iconBadge: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: C.selection,
      alignItems: "center",
      justifyContent: "center",
      borderBottomWidth: 2,
      borderBottomColor: C.selectionEdge,
    },
    wordmark: {
      fontFamily: "DMBold",
      fontSize: 46,
      lineHeight: 53,
      letterSpacing: -1.8,
      marginTop: 3,
    },
    roster: {
      padding: 16,
      borderRadius: 20,
      backgroundColor: C.paper,
      borderWidth: 1,
      borderColor: C.line,
      borderBottomWidth: 2,
      borderBottomColor: C.panelEdge,
    },
    settings: {
      paddingHorizontal: 16,
      backgroundColor: C.paper,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: C.line,
      borderBottomWidth: 2,
      borderBottomColor: C.panelEdge,
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      minHeight: 73,
      paddingVertical: 10,
    },
  });
