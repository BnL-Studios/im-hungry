import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { colors, radii, spacing, typography } from "./theme";

type Props = {
  label: string;
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>["name"];
  disabled?: boolean;
  loading?: boolean;
};

export function PrimaryButton({ label, onPress, icon, disabled = false, loading = false }: Props) {
  const blocked = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={styles.content}>
        {loading && <ActivityIndicator color={colors.brandForeground} />}
        <Text style={styles.label}>{label}</Text>
        {!loading && icon && <Ionicons name={icon} size={20} color={colors.brandForeground} accessible={false} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.actionPrimary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  pressed: { backgroundColor: colors.actionPressed },
  disabled: { backgroundColor: colors.disabled },
  content: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  label: { fontSize: typography.body, fontWeight: "600", color: colors.brandForeground, flexShrink: 1, textAlign: "center" },
});
