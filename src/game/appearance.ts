export type Appearance = "light" | "dark" | "system";
export function resolveAppearance(
  preference: Appearance,
  system: "light" | "dark" | null | undefined,
): "light" | "dark" {
  return preference === "system"
    ? system === "dark"
      ? "dark"
      : "light"
    : preference;
}
// Quiet neutral surfaces with coral actions, soft jade selections, and scene artwork.
const shared = {
  red: "#EF405A",
  accent: "#DC2F4C",
  accentEdge: "#9D1833",
  switchThumb: "#FFFFFF",
  onAccent: "#FFFFFF",
  avatarInk: "#111827",
  avatars: ["#6DD4E8", "#B7A2EB", "#82D4B0", "#E7A0BA"],
};
export const palettes = {
  dark: {
    ...shared,
    bg: "#101E27",
    paper: "#1A2D36",
    ink: "#F2FAF8",
    muted: "#AEC5C5",
    line: "#3B555D",
    panelEdge: "#233F49",
    sceneShade: "#101E2714",
    blue: "#75C8CC",
    green: "#15956C",
    active: "#64DAEA",
    selection: "#285B5A",
    selectionEdge: "#3E7D75",
    selectionInk: "#D3FFF0",
    disabledInk: "#759695",
    dangerText: "#F38D99",
    redLight: "#351F2D",
    greenLight: "#1B322D",
    controlOff: "#4F777A",
    packSelected: "#254B50",
    packBorder: "#539F94",
  },
  light: {
    ...shared,
    bg: "#F8FAF9",
    paper: "#FFFFFF",
    ink: "#203A3E",
    muted: "#587175",
    line: "#D4E2DE",
    panelEdge: "#BDCECA",
    sceneShade: "#FFFFFF08",
    blue: "#087C91",
    green: "#0A855C",
    active: "#08788D",
    selection: "#D6EEE6",
    selectionEdge: "#9BCDBD",
    selectionInk: "#185247",
    disabledInk: "#7B9693",
    dangerText: "#AD3042",
    redLight: "#F8E8EC",
    greenLight: "#E3EFE8",
    controlOff: "#7A9F9F",
    packSelected: "#E9F5EF",
    packBorder: "#85B8A9",
  },
};
export type Palette = typeof palettes.dark;
