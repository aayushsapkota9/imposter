import { useGameTheme } from "@/components/game/theme";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { IconButton, Notice, Screen, Section, T } from "@/components/game/ui";
import { Icon } from "@/components/game/icons";
import { PlayerCard } from "@/components/game/player-card";
import { Dialog } from "@/components/game/dialog";
import { Group, nextPlayerName, reorder } from "@/game/engine";
import { newId, useGame } from "@/game/store";

export default function PlayersScreen() {
  const { C, s } = useGameTheme();
  const { state, setState, group } = useGame();
  const [dragging, setDragging] = useState(false);
  const [newGroup, setNewGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const update = (fn: (g: Group) => Group) =>
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => (g.id === group.id ? fn(g) : g)),
    }));
  const create = () => {
    if (!groupName.trim()) return;
    const id = newId();
    setState((prev) => ({
      ...prev,
      activeGroupId: id,
      groups: [
        ...prev.groups,
        {
          id,
          name: groupName.trim(),
          players: ["Player 1", "Player 2", "Player 3"].map((name) => ({
            id: newId(),
            name,
          })),
        },
      ],
    }));
    setGroupName("");
    setNewGroup(false);
  };
  return (
    <Screen tab board scrollEnabled={!dragging}>
      <View
        style={[s.row, { justifyContent: "space-between", marginBottom: 14 }]}
      >
        <T style={s.pageTitle}>Players</T>
        <Pressable
          accessibilityRole="button"
          onPress={() => setNewGroup(true)}
          style={[s.row, { gap: 4, paddingVertical: 7 }]}
        >
          <Icon name="plus" color={C.active} size={16} />
          <T style={{ color: C.active, fontSize: 14 }}>New group</T>
        </Pressable>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 7,
          marginBottom: 14,
        }}
      >
        {state.groups.map((g) => (
          <Pressable
            key={g.id}
            accessibilityRole="button"
            aria-selected={group.id === g.id}
            onPress={() => {
              setState((prev) => ({ ...prev, activeGroupId: g.id }));
              setError("");
            }}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 9,
              borderRadius: 9,
              backgroundColor: group.id === g.id ? C.ink : C.paper,
            }}
          >
            <T
              style={{
                color: group.id === g.id ? C.bg : C.muted,
                fontSize: 14,
                fontFamily: "DMMedium",
              }}
            >
              {g.name || "Untitled group"}
            </T>
          </Pressable>
        ))}
      </View>
      <View style={[s.row, { gap: 4 }]}>
        <TextInput
          accessibilityLabel="Group name"
          value={group.name}
          maxLength={35}
          onChangeText={(name) => update((g) => ({ ...g, name }))}
          style={[s.input, { flex: 1 }]}
          placeholder="Group name"
          placeholderTextColor={C.muted}
        />
        <IconButton
          icon="trash"
          label="Delete group"
          color={C.muted}
          onPress={() => {
            if (state.groups.length === 1)
              setError("Create another group before deleting this one.");
            else setDeleting(true);
          }}
        />
      </View>
      <Section title="Passing order" />
      <T
        style={{
          color: C.muted,
          fontSize: 13,
          marginTop: -7,
          marginBottom: 10,
        }}
      >
        Drag to reorder
      </T>
      {error ? <Notice text={error} /> : null}
      {group.players.map((p, index) => (
        <PlayerCard
          key={p.id}
          player={p}
          index={index}
          total={group.players.length}
          onDrag={setDragging}
          onName={(name) =>
            update((g) => ({
              ...g,
              players: g.players.map((player) =>
                player.id === p.id ? { ...player, name } : player,
              ),
            }))
          }
          onRemove={() => {
            if (group.players.length <= 1) {
              setError("Keep at least one player.");
              return;
            }
            update((g) => ({
              ...g,
              players: g.players.filter((player) => player.id !== p.id),
            }));
          }}
          onMove={(to) =>
            update((g) => ({ ...g, players: reorder(g.players, index, to) }))
          }
        />
      ))}
      <Pressable
        accessibilityRole="button"
        disabled={group.players.length >= 20}
        onPress={() =>
          update((g) => ({
            ...g,
            players: [
              ...g.players,
              { id: newId(), name: nextPlayerName(g.players) },
            ],
          }))
        }
        style={[
          s.row,
          {
            justifyContent: "center",
            minHeight: 46,
            borderRadius: 12,
            backgroundColor: C.paper,
            opacity: group.players.length >= 20 ? 0.4 : 1,
          },
        ]}
      >
        <Icon name="plus" size={18} color={C.active} />
        <T style={{ color: C.active, fontFamily: "DMMedium", fontSize: 16 }}>
          Add player
        </T>
        <T style={{ color: C.muted, fontSize: 13 }}>
          {group.players.length}/20
        </T>
      </Pressable>
      <Dialog
        visible={newGroup}
        title="New group"
        confirm="Create group"
        onConfirm={create}
        onClose={() => setNewGroup(false)}
      >
        <TextInput
          accessibilityLabel="New group name"
          autoFocus
          value={groupName}
          onChangeText={setGroupName}
          placeholder="Group name"
          placeholderTextColor={C.muted}
          maxLength={35}
          style={s.input}
          onSubmitEditing={create}
        />
      </Dialog>
      <Dialog
        visible={deleting}
        title="Delete group?"
        message={`Remove “${group.name}” and its players?`}
        confirm="Delete group"
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          const rest = state.groups.filter((g) => g.id !== group.id);
          setState((prev) => ({
            ...prev,
            groups: rest,
            activeGroupId: rest[0].id,
          }));
          setDeleting(false);
        }}
      />
    </Screen>
  );
}
