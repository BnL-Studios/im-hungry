import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Bob } from "@/ui/Bob";
import { Button } from "@/ui/Button";
import { EmptyState } from "@/ui/EmptyState";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import {
  nextStep,
  previousStep,
  stepState,
  toCookingView,
} from "@/features/recipes/cooking";
import { colors, radii, spacing, typography } from "@/ui/theme";
import { DisplayText } from "@/ui/DisplayText";

/** Cooking mode: one step at a time with Bob by your side. */
export default function CookingModeScreen() {
  const { result } = useRecipeContext();
  const view = toCookingView(result);
  const [index, setIndex] = useState(0);

  if (!view) {
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          pose="emptyPantry"
          title="Nothing to cook yet"
          description="Pick a recipe suggestion first, and Bob will guide you through the steps."
          actionLabel="Back to recipe"
          onAction={() => { if (router.canGoBack()) router.back(); else router.replace("/recipe"); }}
        />
      </View>
    );
  }

  const state = stepState(index, view.steps.length);
  const isLast = state.isLast;

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <Bob
          pose="cooking"
          size={104}
          accessibilityLabel="Bob Le Chef is cooking"
        />
        <Text style={styles.eyebrow}>We’re making</Text>
        <DisplayText style={styles.title}>{view.title}</DisplayText>
        <Text style={styles.meta}>⏱ {view.timeMinutes} min</Text>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: state.total, now: state.current }}
        style={styles.progressTrack}
      >
        <View
          style={[
            styles.progressFill,
            { width: `${(state.current / state.total) * 100}%` },
          ]}
        />
      </View>
      <Text style={styles.stepCount}>
        Step {state.current} of {state.total}
      </Text>

      {view.ingredients.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.ingredientScroll}
          contentContainerStyle={styles.ingredientStrip}
          accessibilityLabel="Ingredients with quantities"
        >
          {view.ingredients.map(({ id, text }) => (
            <View key={id} style={styles.ingredientChip}>
              <Text style={styles.ingredientChipText}>{text}</Text>
            </View>
          ))}
        </ScrollView>
      ) : null}

      <ScrollView contentContainerStyle={styles.stepPage}>
        <Text style={styles.step}>{view.steps[index]}</Text>
      </ScrollView>

      <View style={styles.footer}>
        {!state.isFirst ? (
          <Button
            label="Back"
            variant="secondary"
            onPress={() => setIndex(previousStep(index))}
            style={styles.footerButton}
          />
        ) : null}

        <Button
          label={isLast ? "Done!" : "Next step"}
          onPress={() =>
            isLast ? router.back() : setIndex(nextStep(index, state.total))
          }
          style={styles.grow}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  eyebrow: {
    fontSize: typography.metadata,
    color: colors.textMuted,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: typography.section,
    color: colors.text,
    textAlign: "center",
  },
  meta: {
    fontSize: typography.metadata,
    fontWeight: "600",
    color: colors.brandForeground,
  },
  progressTrack: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radii.pill,
    backgroundColor: colors.actionPrimary,
  },
  stepCount: {
    marginTop: spacing.sm,
    marginHorizontal: spacing.xl,
    fontSize: typography.metadata,
    fontWeight: "600",
    color: colors.textMuted,
  },
  ingredientScroll: {
    flexGrow: 0,
    marginTop: spacing.md,
  },
  ingredientStrip: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  ingredientChip: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ingredientChipText: {
    fontSize: typography.metadata,
    fontWeight: "600",
    color: colors.text,
  },
  stepPage: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
  step: {
    fontSize: 28,
    lineHeight: 38,
    color: colors.text,
  },
  footer: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
    backgroundColor: colors.background,
  },
  footerButton: {
    flexShrink: 1,
  },
  grow: {
    flex: 1,
  },
});
