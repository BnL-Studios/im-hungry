import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useInventoryItems } from "@/features/inventory/repository";
import { getHomeState } from "@/features/inventory/home-state";
import { Bob } from "@/ui/Bob";
import { DisplayText } from "@/ui/DisplayText";
import { PrimaryButton } from "@/ui/PrimaryButton";
import { colors, spacing, touchTarget, typography } from "@/ui/theme";

export default function Page() {
  const { data, error, updatedAt } = useInventoryItems();
  const state = getHomeState({ hasError: Boolean(error), hasLoaded: updatedAt !== undefined, ingredientCount: data.length });
  const { width } = useWindowDimensions();
  const bobSize = Math.min(232, Math.max(100, width - spacing.xl * 2));
  const title = state === "empty" ? "Vad har du hemma?" : state === "error" ? "Oj, något gick fel" : "Vad är du sugen på?";
  const pose = state === "empty" ? "emptyPantry" : state === "error" ? "worried" : "welcome";

  function openPantry() {
    router.navigate("/ingredients");
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <DisplayText variant="screen" style={styles.brand}>I'm Hungry!</DisplayText>
        <View style={styles.hero}>
          <View style={styles.greeting}>
            {state === "ready" && <DisplayText variant="screen" style={styles.center}>Hej!</DisplayText>}
            <DisplayText variant="display" style={styles.center}>{title}</DisplayText>
          </View>
          <Bob pose={pose} size={bobSize} />
          {state === "loading" ? (
            <View style={styles.status} accessibilityLiveRegion="polite">
              <ActivityIndicator color={colors.brandForeground} />
              <Text style={styles.description}>Läser dina råvaror…</Text>
            </View>
          ) : state === "error" ? (
            <View style={styles.status} accessibilityLiveRegion="polite">
              <Text style={styles.description}>Kunde inte läsa matförrådet.</Text>
              <PrimaryButton label="Visa råvaror" icon="arrow-forward" onPress={openPantry} />
            </View>
          ) : (
            <View style={styles.status}>
              {state === "empty" && <Text style={styles.description}>Vi behöver några råvaror för att komma igång.</Text>}
              <PrimaryButton
                label={state === "empty" ? "Lägg till råvara" : "Jag är hungrig!"}
                icon={state === "empty" ? "add" : "arrow-forward"}
                onPress={() => router.push(state === "empty" ? "/add-ingredient" : "/generate-recipe")}
              />
            </View>
          )}
          {state !== "error" && (
            <Pressable accessibilityRole="button" onPress={openPantry} style={({ pressed }) => [styles.pantry, pressed && styles.pressed]}>
              <Ionicons name="basket-outline" size={20} color={colors.textMuted} accessible={false} />
              <Text style={styles.pantryText}>
                Mina råvaror{state === "ready" ? ` · ${data.length}` : ""}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} accessible={false} />
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  page: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl, alignItems: "center" },
  brand: { textAlign: "center", fontSize: typography.section },
  hero: { flexGrow: 1, width: "100%", maxWidth: 480, justifyContent: "center", alignItems: "center", gap: spacing.xl, paddingVertical: spacing.xxl },
  greeting: { gap: spacing.xs, alignItems: "center" },
  center: { textAlign: "center" },
  status: { alignSelf: "stretch", gap: spacing.lg, alignItems: "center" },
  description: { color: colors.textMuted, fontSize: typography.body, textAlign: "center" },
  pantry: { minHeight: touchTarget, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingHorizontal: spacing.sm },
  pantryText: { color: colors.textMuted, fontSize: typography.metadata, flexShrink: 1, textAlign: "center" },
  pressed: { opacity: 0.7 },
});
