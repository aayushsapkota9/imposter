import { Platform, ViewStyle } from "react-native";

// Native gestures use the responder system. On web, disable the browser's own
// panning on the draggable surface so touch gestures stay with the card.
export const gestureStyle: ViewStyle =
  Platform.OS === "web"
    ? ({ touchAction: "none", userSelect: "none" } as ViewStyle)
    : {};
