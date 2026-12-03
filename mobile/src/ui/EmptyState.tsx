import { StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";
import { Bob, type BobPose } from "./Bob";
import { Button } from "./Button";
import { DisplayText } from "./DisplayText";
import { colors, spacing, typography } from "./theme";

type Props = { title: string; description: string; pose?: BobPose; actionLabel?: string; onAction?: () => void; children?: ReactNode };
export function EmptyState({ title, description, pose = "no-results", actionLabel, onAction, children }: Props) {
  return <View style={styles.container}>
    <Bob pose={pose} size={150} />
    <DisplayText style={styles.title}>{title}</DisplayText>
    <Text style={styles.description}>{description}</Text>
    {children}
    {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} />}
  </View>;
}
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, paddingHorizontal: spacing.xl, paddingVertical: spacing.xxl },
  title: { fontSize: typography.screen, textAlign: "center" },
  description: { fontSize: typography.body, lineHeight: 24, textAlign: "center", color: colors.textMuted },
});
