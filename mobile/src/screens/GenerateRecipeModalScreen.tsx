import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import { CRAVINGS, type Craving } from "../../../shared/recipe-contract";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useGenerateRecipe } from "@/features/recipes/useGenerateRecipe";

const cravingOptions: Record<Craving, {
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
}> = {
  comforting: { label: "Värmande", icon: "cafe-outline" },
  fresh: { label: "Fräscht", icon: "leaf-outline" },
  hearty: { label: "Mättande", icon: "restaurant-outline" },
  light: { label: "Lätt", icon: "nutrition-outline" },
  indulgent: { label: "Lyxigt", icon: "pizza-outline" },
  spicy: { label: "Starkt", icon: "flame-outline" },
  sweet: { label: "Sött", icon: "ice-cream-outline" },
  adventurous: { label: "Äventyrligt", icon: "compass-outline" },
};

export default function GenerateRecipeModalScreen() {
  const { generate, loading, error } = useGenerateRecipe();
  const [cravings, setCravings] = useState<Craving[]>([]);

  function toggleCraving(craving: Craving) {
    setCravings(current =>
      current.includes(craving)
        ? current.filter(item => item !== craving)
        : [...current, craving],
    );
  }

  async function handleGenerate() {
    if (await generate({ cravings })) router.replace("/recipe");
  }

  function handleClose() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Generera recept</Text>
        <Pressable
          accessibilityLabel="Stäng"
          accessibilityRole="button"
          disabled={loading}
          onPress={handleClose}
          style={({ pressed }) => [styles.close, pressed ? styles.pressed : null]}
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
          Hitta något gott att laga med det du har hemma.
        </Text>

        <View style={styles.preferences}>
          <Text style={styles.sectionTitle}>Vad är du sugen på?</Text>
          <Text style={styles.hint}>Välj ett eller flera alternativ.</Text>
          <View style={styles.cravingGrid}>
            {([...CRAVINGS, "surprise"] as const).map(craving => {
              const surprise = craving === "surprise";
              const selected = surprise ? cravings.length === 0 : cravings.includes(craving);
              const option = surprise
                ? { label: "Överraska mig", icon: "shuffle-outline" as const }
                : cravingOptions[craving];

              return (
                <Pressable
                  key={craving}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected, disabled: loading }}
                  disabled={loading}
                  onPress={() => surprise ? setCravings([]) : toggleCraving(craving)}
                  style={({ pressed }) => [
                    styles.cravingCard,
                    selected && styles.cravingSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons name={option.icon} size={26} color={selected ? "#1769B4" : "#64748b"} />
                  <Text style={[styles.cravingLabel, selected && styles.cravingLabelSelected]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  heading: { fontSize: 24, fontWeight: "bold" },
  close: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  closeText: { fontSize: 20, color: "#475569" },
  content: { padding: 24, gap: 16 },
  intro: { fontSize: 16, color: "#334155" },
  preferences: { gap: 8 },
  sectionTitle: { fontSize: 20, fontWeight: "600", color: "#0f172a" },
  hint: { fontSize: 14, color: "#64748b" },
  cravingGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10, marginTop: 4 },
  cravingCard: {
    width: "31.5%",
    minHeight: 92,
    paddingHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  cravingSelected: { borderColor: "#208AEF", backgroundColor: "#EAF4FF" },
  cravingLabel: { fontSize: 13, fontWeight: "500", textAlign: "center", color: "#334155" },
  cravingLabelSelected: { color: "#1769B4", fontWeight: "600" },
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
