import { router } from "expo-router";
import { useRef } from "react";
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from "react-native";
import { Bob } from "@/components/Bob";
import { Button, EmptyState } from "@/components/ui";
import { useGenerateRecipe } from "@/features/recipes/useGenerateRecipe";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import { toRecipeView } from "@/features/recipes/view-model";
import { colors, fonts, radius, space, type } from "@/theme";

/** Receptläge: Bobs förslag med valen "Vi lagar detta!" och ett nytt förslag. */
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
          variant="no-results"
          title="Inget recept att visa ännu"
          description="Generera ett recept från råvarorna i ditt förråd först."
          actionLabel="Generera recept"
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
            variant={loading ? "thinking" : "recipe-ready"}
            size={132}
            accessibilityLabel={
              loading ? "Bob Le Chef tänker" : "Bob Le Chef har ett förslag"
            }
          />
          <Text style={styles.eyebrow}>Bob Le Chef föreslår</Text>
          <Text style={styles.title}>{view.title}</Text>
          <Text style={styles.meta}>⏱ {view.timeMinutes} min</Text>
          {view.summary ? (
            <Text style={styles.summary}>{view.summary}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredienser</Text>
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
          <Text style={styles.sectionTitle}>Tillagning</Text>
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
          label="Vi lagar detta!"
          onPress={() => router.push("./cook")}
        />

        <Button
          label="Ge mig ett nytt förslag"
          variant="secondary"
          loading={loading}
          loadingLabel="Bob tänker på ett nytt förslag…"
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
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.xxl,
    gap: space.xxl,
  },
  hero: {
    alignItems: "center",
    gap: space.sm,
  },
  eyebrow: {
    marginTop: space.sm,
    fontFamily: fonts.headingMedium,
    fontSize: type.meta,
    color: colors.textMuted,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: type.screenTitle,
    color: colors.text,
    textAlign: "center",
    lineHeight: 36,
  },
  meta: {
    fontSize: type.body,
    fontWeight: "600",
    color: colors.brandForeground,
  },
  summary: {
    fontSize: type.meta,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  section: {
    gap: space.md,
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: type.sectionTitle,
    color: colors.text,
  },
  list: {
    gap: space.sm,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: space.md,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  dot: {
    width: 8,
    height: 8,
    marginTop: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.actionPrimary,
  },
  ingredientText: {
    flex: 1,
    fontSize: type.list,
    color: colors.text,
    lineHeight: 24,
  },
  step: {
    fontSize: type.list,
    color: colors.text,
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  error: {
    color: colors.destructive,
    fontSize: type.meta,
    lineHeight: 20,
  },
});
