import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import type { ReactNode } from "react";
import { Bob, type BobVariant } from "@/components/Bob";
import { colors, fonts, radius, space, type } from "@/theme";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const spinnerColor: Record<ButtonVariant, string> = {
  primary: colors.brandForeground,
  secondary: colors.brandForeground,
  ghost: colors.brandForeground,
  destructive: colors.destructive,
};

/** Enhetlig knapp enligt Fresh Kitchen: lime primär, diskret sekundär. */
export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  loadingLabel,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        buttonStyles[variant],
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <>
          <ActivityIndicator color={spinnerColor[variant]} />
          {loadingLabel ? (
            <Text style={[styles.label, labelStyles[variant]]}>{loadingLabel}</Text>
          ) : null}
        </>
      ) : (
        <Text style={[styles.label, labelStyles[variant]]}>{label}</Text>
      )}
    </Pressable>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  variant?: BobVariant;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

/** Bob-ledd tomvy som används för tomma listor, fel och saknade recept. */
export function EmptyState({
  title,
  description,
  variant = "no-results",
  actionLabel,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Bob variant={variant} size={150} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{description}</Text>
      {children}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} />
      ) : null}
    </View>
  );
}

interface SectionTitleProps {
  children: ReactNode;
}

export function SectionTitle({ children }: SectionTitleProps) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: space.sm,
  },
  label: {
    fontFamily: fonts.headingMedium,
    fontSize: type.body,
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.55,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.xl,
    paddingVertical: space.xxl,
    gap: space.md,
  },
  emptyTitle: {
    fontFamily: fonts.heading,
    fontSize: type.screenTitle - 4,
    color: colors.text,
    textAlign: "center",
  },
  emptyText: {
    fontSize: type.body,
    lineHeight: 24,
    color: colors.textMuted,
    textAlign: "center",
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: type.sectionTitle,
    color: colors.text,
  },
});

const buttonStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.actionPrimary,
  },
  secondary: {
    backgroundColor: colors.surfaceSubtle,
  },
  ghost: {
    backgroundColor: "transparent",
    minHeight: 44,
  },
  destructive: {
    backgroundColor: colors.surfaceSubtle,
  },
});

const labelStyles = StyleSheet.create({
  primary: {
    color: colors.brandForeground,
  },
  secondary: {
    color: colors.brandForeground,
  },
  ghost: {
    color: colors.brandForeground,
    fontSize: type.list,
  },
  destructive: {
    color: colors.destructive,
  },
});
