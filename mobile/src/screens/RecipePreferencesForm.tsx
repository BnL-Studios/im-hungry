import { Ionicons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import { cravingLabels, cuisineLabels, mealLabels, complexityLabels } from "@/features/recipes/preferences";
import {
  CRAVINGS, CUISINES, COOKING_TIME_OPTIONS, MEAL_TYPES, COMPLEXITIES,
  MIN_SERVINGS, MAX_SERVINGS,
  type Craving, type Cuisine, type RecipePreferences,
} from "../../../shared/recipe-contract";
import {
  ActionSheetIOS,
  Button,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

const cravingOptions: Record<Craving, {
  icon: ComponentProps<typeof Ionicons>["name"];
}> = {
  comforting: { icon: "cafe-outline" },
  fresh: { icon: "leaf-outline" },
  hearty: { icon: "restaurant-outline" },
  light: { icon: "nutrition-outline" },
  indulgent: { icon: "pizza-outline" },
  spicy: { icon: "flame-outline" },
  sweet: { icon: "ice-cream-outline" },
  adventurous: { icon: "compass-outline" },
};

type Choice = { label: string; select: () => void };
type ChoicePicker = { title: string; choices: Choice[] };

interface Props {
  value: RecipePreferences;
  onChange: (preferences: RecipePreferences) => void;
  disabled?: boolean;
}

export default function RecipePreferencesForm({ value, onChange, disabled: loading = false }: Props) {
  const cravings = value.cravings ?? [];
  const cuisines = value.cuisines ?? [];
  const { maxCookingTime, mealType, complexity } = value;
  const servings = value.servings ?? MIN_SERVINGS;
  const [cuisinePickerOpen, setCuisinePickerOpen] = useState(false);
  const [choicePicker, setChoicePicker] = useState<ChoicePicker | null>(null);

  function setCravings(next: Craving[]) { onChange({ ...value, cravings: next }); }
  function setCuisines(next: Cuisine[]) { onChange({ ...value, cuisines: next }); }
  function setMaxCookingTime(next?: number) {
    const preferences = { ...value };
    if (next === undefined) delete preferences.maxCookingTime;
    else preferences.maxCookingTime = next;
    onChange(preferences);
  }
  function setServings(next: number) { onChange({ ...value, servings: next }); }
  function setMealType(next: RecipePreferences["mealType"]) {
    const preferences = { ...value };
    if (next === undefined) delete preferences.mealType;
    else preferences.mealType = next;
    onChange(preferences);
  }
  function setComplexity(next: RecipePreferences["complexity"]) {
    const preferences = { ...value };
    if (next === undefined) delete preferences.complexity;
    else preferences.complexity = next;
    onChange(preferences);
  }

  function choose(title: string, choices: Choice[]) {
    if (loading) return;
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions({
        title,
        options: [...choices.map(choice => choice.label), "Avbryt"],
        cancelButtonIndex: choices.length,
      }, index => choices[index]?.select());
    } else {
      setChoicePicker({ title, choices });
    }
  }

  function toggleCuisine(cuisine: Cuisine, enabled: boolean) {
    setCuisines(enabled ? [...new Set([...cuisines, cuisine])] : cuisines.filter(item => item !== cuisine));
  }

  function toggleCraving(craving: Craving) {
    setCravings(cravings.includes(craving) ? cravings.filter(item => item !== craving) : [...cravings, craving]);
  }

  return (
    <View style={styles.preferences}>
        <View style={styles.preferences}>
          <Text style={styles.sectionTitle}>Vad är du sugen på?</Text>
          <Text style={styles.hint}>Välj ett eller flera alternativ.</Text>
          <View style={styles.cravingGrid}>
            {([...CRAVINGS, "surprise"] as const).map(craving => {
              const surprise = craving === "surprise";
              const selected = surprise ? cravings.length === 0 : cravings.includes(craving);
              const option = surprise
                ? { label: "Överraska mig", icon: "shuffle-outline" as const }
                : { label: cravingLabels[craving], icon: cravingOptions[craving].icon };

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

        <View style={styles.preferences}>
          <Text style={styles.sectionTitle}>Anpassa receptet</Text>
          <Text>Kök: {cuisines.length ? cuisines.map(cuisine => cuisineLabels[cuisine]).join(", ") : "Alla"}</Text>
          <Button title="Välj kök" disabled={loading} onPress={() => setCuisinePickerOpen(true)} />

          <Text>Maximal tillagningstid: {maxCookingTime === undefined ? "Ingen gräns" : `${maxCookingTime} min`}</Text>
          <Button title="Välj tillagningstid" disabled={loading} onPress={() => choose("Maximal tillagningstid", [
            { label: "Ingen gräns", select: () => setMaxCookingTime(undefined) },
            ...COOKING_TIME_OPTIONS.map(minutes => ({
              label: `${minutes} min`, select: () => setMaxCookingTime(minutes),
            })),
          ])} />

          <View style={styles.cuisineRow}>
            <Text accessibilityLiveRegion="polite">Portioner: {servings}</Text>
            <Button title="−" accessibilityLabel="Minska antal portioner" disabled={loading || servings <= MIN_SERVINGS}
              onPress={() => setServings(Math.max(MIN_SERVINGS, servings - 1))} />
            <Button title="+" accessibilityLabel="Öka antal portioner" disabled={loading || servings >= MAX_SERVINGS}
              onPress={() => setServings(Math.min(MAX_SERVINGS, servings + 1))} />
          </View>

          <Text>Måltid: {mealType ? mealLabels[mealType] : "Alla"}</Text>
          <Button title="Välj måltid" disabled={loading} onPress={() => choose("Måltid", [
            { label: "Alla", select: () => setMealType(undefined) },
            ...MEAL_TYPES.map(type => ({ label: mealLabels[type], select: () => setMealType(type) })),
          ])} />

          <Text>Svårighetsgrad: {complexity ? complexityLabels[complexity] : "Alla"}</Text>
          <Button title="Välj svårighetsgrad" disabled={loading} onPress={() => choose("Svårighetsgrad", [
            { label: "Alla", select: () => setComplexity(undefined) },
            ...COMPLEXITIES.map(level => ({ label: complexityLabels[level], select: () => setComplexity(level) })),
          ])} />
        </View>

      <Modal
        visible={cuisinePickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCuisinePickerOpen(false)}
      >
        <View style={styles.container}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
            <Text style={styles.sectionTitle}>Välj kök</Text>
            <Text style={styles.hint}>Välj ett eller flera kök. Inga val betyder alla.</Text>
            <Button title="Rensa val" disabled={cuisines.length === 0} onPress={() => setCuisines([])} />
            {CUISINES.filter(cuisine => cuisine !== "asian").map(cuisine => (
              <View key={cuisine} style={styles.cuisineRow}>
                <Text>{cuisineLabels[cuisine]}</Text>
                <Switch
                  accessibilityLabel={cuisineLabels[cuisine]}
                  value={cuisines.includes(cuisine)}
                  onValueChange={enabled => toggleCuisine(cuisine, enabled)}
                />
              </View>
            ))}
          </ScrollView>
          <View style={styles.footer}>
            <Button title="Klar" onPress={() => setCuisinePickerOpen(false)} />
          </View>
        </View>
      </Modal>

      <Modal
        visible={choicePicker !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setChoicePicker(null)}
      >
        <View style={styles.container}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            <Text style={styles.sectionTitle}>{choicePicker?.title}</Text>
            {choicePicker?.choices.map(choice => (
              <Button key={choice.label} title={choice.label} onPress={() => {
                choice.select();
                setChoicePicker(null);
              }} />
            ))}
            <Button title="Avbryt" onPress={() => setChoicePicker(null)} />
          </ScrollView>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scroll: { flex: 1 },
  content: { padding: 24, gap: 16 },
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
  cuisineRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  footer: { padding: 24, paddingTop: 12 },
  pressed: { opacity: 0.7 },
});
