import { useGameTheme } from "@/components/game/theme";
import { Modal, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, T } from "./ui";
import { Icon } from "./icons";
export function Dialog({
  visible,
  title,
  message,
  confirm,
  onConfirm,
  onClose,
  children,
  hideCancel = false,
}: {
  visible: boolean;
  title: string;
  message?: string;
  confirm: string;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
  hideCancel?: boolean;
}) {
  const { C, s } = useGameTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#00000099",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <Pressable
          accessibilityLabel="Close dialog"
          onPress={onClose}
          style={{ position: "absolute", inset: 0 }}
        />
        <SafeAreaView
          style={[
            s.panel,
            {
              width: "100%",
              maxWidth: 420,
              alignSelf: "center",
              padding: 24,
              gap: 15,
            },
          ]}
        >
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <T
              accessibilityRole="header"
              style={{
                fontFamily: "DMBold",
                fontSize: 26,
                flex: 1,
                lineHeight: 32,
              }}
            >
              {title}
            </T>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              onPress={onClose}
              style={{ padding: 7 }}
            >
              <Icon name="close" color={C.muted} size={20} />
            </Pressable>
          </View>
          {message && <T style={{ color: C.muted, fontSize: 16 }}>{message}</T>}
          {children}
          <Button title={confirm} onPress={onConfirm} />
          {!hideCancel && <Button title="Cancel" onPress={onClose} secondary />}
        </SafeAreaView>
      </View>
    </Modal>
  );
}
