import { useGameTheme } from "@/components/game/theme";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { Player } from "@/game/engine";
import { Avatar, T } from "./ui";
import { gestureStyle } from "./gesture-style";
import { Icon } from "./icons";
export function PlayerCard({
  player,
  index,
  total,
  onName,
  onRemove,
  onMove,
  onDrag,
}: {
  player: Player;
  index: number;
  total: number;
  onName: (name: string) => void;
  onRemove: () => void;
  onMove: (to: number) => void;
  onDrag: (active: boolean) => void;
}) {
  const { C } = useGameTheme();
  const [y] = useState(() => new Animated.Value(0));
  const [active, setActive] = useState(false);
  const latest = useRef({ index, total, onMove, onDrag });
  useLayoutEffect(() => {
    latest.current = { index, total, onMove, onDrag };
  });
  // PanResponder stores these event callbacks; it never invokes them during render.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setActive(true);
        latest.current.onDrag(true);
      },
      onPanResponderMove: (_, gesture) =>
        y.setValue(
          Math.max(
            -latest.current.index * 70,
            Math.min(
              (latest.current.total - 1 - latest.current.index) * 70,
              gesture.dy,
            ),
          ),
        ),
      onPanResponderRelease: (_, gesture) => {
        const to = Math.max(
          0,
          Math.min(
            latest.current.total - 1,
            latest.current.index + Math.round(gesture.dy / 70),
          ),
        );
        y.setValue(0);
        setActive(false);
        latest.current.onDrag(false);
        latest.current.onMove(to);
      },
      onPanResponderTerminate: () => {
        y.setValue(0);
        setActive(false);
        latest.current.onDrag(false);
      },
      onPanResponderTerminationRequest: () => false,
    }),
  );
  return (
    <Animated.View
      style={{
        height: 64,
        marginBottom: 6,
        zIndex: active ? 100 : 0,
        transform: [{ translateY: y }, { scale: active ? 1.025 : 1 }],
        backgroundColor: active ? C.line : C.paper,
        borderWidth: 1,
        borderColor: active ? C.blue : C.paper,
        borderRadius: 15,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        gap: 9,
        boxShadow: active ? "0 8px 18px #00000055" : undefined,
      }}
    >
      <View
        {...responder.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={`Drag ${player.name} to reorder`}
        accessibilityHint="Swipe vertically to change passing order"
        accessibilityActions={[
          { name: "increment", label: "Move down" },
          { name: "decrement", label: "Move up" },
        ]}
        onAccessibilityAction={(e) =>
          onMove(index + (e.nativeEvent.actionName === "increment" ? 1 : -1))
        }
        style={[
          {
            width: 30,
            height: 54,
            alignItems: "center",
            justifyContent: "center",
          },
          gestureStyle,
        ]}
      >
        <Icon name="grip" size={20} color={C.muted} />
      </View>
      <Avatar name={player.name || "?"} index={index} size={35} />
      <TextInput
        accessibilityLabel={`Player ${index + 1} name`}
        value={player.name}
        maxLength={24}
        onChangeText={onName}
        placeholder={`Player ${index + 1}`}
        placeholderTextColor={C.muted}
        style={{
          flex: 1,
          minWidth: 30,
          color: C.ink,
          fontFamily: "DMMedium",
          fontSize: 16,
          height: 50,
        }}
      />
      <View style={{ alignItems: "center", gap: 0 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Move ${player.name} up`}
          disabled={index === 0}
          onPress={() => onMove(index - 1)}
          style={{ paddingHorizontal: 5, opacity: index === 0 ? 0.2 : 0.65 }}
        >
          <Icon name="up" size={16} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Move ${player.name} down`}
          disabled={index === total - 1}
          onPress={() => onMove(index + 1)}
          style={{
            paddingHorizontal: 5,
            opacity: index === total - 1 ? 0.2 : 0.65,
          }}
        >
          <Icon name="down" size={16} />
        </Pressable>
      </View>
      <T
        numberOfLines={1}
        style={{
          color: C.muted,
          fontSize: 12,
          width: 20,
          flexShrink: 0,
          textAlign: "center",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${player.name}`}
        onPress={onRemove}
        hitSlop={3}
        style={{ padding: 5 }}
      >
        <Icon name="close" color={C.muted} size={16} />
      </Pressable>
    </Animated.View>
  );
}
