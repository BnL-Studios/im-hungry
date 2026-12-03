import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { colors, radii, spacing, touchTarget, typography } from "./theme";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Props = {
  label: string;
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>["name"];
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, icon, variant = "primary", disabled = false, loading = false, loadingLabel, accessibilityLabel, style }: Props) {
  const blocked = disabled || loading;
  const foreground = variant === "destructive" ? colors.destructive : colors.brandForeground;
  const background = variant === "primary" ? colors.actionPrimary : variant === "ghost" ? "transparent" : colors.surfaceSubtle;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (loading ? loadingLabel ?? label : label)}
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: disabled && !loading && variant === "primary" ? colors.disabled : pressed && variant === "primary" ? colors.actionPressed : background }, variant === "ghost" && styles.ghost, disabled && !loading && variant !== "primary" && styles.dimmed, pressed && variant !== "primary" && styles.pressed, style]}
    >
      <View style={styles.content}>
        {loading && <ActivityIndicator color={foreground} />}
        <Text style={[styles.label, { color: foreground }]}>{loading ? loadingLabel ?? label : label}</Text>
        {!loading && icon && <Ionicons name={icon} size={20} color={foreground} accessible={false} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 56, alignSelf: "stretch", alignItems: "center", justifyContent: "center", borderRadius: radii.pill, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  ghost: { minHeight: touchTarget },
  pressed: { opacity: 0.7 },
  dimmed: { opacity: 0.55 },
  content: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  label: { fontSize: typography.body, fontWeight: "600", flexShrink: 1, textAlign: "center" },
});
