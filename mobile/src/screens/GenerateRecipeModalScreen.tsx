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
import { Bob } from "@/components/Bob";
import { Button } from "@/components/ui";
import { useGenerateRecipe } from "@/features/recipes/useGenerateRecipe";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import { colors, fonts, space, type } from "@/theme";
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
          <NativeButton title="Stäng" disabled={loading} onPress={handleClose} />
        ),
        gestureEnabled: !loading,
      }} />
      {Platform.OS === "ios" && (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="xmark"
            accessibilityLabel="Stäng"
            disabled={loading}
            onPress={handleClose}
          >Stäng</Stack.Toolbar.Button>
        </Stack.Toolbar>
      )}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.hero}>
          <Bob
            variant={loading ? "thinking" : "recipe-ready"}
            size={128}
            accessibilityLabel={
              loading ? "Bob Le Chef tänker" : "Bob Le Chef är redo"
            }
          />
          <Text style={styles.title}>Vad är du sugen på?</Text>
          <Text style={styles.intro}>
            Bob hittar något gott att laga med det du har hemma.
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
          label={loading ? "Bob tänker…" : "Generera recept"}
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
    gap: space.xxl,
    maxWidth: 560,
    padding: space.xl,
    width: "100%",
  },
  hero: {
    alignItems: "center",
    gap: space.sm,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: type.screenTitle,
    color: colors.text,
    textAlign: "center",
  },
  intro: {
    maxWidth: 340,
    fontSize: type.body,
    lineHeight: 24,
    color: colors.textMuted,
    textAlign: "center",
  },
  error: {
    color: colors.destructive,
    fontSize: type.meta,
    lineHeight: 20,
  },
  footer: {
    backgroundColor: colors.background,
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.xl,
  },
});
