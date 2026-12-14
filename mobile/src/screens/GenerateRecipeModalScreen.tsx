import { router, Stack } from "expo-router";
import { useState } from "react";
import {
  Button as NativeButton,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { DEFAULT_PREFERENCES } from "../../../shared/recipe-contract";
import { Bob } from "@/ui/Bob";
import { Button } from "@/ui/Button";
import { useGenerateRecipe } from "@/features/recipes/useGenerateRecipe";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import { colors, spacing, typography } from "@/ui/theme";
import { DisplayText } from "@/ui/DisplayText";
import RecipePreferencesForm from "./RecipePreferencesForm";

export default function GenerateRecipeModalScreen() {
  const { generate, loading, error } = useGenerateRecipe();
  const { history } = useRecipeContext();
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

  async function handleGenerate() {
    if (await generate(preferences, history)) router.replace("/recipe");
  }

  function handleClose() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{
        headerTransparent: false,
        headerBackVisible: false,
        headerRight: Platform.OS === "ios" ? undefined : () => (
          <NativeButton title="Close" disabled={loading} onPress={handleClose} />
        ),
        gestureEnabled: !loading,
      }} />
      {Platform.OS === "ios" && (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="xmark"
            accessibilityLabel="Close"
            disabled={loading}
            onPress={handleClose}
          >Close</Stack.Toolbar.Button>
        </Stack.Toolbar>
      )}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.hero}>
          <Bob
            pose={loading ? "thinking" : "recipe-ready"}
            size={128}
            accessibilityLabel={
              loading ? "Bob Le Chef is thinking" : "Bob Le Chef is ready"
            }
          />
          <DisplayText style={styles.title}>What are you craving?</DisplayText>
          <Text style={styles.intro}>
            Bob will find something delicious to make with what you have on hand.
          </Text>
        </View>

        <RecipePreferencesForm
          disabled={loading}
          onChange={setPreferences}
          value={preferences}
        />

        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={loading ? "Bob is thinking…" : "Generate recipe"}
          onPress={() => void handleGenerate()}
          disabled={loading}
          loading={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    alignSelf: "center",
    gap: spacing.xxl,
    maxWidth: 560,
    padding: spacing.xl,
    width: "100%",
  },
  hero: {
    alignItems: "center",
    gap: spacing.sm,
  },
  title: {
    fontSize: typography.screen,
    color: colors.text,
    textAlign: "center",
  },
  intro: {
    maxWidth: 340,
    fontSize: typography.body,
    lineHeight: 24,
    color: colors.textMuted,
    textAlign: "center",
  },
  error: {
    color: colors.destructive,
    fontSize: typography.metadata,
    lineHeight: 20,
  },
  footer: {
    backgroundColor: colors.background,
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
});
