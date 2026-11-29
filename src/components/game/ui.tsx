import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextProps,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Href, router, usePathname } from "expo-router";
import { Icon } from "./icons";
import { useGame } from "@/game/store";
import { useGameTheme } from "./theme";
import { GameBackdrop } from "./backdrop";

export function T({ style, ...props }: TextProps) {
  const { C } = useGameTheme();
  return (
    <Text
      selectable={false}
      {...props}
      style={[
        { fontFamily: "DM", color: C.ink, fontSize: 17, lineHeight: 26 },
        style,
      ]}
    />
  );
}
export function Button({
  title,
  onPress,
  icon,
  secondary = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: string;
  secondary?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const { C, s } = useGameTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        {
          backgroundColor: disabled
            ? C.controlOff
            : secondary
              ? C.paper
              : C.accent,
          borderColor: disabled ? C.controlOff : secondary ? C.line : C.accent,
          borderBottomWidth: secondary ? 1 : pressed ? 1 : 4,
          borderBottomColor: secondary ? C.line : C.accentEdge,
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      <T
        style={{
          fontFamily: "DMBold",
          fontSize: 18,
          flexShrink: 1,
          textAlign: "center",
          color: secondary ? C.ink : C.onAccent,
        }}
      >
        {title}
      </T>
      {icon && (
        <Icon name={icon} color={secondary ? C.ink : C.onAccent} size={21} />
      )}
    </Pressable>
  );
}
export function IconButton({
  icon,
  onPress,
  label,
  color,
}: {
  icon: string;
  onPress: () => void;
  label: string;
  color?: string;
}) {
  const { C, s } = useGameTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={5}
      style={({ pressed }) => [s.iconButton, { opacity: pressed ? 0.5 : 1 }]}
    >
      <Icon name={icon} color={color ?? C.ink} size={21} />
    </Pressable>
  );
}
export function Heading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  const { C, s } = useGameTheme();
  return (
    <View style={{ gap: 4, marginBottom: 16 }}>
      <T accessibilityRole="header" style={s.pageTitle}>
        {title}
      </T>
      {subtitle && (
        <T style={{ color: C.muted, fontSize: 15, lineHeight: 24 }}>
          {subtitle}
        </T>
      )}
    </View>
  );
}
export function Section({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  const { C, s } = useGameTheme();
  return (
    <View style={s.section}>
      <T style={{ fontFamily: "DMBold", fontSize: 16 }}>{title}</T>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          hitSlop={8}
          style={s.row}
        >
          <T style={{ color: C.muted, fontSize: 14 }}>{action}</T>
          <Icon name="chevron" size={13} color={C.muted} />
        </Pressable>
      )}
    </View>
  );
}
export function Notice({
  text,
  onRetry,
}: {
  text: string;
  onRetry?: () => void;
}) {
  const { C, s } = useGameTheme();
  return (
    <View accessibilityRole="alert" style={s.notice}>
      <Icon name="help" color={C.dangerText} size={18} />
      <T style={{ flex: 1, color: C.dangerText, fontSize: 14, lineHeight: 22 }}>
        {text}
      </T>
      {onRetry && (
        <Pressable accessibilityRole="button" onPress={onRetry} hitSlop={8}>
          <T
            style={{ color: C.dangerText, fontFamily: "DMBold", fontSize: 14 }}
          >
            Retry
          </T>
        </Pressable>
      )}
    </View>
  );
}
export function Avatar({
  name,
  index = 0,
  size = 38,
}: {
  name: string;
  index?: number;
  size?: number;
}) {
  const { C } = useGameTheme();
  const colors = C.avatars;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors[index % colors.length],
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <T
        style={{
          fontFamily: "DMBold",
          fontSize: size * 0.35,
          color: C.avatarInk,
        }}
      >
        {name
          .trim()
          .split(/\s+/)
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase() || "?"}
      </T>
    </View>
  );
}
function GameDock() {
  const { C, s } = useGameTheme();
  const { group, state, startRound } = useGame();
  const [error, setError] = useState("");
  const valid =
    group.players.length >= 3 && state.selectedCategories.length > 0;
  return (
    <View style={{ gap: 8 }}>
      {error ? <Notice text={error} /> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start game"
        disabled={!valid}
        onPress={() => {
          try {
            startRound();
            setError("");
            router.push("/play");
          } catch (e) {
            setError((e as Error).message);
          }
        }}
        style={({ pressed }) => [
          s.startButton,
          {
            opacity: valid ? (pressed ? 0.9 : 1) : 0.35,
            transform: [{ translateY: pressed ? 2 : 0 }],
            borderBottomWidth: pressed ? 2 : 4,
          },
        ]}
      >
        <Icon name="play" color={C.onAccent} size={21} />
        <T
          style={{
            color: C.onAccent,
            fontFamily: "DMBold",
            fontSize: 17,
            flex: 1,
          }}
        >
          Start game
        </T>
        <T style={{ color: C.onAccent, fontSize: 14 }}>
          {group.players.length} players
        </T>
        <Icon name="arrow" color={C.onAccent} size={20} />
      </Pressable>
      {!valid && (
        <T style={{ color: C.muted, fontSize: 13, textAlign: "center" }}>
          {group.players.length < 3
            ? "Add at least 3 players"
            : "Choose a word pack"}
        </T>
      )}
    </View>
  );
}
export function Screen({
  children,
  footer,
  scrollEnabled = true,
  game = false,
  staticContent = false,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
  scrollEnabled?: boolean;
  game?: boolean;
  staticContent?: boolean;
}) {
  const { C, s } = useGameTheme();
  const pathname = usePathname();
  const { ready, storageError, retryStorage, group, state } = useGame();
  const setup = !game && pathname !== "/how-to-play";
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <GameBackdrop />
      <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
        <View style={s.shell}>
          {setup && (
            <View style={s.setupHeader}>
              <View style={[s.row, { justifyContent: "space-between" }]}>
                <T style={{ fontFamily: "DMBold", fontSize: 17 }}>Game setup</T>
                <IconButton
                  icon="help"
                  label="How to play"
                  color={C.muted}
                  onPress={() => router.push("/how-to-play")}
                />
              </View>
              <View accessibilityRole="tablist" style={s.setupTabs}>
                {[
                  { path: "/", label: "Lobby", count: undefined },
                  {
                    path: "/players",
                    label: "Players",
                    count: group.players.length,
                  },
                  {
                    path: "/categories",
                    label: "Packs",
                    count: state.selectedCategories.length,
                  },
                  { path: "/settings", label: "Rules", count: undefined },
                ].map((item) => (
                  <Pressable
                    key={item.path}
                    accessibilityRole="tab"
                    accessibilityLabel={item.label}
                    aria-selected={pathname === item.path}
                    onPress={() => router.navigate(item.path as Href)}
                    style={[s.setupTab, pathname === item.path && s.activeTab]}
                  >
                    <T
                      style={{
                        fontFamily:
                          pathname === item.path ? "DMBold" : "DMMedium",
                        fontSize: 15,
                        color:
                          pathname === item.path ? C.selectionInk : C.muted,
                      }}
                    >
                      {item.label}
                    </T>
                    {item.count !== undefined && (
                      <T
                        style={{
                          fontSize: 12,
                          lineHeight: 20,
                          color:
                            pathname === item.path ? C.selectionInk : C.muted,
                        }}
                      >
                        {item.count}
                      </T>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          {ready ? (
            staticContent ? (
              <View style={[s.content, { flex: 1, paddingTop: 8 }]}>
                {storageError && (
                  <Notice text={storageError} onRetry={retryStorage} />
                )}
                {children}
              </View>
            ) : (
              <ScrollView
                scrollEnabled={scrollEnabled}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[s.content, game && { paddingTop: 8 }]}
              >
                {storageError && (
                  <Notice text={storageError} onRetry={retryStorage} />
                )}
                {pathname === "/" ? (
                  children
                ) : (
                  <View style={s.board}>{children}</View>
                )}
              </ScrollView>
            )
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ActivityIndicator color={C.dangerText} />
            </View>
          )}
          {ready && (setup || footer) && (
            <SafeAreaView edges={["bottom"]} style={s.footer}>
              {setup ? <GameDock /> : footer}
            </SafeAreaView>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}
