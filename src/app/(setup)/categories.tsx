import { useGameTheme } from "@/components/game/theme";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Screen, T } from "@/components/game/ui";
import { Icon } from "@/components/game/icons";
import { categories } from "@/game/engine";
import { useGame } from "@/game/store";

export default function CategoriesScreen() {
  const { C, s } = useGameTheme();
  const { state, setState } = useGame();
  const [search, setSearch] = useState("");
  const [gridWidth, setGridWidth] = useState(0);
  const columns = gridWidth > 580 ? 4 : gridWidth > 430 ? 3 : 2;
  const list = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );
  const selectedCount = state.selectedCategories.length;
  const toggle = (id: string) =>
    setState((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(id)
        ? prev.selectedCategories.filter((c) => c !== id)
        : [...prev.selectedCategories, id],
    }));
  return (
    <Screen tab board>
      <View
        style={[s.row, { justifyContent: "space-between", marginBottom: 12 }]}
      >
        <T style={s.pageTitle}>Word packs</T>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setState((prev) => ({
              ...prev,
              selectedCategories:
                selectedCount === categories.length
                  ? []
                  : categories.map((c) => c.id),
            }))
          }
          hitSlop={8}
        >
          <T style={{ color: C.active, fontSize: 14 }}>
            {selectedCount === categories.length ? "Clear all" : "Select all"}
          </T>
        </Pressable>
      </View>
      <View style={[s.input, s.row, { marginBottom: 14 }]}>
        <Icon name="search" color={C.muted} size={17} />
        <TextInput
          accessibilityLabel="Search categories"
          placeholder="Search packs"
          placeholderTextColor={C.muted}
          value={search}
          onChangeText={setSearch}
          style={{
            flex: 1,
            height: 44,
            fontFamily: "DM",
            fontSize: 16,
            color: C.ink,
          }}
        />
      </View>
      <View
        onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}
        style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
      >
        {list.map((c) => {
          const selected = state.selectedCategories.includes(c.id);
          return (
            <Pressable
              key={c.id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${c.name}, ${c.words.length} words`}
              aria-checked={selected}
              onPress={() => toggle(c.id)}
              style={({ pressed }) => ({
                width: gridWidth
                  ? (gridWidth - (columns - 1) * 8) / columns
                  : "48%",
                minHeight: 94,
                padding: 13,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: selected ? C.packBorder : C.line,
                borderBottomWidth: 2,
                borderBottomColor: selected ? C.selectionEdge : C.panelEdge,
                backgroundColor: selected ? C.packSelected : C.paper,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <View
                style={[
                  s.row,
                  { justifyContent: "space-between", marginBottom: 11 },
                ]}
              >
                <Icon
                  name={c.icon}
                  size={23}
                  color={selected ? C.blue : C.muted}
                />
                <View
                  style={{
                    width: 17,
                    height: 17,
                    borderRadius: 5,
                    borderWidth: 1,
                    borderColor: selected ? C.selectionEdge : C.controlOff,
                    backgroundColor: selected ? C.selection : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {selected && (
                    <Icon
                      name="check"
                      color={C.selectionInk}
                      size={12}
                      strokeWidth={2.5}
                    />
                  )}
                </View>
              </View>
              <T
                style={{ fontFamily: "DMMedium", fontSize: 15, lineHeight: 22 }}
              >
                {c.name}
              </T>
            </Pressable>
          );
        })}
      </View>
      {!list.length && (
        <T
          style={{
            paddingVertical: 20,
            textAlign: "center",
            color: C.muted,
            fontSize: 15,
          }}
        >
          No matching packs.
        </T>
      )}
    </Screen>
  );
}
