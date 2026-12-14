import { router } from "expo-router";
import { useRef } from "react";
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from "react-native";
import { Bob } from "@/ui/Bob";
import { Button } from "@/ui/Button";
import { EmptyState } from "@/ui/EmptyState";
import { useGenerateRecipe } from "@/features/recipes/useGenerateRecipe";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import { toRecipeView } from "@/features/recipes/view-model";
import { colors, radii, spacing, typography } from "@/ui/theme";
import { DisplayText } from "@/ui/DisplayText";

/** Recipe mode: Bob's suggestion with the choices "Let's make this!" and a new suggestion. */
export default function GeneratedRecipeScreen() {
  const { result, history } = useRecipeContext();
  const view = toRecipeView(result);
  const { generate, loading, error } = useGenerateRecipe();
  const scrollRef = useRef<ScrollViewInstance>(null);

  async function handleNewSuggestion() {
    if (!result) return;
    if (await generate(result.preferences, history)) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  }

  if (!view) {
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          pose="no-results"
          title="No recipe to show yet"
          description="Generate a recipe from the ingredients in your pantry first."
          actionLabel="Generate recipe"
          onAction={() => router.replace("/generate-recipe")}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.page}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.hero}>
          <Bob
            pose={loading ? "thinking" : "recipe-ready"}
            size={132}
            accessibilityLabel={
              loading ? "Bob Le Chef is thinking" : "Bob Le Chef has a suggestion"
            }
          />
          <Text style={styles.eyebrow}>Bob Le Chef suggests</Text>
          <DisplayText style={styles.title}>{view.title}</DisplayText>
          <Text style={styles.meta}>⏱ {view.timeMinutes} min</Text>
          {view.summary ? (
            <Text style={styles.summary}>{view.summary}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          <View style={styles.list}>
            {view.ingredients.map(({ id, text }) => (
              <View key={id} style={styles.ingredientRow}>
                <View style={styles.dot} />
                <Text style={styles.ingredientText}>{text}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          <View style={styles.list}>
            {view.steps.map((step, index) => (
              <Text key={index} style={styles.step}>
                {step}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Button
          label="Let's make this!"
          disabled={loading}
          onPress={() => router.push("/cook")}
        />

        <Button
          label="Give me another suggestion"
          variant="secondary"
          loading={loading}
          loadingLabel="Bob is thinking of a new suggestion…"
          onPress={() => void handleNewSuggestion()}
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
  page: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xxl,
  },
  hero: {
    alignItems: "center",
    gap: spacing.sm,
  },
  eyebrow: {
    marginTop: spacing.sm,
    fontSize: typography.metadata,
    color: colors.textMuted,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: typography.screen,
    color: colors.text,
    textAlign: "center",
    lineHeight: 36,
  },
  meta: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.brandForeground,
  },
  summary: {
    fontSize: typography.metadata,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontWeight: "600",
    fontSize: typography.section,
    color: colors.text,
  },
  list: {
    gap: spacing.sm,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  dot: {
    width: 8,
    height: 8,
    marginTop: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.actionPrimary,
  },
  ingredientText: {
    flex: 1,
    fontSize: typography.body,
    color: colors.text,
    lineHeight: 24,
  },
  step: {
    fontSize: typography.body,
    color: colors.text,
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  error: {
    color: colors.destructive,
    fontSize: typography.metadata,
    lineHeight: 20,
  },
});
