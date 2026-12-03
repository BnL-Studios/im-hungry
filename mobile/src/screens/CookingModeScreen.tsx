import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Bob } from "@/components/Bob";
import { Button, EmptyState } from "@/components/ui";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import {
  nextStep,
  previousStep,
  stepState,
  toCookingView,
} from "@/features/recipes/cooking";
import { colors, fonts, radius, space, type } from "@/theme";

/** Matlagningsläge: ett steg i taget med Bob som sällskap. */
export default function CookingModeScreen() {
  const { result } = useRecipeContext();
  const view = toCookingView(result);
  const [index, setIndex] = useState(0);

  if (!view) {
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          variant="empty-pantry"
          title="Inget att laga ännu"
          description="Välj ett receptförslag först, så guidar Bob dig genom stegen."
          actionLabel="Till receptet"
          onAction={() => router.back()}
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
          variant="cooking"
          size={104}
          accessibilityLabel="Bob Le Chef lagar mat"
        />
        <Text style={styles.eyebrow}>Vi lagar</Text>
        <Text style={styles.title}>{view.title}</Text>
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
        Steg {state.current} av {state.total}
      </Text>

      {view.ingredients.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.ingredientScroll}
          contentContainerStyle={styles.ingredientStrip}
          accessibilityLabel="Ingredienser med mängder"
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
            label="Tillbaka"
            variant="secondary"
            onPress={() => setIndex(previousStep(index))}
            style={styles.footerButton}
          />
        ) : null}

        <Button
          label={isLast ? "Klart!" : "Nästa steg"}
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
    gap: space.xs,
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
  },
  eyebrow: {
    fontFamily: fonts.headingMedium,
    fontSize: type.meta,
    color: colors.textMuted,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: type.sectionTitle,
    color: colors.text,
    textAlign: "center",
  },
  meta: {
    fontSize: type.meta,
    fontWeight: "600",
    color: colors.brandForeground,
  },
  progressTrack: {
    marginHorizontal: space.xl,
    marginTop: space.lg,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.actionPrimary,
  },
  stepCount: {
    marginTop: space.sm,
    marginHorizontal: space.xl,
    fontSize: type.meta,
    fontWeight: "600",
    color: colors.textMuted,
  },
  ingredientScroll: {
    flexGrow: 0,
    marginTop: space.md,
  },
  ingredientStrip: {
    gap: space.sm,
    paddingHorizontal: space.xl,
  },
  ingredientChip: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  ingredientChipText: {
    fontSize: type.meta,
    fontWeight: "600",
    color: colors.text,
  },
  stepPage: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: space.xl,
    paddingVertical: space.xl,
  },
  step: {
    fontFamily: fonts.heading,
    fontSize: 28,
    lineHeight: 38,
    color: colors.text,
  },
  footer: {
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.xl,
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
