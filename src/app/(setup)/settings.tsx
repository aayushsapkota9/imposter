import { useGameTheme } from "@/components/game/theme";
import { Pressable, View } from "react-native";
import { Screen, T } from "@/components/game/ui";
import { Icon } from "@/components/game/icons";
import { maxImpostors, Settings } from "@/game/engine";
import { useGame } from "@/game/store";

type ToggleKey =
  | "showCategory"
  | "showHint"
  | "oneWordHint"
  | "knowEachOther"
  | "neverFirst"
  | "showCount"
  | "nepaliMode"
  | "showDescription"
  | "votingEnabled";

function Choice({
  label,
  accessibilityLabel,
  selected,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { C } = useGameTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 46,
        borderRadius: 12,
        borderWidth: 1,
        borderBottomWidth: pressed ? 1 : 2,
        borderBottomColor: selected ? C.selectionEdge : C.panelEdge,
        borderColor: selected ? C.selectionEdge : C.line,
        backgroundColor: selected ? C.selection : C.paper,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        opacity: pressed ? 0.75 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <T
        style={{
          color: selected ? C.selectionInk : C.ink,
          fontFamily: "DMBold",
          fontSize: 14,
        }}
      >
        {label}
      </T>
    </Pressable>
  );
}

function Toggle({
  label,
  value,
  onChange,
  icon,
  detail,
}: {
  label: string;
  value: boolean;
  onChange: () => void;
  icon: string;
  detail?: string;
}) {
  const { C, s } = useGameTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value}
      onPress={onChange}
      style={({ pressed }) => [
        s.row,
        {
          minHeight: 60,
          paddingVertical: 10,
          gap: 12,
          opacity: pressed ? 0.7 : 1,
          borderBottomWidth: 1,
          borderColor: C.line,
        },
      ]}
    >
      <Icon name={icon} size={20} color={C.muted} />
      <View style={{ flex: 1 }}>
        <T style={{ fontFamily: "DMMedium", fontSize: 15 }}>{label}</T>
        {detail && (
          <T style={{ color: C.muted, fontSize: 13, lineHeight: 20 }}>
            {detail}
          </T>
        )}
      </View>
      <View
        style={{
          width: 43,
          height: 25,
          borderRadius: 13,
          justifyContent: "center",
          backgroundColor: value ? C.selection : C.controlOff,
        }}
      >
        <View
          style={{
            width: 19,
            height: 19,
            borderRadius: 10,
            backgroundColor: value ? C.selectionInk : C.switchThumb,
            marginLeft: value ? 21 : 3,
          }}
        />
      </View>
    </Pressable>
  );
}
function Stepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const { C, s } = useGameTheme();
  return (
    <View
      style={[s.row, { justifyContent: "space-between", paddingVertical: 12 }]}
    >
      <T style={{ fontSize: 15, flex: 1 }}>{label}</T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label.toLowerCase()}`}
        disabled={value <= 1}
        onPress={() => onChange(value - 1)}
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: C.paper,
          borderWidth: 1,
          borderColor: C.line,
        }}
      >
        <T style={{ fontSize: 26, color: value <= 1 ? C.disabledInk : C.ink }}>
          −
        </T>
      </Pressable>
      <T
        accessibilityLabel={`${label}: ${value}`}
        style={{
          fontFamily: "DMBold",
          fontSize: 21,
          width: 28,
          textAlign: "center",
        }}
      >
        {value}
      </T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label.toLowerCase()}`}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: C.paper,
          borderWidth: 1,
          borderColor: C.line,
        }}
      >
        <Icon
          name="plus"
          size={18}
          color={value >= max ? C.disabledInk : C.ink}
        />
      </Pressable>
    </View>
  );
}
export default function SettingsScreen() {
  const { C, s } = useGameTheme();
  const { state, setState, group } = useGame();
  const settings = state.settings;
  const max = maxImpostors(group.players.length);
  const random = settings.impostorCount === "random";
  const chosen = random
    ? Math.min(settings.randomMax, max)
    : Math.min(settings.impostorCount as number, max);
  const update = (patch: Partial<Settings>) =>
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  const toggle = (key: ToggleKey) => update({ [key]: !settings[key] });
  return (
    <Screen tab board>
      <T accessibilityRole="header" style={[s.pageTitle, { marginBottom: 15 }]}>
        Game rules
      </T>
      <T style={{ fontFamily: "DMMedium", fontSize: 16, marginBottom: 9 }}>
        Appearance
      </T>
      <View style={[s.row, { gap: 7, marginBottom: 22 }]}>
        {(["light", "dark", "system"] as const).map((appearance) => (
          <Choice
            key={appearance}
            label={appearance[0].toUpperCase() + appearance.slice(1)}
            accessibilityLabel={`${appearance} theme`}
            selected={settings.appearance === appearance}
            onPress={() => update({ appearance })}
          />
        ))}
      </View>
      <T style={{ fontFamily: "DMMedium", fontSize: 16, marginBottom: 9 }}>
        Word difficulty
      </T>
      <View style={[s.row, { gap: 7 }]}>
        {(["easy", "medium", "hard"] as const).map((level) => (
          <Choice
            key={level}
            label={level[0].toUpperCase() + level.slice(1)}
            accessibilityLabel={`${level} words`}
            selected={settings.wordDifficulty === level}
            onPress={() => update({ wordDifficulty: level })}
          />
        ))}
      </View>
      <T
        style={{
          color: C.muted,
          fontSize: 13,
          lineHeight: 20,
          marginTop: 8,
          marginBottom: 22,
        }}
      >
        {settings.wordDifficulty === "easy"
          ? "Everyday words · B1–B2"
          : settings.wordDifficulty === "medium"
            ? "A bigger challenge · C1"
            : "For word lovers · C2"}
      </T>
      <View
        style={[s.row, { justifyContent: "space-between", marginBottom: 10 }]}
      >
        <T style={{ fontFamily: "DMMedium", fontSize: 16 }}>
          Number of imposters
        </T>
        <T style={{ color: C.muted, fontSize: 13 }}>1–{max}</T>
      </View>
      <View style={[s.row, { gap: 8 }]}>
        {[
          { label: "Choose", value: false },
          { label: "Random", value: true },
        ].map((option) => (
          <Choice
            key={option.label}
            label={option.label}
            accessibilityLabel={`${option.label} imposter count`}
            selected={random === option.value}
            onPress={() =>
              update({ impostorCount: option.value ? "random" : 1 })
            }
          />
        ))}
      </View>
      <Stepper
        label={random ? "Maximum imposters" : "Imposters"}
        value={chosen}
        max={max}
        onChange={(value) =>
          update(random ? { randomMax: value } : { impostorCount: value })
        }
      />
      {random && (
        <T style={{ color: C.muted, fontSize: 13, marginBottom: 8 }}>
          Picks between 1 and {chosen} each round.
        </T>
      )}
      {chosen >= group.players.length / 2 && (
        <T
          style={{
            color: C.muted,
            fontSize: 13,
            lineHeight: 20,
            marginBottom: 10,
          }}
        >
          With half or more imposters, play until one team is out.
        </T>
      )}
      <View style={{ marginTop: 4 }}>
        <Toggle
          label="Voting mode"
          icon="users"
          value={settings.votingEnabled}
          onChange={() => toggle("votingEnabled")}
          detail={
            settings.votingEnabled
              ? "Vote players out."
              : "Show who starts, then reveal the word and imposters."
          }
        />
        <Toggle
          label="Show hints to imposters"
          detail="Each imposter gets a different clue word."
          icon="bulb"
          value={settings.showHint}
          onChange={() => toggle("showHint")}
        />
        {settings.showHint && (
          <View style={{ paddingLeft: 8, marginBottom: 10 }}>
            <Toggle
              label="One-word hint"
              icon="book"
              value={settings.oneWordHint}
              onChange={() => toggle("oneWordHint")}
            />
            <T
              style={{
                fontFamily: "DMMedium",
                fontSize: 15,
                marginTop: 14,
                marginBottom: 9,
              }}
            >
              Hint difficulty
            </T>
            <View style={[s.row, { gap: 6 }]}>
              {(["easy", "medium", "hard"] as const).map((level) => (
                <Choice
                  key={level}
                  label={level[0].toUpperCase() + level.slice(1)}
                  accessibilityLabel={`${level} hints`}
                  selected={settings.hintDifficulty === level}
                  onPress={() => update({ hintDifficulty: level })}
                />
              ))}
            </View>
            <T
              style={{
                color: C.muted,
                fontSize: 13,
                marginTop: 8,
                lineHeight: 20,
              }}
            >
              {settings.hintDifficulty === "easy"
                ? "A clear clue close to the word."
                : settings.hintDifficulty === "medium"
                  ? "A related clue with less detail."
                  : "Less obvious, but still related to the word."}
            </T>
          </View>
        )}
        <Toggle
          label="Show description"
          detail="An extra clue to help the imposter guess."
          icon="book"
          value={settings.showDescription}
          onChange={() => toggle("showDescription")}
        />
        <Toggle
          label="Nepali mode"
          detail="Words and hints in Nepali."
          icon="mountain"
          value={settings.nepaliMode}
          onChange={() => toggle("nepaliMode")}
        />
        <Toggle
          label="Show category"
          icon="cards"
          value={settings.showCategory}
          onChange={() => toggle("showCategory")}
        />
        <Toggle
          label="Imposters know each other"
          icon="users"
          value={settings.knowEachOther}
          onChange={() => toggle("knowEachOther")}
        />
        <Toggle
          label="Imposter never starts"
          icon="shield"
          value={settings.neverFirst}
          onChange={() => toggle("neverFirst")}
        />
        <Toggle
          label="Show imposter count"
          icon="eye"
          value={settings.showCount}
          onChange={() => toggle("showCount")}
        />
      </View>
    </Screen>
  );
}
