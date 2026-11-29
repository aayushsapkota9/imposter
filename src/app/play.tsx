import { useGameTheme } from "@/components/game/theme";
import { Palette } from "@/game/appearance";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  BackHandler,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import {
  createRevealGuard,
  isRevealSwipe,
  revealCard,
  passCard,
} from "@/game/reveal";
import { router, useFocusEffect } from "expo-router";
import {
  Avatar,
  Button,
  Heading,
  IconButton,
  Screen,
  T,
} from "@/components/game/ui";
import { Icon, Mask } from "@/components/game/icons";
import { gestureStyle } from "@/components/game/gesture-style";
import { Dialog } from "@/components/game/dialog";
import { eliminate, getRole, getRoundText } from "@/game/engine";
import { useGame } from "@/game/store";

type Phase = "reveal" | "discuss" | "vote" | "result";
export default function PlayScreen() {
  const { C, s } = useGameTheme();
  const p = createPlayStyles(C);
  const { round, setRound, startRound } = useGame();
  const [phase, setPhase] = useState<Phase>("reveal");
  const [card, setCard] = useState({ index: 0, revealed: false });
  const [exit, setExit] = useState(false);
  const [end, setEnd] = useState(false);
  const [suspect, setSuspect] = useState<string | null>(null);
  const [clueRound, setClueRound] = useState(1);
  const compact = useWindowDimensions().height < 740;
  const [guard] = useState(createRevealGuard);
  const gestureTicket = useRef<number | null>(null);
  const [lastVote, setLastVote] = useState<string | null>(null);
  const [translation] = useState(() => new Animated.Value(0));
  const busy = useRef(false);
  const player = round?.players[card.index];
  const nextPlayer = round?.players[card.index + 1];
  const role = round && player ? getRole(round, player.id) : null;
  const concealRole = useCallback(() => {
    guard.invalidate();
    translation.stopAnimation();
    translation.setValue(0);
    setCard((prev) => ({ ...prev, revealed: false }));
  }, [guard, translation]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") concealRole();
    });
    return () => listener.remove();
  }, [concealRole]);
  useFocusEffect(
    useCallback(() => {
      const listener = BackHandler.addEventListener("hardwareBackPress", () => {
        concealRole();
        setExit(true);
        return true;
      });
      return () => listener.remove();
    }, [concealRole]),
  );
  const reveal = () => {
    if (busy.current || !round || card.revealed) return;
    guard.invalidate();
    setCard(revealCard(card));
    translation.setValue(0);
  };
  const pass = () => {
    if (busy.current || !round || !card.revealed) return;
    guard.invalidate();
    busy.current = true;
    Animated.timing(translation, {
      toValue: -650,
      duration: 150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      if (!finished) {
        translation.setValue(0);
        busy.current = false;
        return;
      }
      const next = passCard(card, round.players.length);
      setCard(next.card);
      if (next.done) setPhase("discuss");
      translation.setValue(0);
      busy.current = false;
    });
  };
  const resetPosition = () =>
    Animated.spring(translation, {
      toValue: 0,
      speed: 24,
      bounciness: 6,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  const swipe = usePanGesture({
    enabled: phase === "reveal" && !card.revealed && !exit,
    onBegin: () => {
      gestureTicket.current = guard.begin(busy.current || exit);
    },
    activeOffsetY: -8,
    failOffsetX: [-45, 45],
    enableTrackpadTwoFingerGesture: true,
    runOnJS: true,
    onUpdate: (e) => {
      if (!busy.current && guard.accepts(gestureTicket.current))
        translation.setValue(Math.min(0, Math.max(-240, e.translationY)));
    },
    onDeactivate: (e) => {
      const ticket = gestureTicket.current;
      gestureTicket.current = null;
      if (
        guard.accepts(ticket) &&
        !e.canceled &&
        isRevealSwipe(e.translationX, e.translationY, e.velocityY)
      )
        reveal();
      else if (!busy.current) resetPosition();
    },
    onFinalize: (e) => {
      if (e.canceled) gestureTicket.current = null;
      if (e.canceled && !busy.current) resetPosition();
    },
  });
  if (!round)
    return (
      <Screen
        game
        footer={
          <Button title="Game setup" onPress={() => router.replace("/")} />
        }
      >
        <Heading title="No active round" />
      </Screen>
    );
  const active = round.players.filter(
    (p) => !round.eliminatedIds.includes(p.id),
  );
  const firstSpeaker =
    active.find((p) => p.id === round.firstSpeakerId) ??
    active.find(
      (p) => !round.settings.neverFirst || !round.impostorIds.includes(p.id),
    ) ??
    active[0];
  const startIndex = active.findIndex((p) => p.id === firstSpeaker?.id);
  const speakingOrder = [
    ...active.slice(startIndex),
    ...active.slice(0, startIndex),
  ];
  const remainingImpostors = active.filter((p) =>
    round.impostorIds.includes(p.id),
  ).length;
  const voteName = round.players.find((p) => p.id === suspect)?.name;
  const votedPlayer = round.players.find((p) => p.id === lastVote);
  const restart = () => {
    guard.invalidate();
    startRound();
    setPhase("reveal");
    setCard({ index: 0, revealed: false });
    setClueRound(1);
    setLastVote(null);
    setSuspect(null);
  };
  const footer =
    phase === "reveal" ? (
      <Button
        title={`Pass to ${nextPlayer?.name ?? firstSpeaker.name}`}
        icon="arrow"
        disabled={!card.revealed}
        onPress={pass}
      />
    ) : phase === "discuss" ? (
      !round.settings.votingEnabled ? (
        <Button
          title="Reveal imposters"
          icon="eye"
          onPress={() => setPhase("result")}
        />
      ) : (
        <View style={s.row}>
          <Button
            title="Another clue"
            secondary
            onPress={() => {
              setClueRound((n) => n + 1);
              setLastVote(null);
            }}
            style={{ flex: 1 }}
          />
          <Button
            title="Vote"
            icon="arrow"
            onPress={() => setPhase("vote")}
            style={{ flex: 1 }}
          />
        </View>
      )
    ) : phase === "vote" ? (
      <Button
        title="Back to clues"
        secondary
        onPress={() => setPhase("discuss")}
      />
    ) : (
      <View style={{ gap: 6 }}>
        <Button title="Play next round" icon="shuffle" onPress={restart} />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setRound(null);
            router.replace("/");
          }}
          style={{
            minHeight: 38,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <T style={{ color: C.muted, fontSize: 15 }}>Game setup</T>
        </Pressable>
      </View>
    );
  const cardInk = C.ink;
  const cardMuted = C.muted;
  return (
    <Screen
      game
      footer={footer}
      scrollEnabled={phase !== "reveal"}
      staticContent={phase === "reveal"}
    >
      <View
        style={[s.row, { justifyContent: "space-between", marginBottom: 12 }]}
      >
        <View>
          <T style={{ fontFamily: "DMBold", fontSize: 17 }}>
            {phase === "reveal"
              ? "Pass the phone"
              : phase === "result"
                ? "Round over"
                : `Clue round ${clueRound}`}
          </T>
          {round.settings.showCount && phase !== "result" && (
            <T style={{ color: C.muted, fontSize: 13 }}>
              {phase === "reveal"
                ? round.impostorIds.length
                : remainingImpostors}{" "}
              imposter
              {(phase === "reveal"
                ? round.impostorIds.length
                : remainingImpostors) === 1
                ? ""
                : "s"}
            </T>
          )}
        </View>
        <IconButton
          icon="close"
          label="Leave game"
          color={C.muted}
          onPress={() => {
            concealRole();
            setExit(true);
          }}
        />
      </View>
      {phase === "reveal" && player && role && (
        <View style={{ flex: 1, alignItems: "center" }}>
          <View style={p.progress}>
            {round.players.map((person, index) => (
              <View
                key={person.id}
                style={{
                  flex: 1,
                  height: 3,
                  backgroundColor: index <= card.index ? C.blue : C.line,
                  borderRadius: 2,
                }}
              />
            ))}
          </View>
          <View style={[p.deck, compact && { minHeight: 290 }]}>
            <View style={p.cardBack} />
            <GestureDetector
              gesture={swipe}
              touchAction={card.revealed ? "pan-y" : "none"}
              userSelect="none"
            >
              <Animated.View
                style={[
                  p.secretCard,
                  compact && { minHeight: 290, padding: 17 },
                  !card.revealed && gestureStyle,
                  {
                    backgroundColor: C.paper,
                    borderColor: C.line,
                    transform: [
                      { translateY: translation },
                      {
                        rotate: translation.interpolate({
                          inputRange: [-650, 0],
                          outputRange: ["-9deg", "0deg"],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    s.row,
                    { justifyContent: "space-between", width: "100%" },
                  ]}
                >
                  <T style={{ color: cardMuted, fontSize: 14 }}>
                    {card.revealed ? player.name : "Your turn"}
                  </T>
                  <Icon name="lock" color={cardMuted} size={17} />
                </View>
                {card.revealed ? (
                  <ScrollView
                    style={{
                      flex: 1,
                      width: "100%",
                      marginTop: 10,
                      minHeight: 0,
                    }}
                    contentContainerStyle={{
                      flexGrow: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 16,
                      paddingVertical: compact ? 12 : 20,
                    }}
                    showsVerticalScrollIndicator
                  >
                    <View style={[s.row, { gap: 12 }]}>
                      <Mask
                        size={compact ? 42 : 54}
                        color={role.isImpostor ? C.red : C.green}
                      />
                      <T
                        style={{
                          fontFamily: "DMBold",
                          fontSize: 18,
                          color: C.ink,
                          flexShrink: 1,
                        }}
                      >
                        {role.isImpostor
                          ? "You're the imposter"
                          : "You know the word"}
                      </T>
                    </View>
                    {(!role.isImpostor || role.hint) && (
                      <View
                        style={{ alignItems: "center", gap: 7, width: "100%" }}
                      >
                        <T
                          style={{
                            color: cardInk,
                            fontFamily: "DMBold",
                            fontSize: compact ? 36 : 46,
                            lineHeight: compact ? 44 : 54,
                            letterSpacing: -1.1,
                            textAlign: "center",
                          }}
                        >
                          {role.isImpostor ? role.hint : role.word}
                        </T>
                        {role.hintPhrase && (
                          <T
                            style={{
                              color: cardMuted,
                              fontSize: 18,
                              lineHeight: 26,
                              textAlign: "center",
                            }}
                          >
                            {role.hintPhrase}
                          </T>
                        )}
                      </View>
                    )}
                    {role.category && (
                      <View style={[s.row, { justifyContent: "center" }]}>
                        <Icon
                          name={role.categoryIcon ?? "cards"}
                          color={C.muted}
                          size={23}
                        />
                        <T style={{ color: cardMuted, fontSize: 17 }}>
                          {role.category}
                        </T>
                      </View>
                    )}
                    {role.description && (
                      <View
                        style={{
                          width: "100%",
                          gap: 7,
                          paddingTop: 13,
                          borderTopWidth: 1,
                          borderColor: C.line,
                        }}
                      >
                        <T style={{ color: C.muted, fontSize: 16 }}>
                          Description
                        </T>
                        <T
                          style={{ color: C.ink, fontSize: 18, lineHeight: 27 }}
                        >
                          {role.description}
                        </T>
                      </View>
                    )}
                    {role.teammates.length > 0 && (
                      <View
                        style={{
                          width: "100%",
                          paddingTop: 13,
                          borderTopWidth: 1,
                          borderColor: C.line,
                        }}
                      >
                        <T
                          style={{
                            color: C.muted,
                            fontSize: 17,
                            marginBottom: 7,
                          }}
                        >
                          Other imposters
                        </T>
                        {role.teammates.map((person) => (
                          <View
                            key={person.id}
                            style={[
                              s.row,
                              { minHeight: 44, paddingVertical: 5 },
                            ]}
                          >
                            <Avatar
                              name={person.name}
                              index={round.players.indexOf(person)}
                              size={30}
                            />
                            <T style={{ color: C.ink, fontSize: 17, flex: 1 }}>
                              {person.name}
                            </T>
                          </View>
                        ))}
                      </View>
                    )}
                  </ScrollView>
                ) : (
                  <View
                    style={{ alignItems: "center", gap: compact ? 18 : 26 }}
                  >
                    <View style={{ transform: [{ rotate: "-8deg" }] }}>
                      <Mask size={compact ? 84 : 115} color={C.red} />
                    </View>
                    <T
                      style={{
                        fontFamily: "DMBold",
                        fontSize: compact ? 36 : 42,
                        lineHeight: compact ? 44 : 50,
                        letterSpacing: -1.5,
                        textAlign: "center",
                      }}
                    >
                      {player.name}
                    </T>
                  </View>
                )}
                <View style={{ alignItems: "center", gap: 4 }}>
                  {!card.revealed && (
                    <>
                      <Icon name="up" size={20} color={cardMuted} />
                      <T style={{ color: cardMuted, fontSize: 14 }}>
                        Swipe up to reveal
                      </T>
                    </>
                  )}
                </View>
              </Animated.View>
            </GestureDetector>
          </View>
          <T style={{ color: C.muted, fontSize: 13, paddingTop: 15 }}>
            {card.index + 1} / {round.players.length}
          </T>
        </View>
      )}
      {phase === "discuss" && (
        <>
          <Heading
            title={
              round.settings.votingEnabled
                ? lastVote
                  ? "Keep going"
                  : "Give your clues"
                : "Who starts?"
            }
          />
          {votedPlayer && (
            <View
              style={[
                s.panel,
                { marginBottom: 14, backgroundColor: C.redLight },
              ]}
            >
              <T style={{ fontFamily: "DMBold", fontSize: 17 }}>
                {votedPlayer.name} was{" "}
                {round.impostorIds.includes(votedPlayer.id)
                  ? "an imposter"
                  : "innocent"}
                .
              </T>
              <T style={{ color: C.muted, fontSize: 14, marginTop: 3 }}>
                They sit out the remaining rounds.
              </T>
            </View>
          )}
          <View style={[s.panel, s.row, { gap: 15, paddingVertical: 18 }]}>
            <Avatar
              name={firstSpeaker.name}
              index={round.players.indexOf(firstSpeaker)}
              size={54}
            />
            <View>
              <T style={{ color: C.muted, fontSize: 13 }}>First clue</T>
              <T style={{ fontFamily: "DMBold", fontSize: 29, lineHeight: 36 }}>
                {firstSpeaker.name}
              </T>
            </View>
          </View>
          {round.settings.votingEnabled && (
            <>
              <T
                style={{
                  color: C.muted,
                  fontSize: 14,
                  marginTop: 18,
                  marginBottom: 7,
                }}
              >
                Then follow this order
              </T>
              {speakingOrder.map((person, index) => (
                <View
                  key={person.id}
                  style={[
                    s.row,
                    {
                      minHeight: 54,
                      borderBottomWidth: 1,
                      borderColor: C.line,
                    },
                  ]}
                >
                  <T style={{ color: C.muted, fontSize: 13, width: 21 }}>
                    {String(index + 1).padStart(2, "0")}
                  </T>
                  <Avatar
                    name={person.name}
                    index={round.players.indexOf(person)}
                    size={31}
                  />
                  <T style={{ fontFamily: "DMMedium", fontSize: 16, flex: 1 }}>
                    {person.name}
                  </T>
                  {index === 0 && <Icon name="play" size={13} color={C.blue} />}
                </View>
              ))}
            </>
          )}
          {round.settings.votingEnabled && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setEnd(true)}
              style={{
                minHeight: 48,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 12,
              }}
            >
              <T style={{ color: C.muted, fontSize: 14 }}>End & reveal</T>
            </Pressable>
          )}
        </>
      )}
      {phase === "vote" && (
        <>
          <Heading
            title="Who’s the imposter?"
            subtitle="Record the group’s vote."
          />
          <View style={{ gap: 8 }}>
            {active.map((person, index) => (
              <Pressable
                key={person.id}
                accessibilityRole="button"
                accessibilityLabel={`Vote for ${person.name}`}
                onPress={() => setSuspect(person.id)}
                style={({ pressed }) => [
                  s.panel,
                  s.row,
                  {
                    minHeight: 69,
                    backgroundColor: pressed ? C.redLight : C.paper,
                  },
                ]}
              >
                <Avatar name={person.name} index={index} size={38} />
                <T style={{ flex: 1, fontFamily: "DMMedium", fontSize: 18 }}>
                  {person.name}
                </T>
                <Icon name="chevron" size={19} color={C.muted} />
              </Pressable>
            ))}
          </View>
        </>
      )}
      {phase === "result" && (
        <>
          <View style={{ alignItems: "center", paddingVertical: 20, gap: 9 }}>
            <Mask
              size={80}
              color={round.winner === "players" ? C.green : C.red}
            />
            <T
              style={{
                fontFamily: "DMBold",
                fontSize: 34,
                lineHeight: 38,
                letterSpacing: -1,
                textAlign: "center",
                marginTop: 7,
              }}
            >
              {!round.settings.votingEnabled
                ? "The imposters"
                : round.winner === "players"
                  ? "Imposters caught."
                  : round.winner === "impostors"
                    ? "Imposters win."
                    : "Roles revealed."}
            </T>
          </View>
          <View
            style={[
              s.panel,
              { alignItems: "center", gap: 5, marginBottom: 16 },
            ]}
          >
            <T style={{ color: C.muted, fontSize: 13 }}>The word was</T>
            <T
              style={{
                fontFamily: "DMBold",
                fontSize: 32,
                lineHeight: 39,
                textAlign: "center",
              }}
            >
              {getRoundText(round).word}
            </T>
            {round.settings.showCategory && (
              <View style={s.row}>
                <Icon name={round.category.icon} color={C.muted} size={20} />
                <T style={{ color: C.muted, fontSize: 18 }}>
                  {getRoundText(round).category}
                </T>
              </View>
            )}
          </View>
          {(round.settings.votingEnabled
            ? round.players
            : round.players.filter((person) =>
                round.impostorIds.includes(person.id),
              )
          ).map((person, index) => (
            <View
              key={person.id}
              style={[
                s.row,
                { minHeight: 54, borderBottomWidth: 1, borderColor: C.line },
              ]}
            >
              <Avatar name={person.name} index={index} size={32} />
              <T style={{ flex: 1, fontFamily: "DMMedium", fontSize: 16 }}>
                {person.name}
              </T>
              <T
                style={{
                  fontSize: 13,
                  color: round.impostorIds.includes(person.id)
                    ? C.dangerText
                    : C.muted,
                }}
              >
                {round.impostorIds.includes(person.id)
                  ? "Imposter"
                  : "Innocent"}
              </T>
            </View>
          ))}
        </>
      )}
      <Dialog
        visible={exit}
        title="Leave this round?"
        confirm="Leave game"
        onClose={() => setExit(false)}
        onConfirm={() => {
          setRound(null);
          router.replace("/");
        }}
      />
      <Dialog
        visible={end}
        title="Reveal all roles?"
        message="This ends the current round."
        confirm="End & reveal"
        onClose={() => setEnd(false)}
        onConfirm={() => {
          setEnd(false);
          setPhase("result");
        }}
      />
      <Dialog
        visible={!!suspect}
        title={`Vote out ${voteName ?? "this player"}?`}
        message="Their role will be revealed."
        confirm="Confirm vote"
        onClose={() => setSuspect(null)}
        onConfirm={() => {
          if (!suspect) return;
          const next = eliminate(round, suspect);
          setRound(next);
          setLastVote(suspect);
          setSuspect(null);
          setPhase(next.winner ? "result" : "discuss");
        }}
      />
    </Screen>
  );
}
const createPlayStyles = (C: Palette) =>
  StyleSheet.create({
    progress: {
      flexDirection: "row",
      gap: 5,
      width: "100%",
      maxWidth: 440,
      marginBottom: 16,
    },
    deck: {
      flex: 1,
      width: "100%",
      maxWidth: 440,
      minHeight: 360,
      maxHeight: 650,
    },
    cardBack: {
      position: "absolute",
      left: 9,
      right: 9,
      top: 10,
      bottom: -6,
      backgroundColor: C.line,
      borderRadius: 24,
    },
    secretCard: {
      flex: 1,
      minHeight: 360,
      padding: 23,
      borderRadius: 24,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "space-between",
    },
  });
