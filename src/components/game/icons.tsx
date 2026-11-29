import { useGameTheme } from "./theme";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

const paths: Record<string, string> = {
  play: "m9 5 11 7-11 7Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  back: "m14 5-7 7 7 7",
  chevron: "m9 5 7 7-7 7",
  up: "m6 14 6-6 6 6",
  down: "m6 10 6 6 6-6",
  check: "m5 12 4 4L19 6",
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M6 18 18 6",
  settings:
    "M9 3h6l1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  cards: "m5 4 14 2-2 15-14-2Z M9 3l10-1 3 15 M8 10h5m-6 4h5",
  shield: "M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7Z m-4 9 3 3 5-6",
  help: "M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  search: "m21 21-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  shuffle: "m17 3 4 4-4 4M3 17l14-10h4M3 7l4 3m6 4 4 3h4m-4-4 4 4-4 4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  lock: "M5 10h14v11H5Z M8 10V6a4 4 0 0 1 8 0v4",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  edit: "m16 3 5 5L9 20l-6 1 1-6Z M14 5l5 5",
  paw: "M8 13c-5 5-2 8 1 6 2-1 4-1 6 0 3 2 6-1 1-6-2-3-6-3-8 0 M7 8a2 3 0 1 1-4 0 2 3 0 0 1 4 0 M12 5a2 3 0 1 1-4 0 2 3 0 0 1 4 0 M17 5a2 3 0 1 1-4 0 2 3 0 0 1 4 0 M22 8a2 3 0 1 1-4 0 2 3 0 0 1 4 0",
  pizza:
    "m3 21 5-18c7 1 11 5 13 13Z M7 6c5 1 9 4 11 9 M9 12h.01m3 3h.01m-6 2h.01",
  lamp: "M8 3h8l4 11H4Z M12 14v7m-5 0h10",
  film: "M3 3h18v18H3Z M7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  ball: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20M12 2v20M5 5c9 0 14 7 14 14M19 5C9 5 5 12 5 19",
  kite: "m12 2 8 8-8 8-8-8Z M12 2v16M4 10h16m-8 8c5 2-3 3 2 5",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20",
  briefcase: "M3 7h18v14H3Z M8 7V3h8v4M3 12c6 4 12 4 18 0m-9 0v4",
  tag: "M3 3h9l10 10-9 9L3 12Z M8 8h.01",
  tool: "m14 6 4 4 4-4c2 7-5 9-8 6L6 21l-3-3 9-8c-3-3-1-10 6-8Z",
  car: "m5 7 2-4h10l2 4 2 3v8H3v-8Z M3 10h18M6 18v3m12-3v3M6 14h2m8 0h2",
  bolt: "m13 2-9 12h7l-1 8L21 9h-8Z",
  ghost: "M4 22V10a8 8 0 0 1 16 0v12l-4-3-4 3-4-3Z M8 10h.01m8 0h.01",
  bulb: "M9 18v-3a7 7 0 1 1 6 0v3Zm0 4h6M9 18h6",
  star: "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
  controller:
    "M7 6h10c5 0 8 15 3 14l-5-4H9l-5 4C-1 21 2 6 7 6 M6 11h6m-3-3v6m7-3h.01m3 2h.01",
  sparkles: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z M20 1v5m-2-2h5",
  heart: "M20 4c-3-3-7-1-8 2-1-3-5-5-8-2-5 5 1 11 8 17 7-6 13-12 8-17Z",
  book: "M12 5C8 2 5 2 2 3v17c4-1 7-1 10 1 3-2 6-2 10-1V3c-3-1-6-1-10 2Zm0 0v16",
  palette:
    "M12 2a10 10 0 1 0 0 20c3 0 3-3 1-4s-1-4 2-4h3c6 0 5-12-6-12 M7 7h.01m5-2h.01m5 3h.01M5 12h.01",
  flag: "M4 22V3c6-4 10 4 16 0v12c-6 4-10-4-16 0",
  city: "M3 22V8h7v14m0-18h11v18M1 22h22M6 12h.01m0 4h.01M14 8h3m-3 4h3m-3 4h3",
  mountain: "m1 21 8-18 6 12 3-7 5 13Z M6 10l3 3 3-3",
  leaf: "M21 3C9 1 1 7 4 16c3 9 19 5 17-13ZM3 22 17 8",
};
export function Icon({
  name,
  size = 22,
  color,
  strokeWidth = 1.7,
}: {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const { C } = useGameTheme();
  const stroke = color ?? C.ink;
  if (name === "grip")
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {[6, 12, 18].flatMap((y) =>
          [9, 15].map((x) => (
            <Circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill={stroke} />
          )),
        )}
      </Svg>
    );
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d={paths[name] ?? paths.sparkles} />
    </Svg>
  );
}
export function Mask({
  color = "#EF405A",
  size = 40,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      <Rect x="3" y="4" width="54" height="52" rx="21" fill={color} />
      <Path d="M8 22q22-7 44 0l-4 17q-8 8-18-1-10 9-18 1Z" fill="#000000" />
      <Ellipse cx="21" cy="29" rx="5" ry="6" fill="#FFFFFF" />
      <Ellipse cx="39" cy="29" rx="5" ry="6" fill="#FFFFFF" />
      <Circle cx="23" cy="29" r="2" fill="#000000" />
      <Circle cx="41" cy="29" r="2" fill="#000000" />
    </Svg>
  );
}
