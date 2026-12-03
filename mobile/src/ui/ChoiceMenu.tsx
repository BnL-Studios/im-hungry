import { useState } from "react";
import { ActionSheetIOS, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, radii, spacing, touchTarget, typography } from "./theme";

type Choice = {
  label: string;
  onSelect: () => void;
  selected?: boolean;
  destructive?: boolean;
};
type Menu = { title: string; choices: Choice[] };

export function useChoiceMenu() {
  const [menu, setMenu] = useState<Menu | null>(null);
  function open(next: Menu) {
    if (Platform.OS === "ios") {
      const destructive = next.choices.findIndex((choice) => choice.destructive);
      ActionSheetIOS.showActionSheetWithOptions({
        title: next.title,
        options: [...next.choices.map((choice) => choice.selected ? `✓ ${choice.label}` : choice.label), "Avbryt"],
        cancelButtonIndex: next.choices.length,
        ...(destructive >= 0 ? { destructiveButtonIndex: destructive } : {}),
      }, (index) => next.choices[index]?.onSelect());
      return;
    }
    setMenu(next);
  }
  return { menu, open, close: () => setMenu(null) };
}

export function ChoiceMenu({ menu, onClose }: { menu: Menu | null; onClose: () => void }) {
  if (!menu) return null;
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Stäng meny" onPress={onClose} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={["bottom", "left", "right"]} style={styles.sheet} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.title}>{menu.title}</Text>
          <ScrollView keyboardShouldPersistTaps="handled">
            {menu.choices.map((choice) => (
              <Pressable
                key={choice.label}
                accessibilityRole={choice.selected !== undefined ? "radio" : "button"}
                accessibilityState={choice.selected !== undefined ? { selected: choice.selected } : undefined}
                onPress={() => { onClose(); choice.onSelect(); }}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Text style={[styles.label, choice.destructive && styles.destructive]}>{choice.label}</Text>
                {choice.selected && <Ionicons name="checkmark" size={22} color={colors.brandForeground} accessible={false} />}
              </Pressable>
            ))}
          </ScrollView>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Avbryt</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(36,39,34,0.35)" },
  sheet: { maxHeight: "85%", backgroundColor: colors.background, borderTopLeftRadius: radii.surface, borderTopRightRadius: radii.surface, padding: spacing.xl, gap: spacing.sm },
  title: { color: colors.brandForeground, fontSize: typography.section, fontWeight: "600", marginBottom: spacing.sm },
  row: { minHeight: touchTarget, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider, gap: spacing.md },
  label: { color: colors.text, fontSize: typography.body, flexShrink: 1 },
  destructive: { color: colors.destructive },
  pressed: { opacity: 0.65 },
  cancel: { minHeight: touchTarget, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceSubtle, borderRadius: radii.pill, padding: spacing.md, marginTop: spacing.sm },
  cancelText: { color: colors.brandForeground, fontSize: typography.body, fontWeight: "600" },
});
