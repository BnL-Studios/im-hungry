import { StyleSheet } from "react-native";
import { colors, radii, spacing, touchTarget, typography } from "./theme";

export const formStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { alignSelf: "center", width: "100%", maxWidth: 520, padding: spacing.xl, gap: spacing.xl },
  field: { gap: spacing.sm },
  label: { color: colors.brandForeground, fontSize: typography.body, fontWeight: "600" },
  input: { minHeight: 52, backgroundColor: colors.surface, borderColor: colors.divider, borderWidth: 1, borderRadius: radii.field, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, fontSize: 18, color: colors.text },
  focused: { borderColor: colors.brandForeground },
  invalid: { borderColor: colors.destructive },
  error: { color: colors.destructive, fontSize: typography.metadata },
  muted: { color: colors.textMuted, fontSize: typography.body, textAlign: "center" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md },
  pressed: { opacity: 0.7 },
  iconButton: { minWidth: touchTarget, minHeight: touchTarget, backgroundColor: colors.surfaceSubtle, borderRadius: radii.pill, alignItems: "center", justifyContent: "center" },
});
