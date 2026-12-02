import { router, Stack } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Button,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { DEFAULT_PREFERENCES } from "../../../shared/recipe-contract";
import { useGenerateRecipe } from "@/features/recipes/useGenerateRecipe";
import RecipePreferencesForm from "./RecipePreferencesForm";

export default function GenerateRecipeModalScreen() {
  const { generate, loading, error } = useGenerateRecipe();
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

  async function handleGenerate() {
    if (await generate(preferences)) router.replace("/recipe");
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
          <Button title="Stäng" disabled={loading} onPress={handleClose} />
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
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
          Hitta något gott att laga med det du har hemma.
        </Text>

        <RecipePreferencesForm
          disabled={loading}
          onChange={setPreferences}
          value={preferences}
        />

        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityLabel="Generera recept"
          accessibilityRole="button"
          disabled={loading}
          onPress={() => void handleGenerate()}
          style={({ pressed }) => [styles.primary, pressed ? styles.pressed : null]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryText}>Generera recept</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scroll: { flex: 1 },
  content: { padding: 24, gap: 16 },
  intro: { fontSize: 16, color: "#334155" },
  error: { color: "#b91c1c" },
  footer: { padding: 24, paddingTop: 12 },
  primary: {
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: "#208AEF",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  pressed: { opacity: 0.7 },
});
