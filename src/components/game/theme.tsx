import React, { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { useGame } from "@/game/store";
import { Palette, palettes, resolveAppearance } from "@/game/appearance";
import { createSharedStyles } from "./styles";

type ThemeValue = {
  C: Palette;
  s: ReturnType<typeof createSharedStyles>;
  dark: boolean;
};
const ThemeContext = createContext<ThemeValue | null>(null);
export function GameThemeProvider({ children }: { children: React.ReactNode }) {
  const { state } = useGame();
  const system = useColorScheme();
  const scheme = resolveAppearance(state.settings.appearance, system);
  const value = useMemo(() => {
    const C = palettes[scheme];
    return { C, s: createSharedStyles(C), dark: scheme === "dark" };
  }, [scheme]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
export function useGameTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("GameThemeProvider is required");
  return theme;
}
