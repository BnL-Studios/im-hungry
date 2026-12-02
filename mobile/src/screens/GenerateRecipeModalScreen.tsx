import { router, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import {
  CRAVINGS, CUISINES, COOKING_TIME_OPTIONS, MEAL_TYPES, COMPLEXITIES,
  MIN_SERVINGS, MAX_SERVINGS,
  type Craving, type Cuisine, type MealType, type CookingComplexity,
} from "../../../shared/recipe-contract";
import {
  ActivityIndicator,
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

const cuisineLabels: Record<Cuisine, string> = {
  swedish: "Svenskt",
  italian: "Italienskt",
  french: "Franskt",
  greek: "Grekiskt",
  mexican: "Mexikanskt",
  indian: "Indiskt",
  thai: "Thailändskt",
  japanese: "Japanskt",
  chinese: "Kinesiskt",
  korean: "Koreanskt",
  "middle-eastern": "Mellanöstern",
};

const mealLabels: Record<MealType, string> = {
  breakfast: "Frukost", brunch: "Brunch", lunch: "Lunch",
  dinner: "Middag", snack: "Mellanmål", dessert: "Efterrätt",
};

const complexityLabels: Record<CookingComplexity, string> = {
  effortless: "Minimal ansträngning", simple: "Enkelt",
  moderate: "Medel", challenging: "Utmanande",
};

type Choice = { label: string; select: () => void };
type ChoicePicker = { title: string; choices: Choice[] };

export default function GenerateRecipeModalScreen() {
  const { generate, loading, error } = useGenerateRecipe();
  const [cravings, setCravings] = useState<Craving[]>([]);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [cuisinePickerOpen, setCuisinePickerOpen] = useState(false);
  const [maxCookingTime, setMaxCookingTime] = useState<number>();
  const [servings, setServings] = useState<number>(MIN_SERVINGS);
  const [mealType, setMealType] = useState<MealType>();
  const [complexity, setComplexity] = useState<CookingComplexity>();
  const [choicePicker, setChoicePicker] = useState<ChoicePicker | null>(null);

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
    setCuisines(current => enabled
      ? current.includes(cuisine) ? current : [...current, cuisine]
      : current.filter(item => item !== cuisine));
  }

  function toggleCraving(craving: Craving) {
    setCravings(current =>
      current.includes(craving)
        ? current.filter(item => item !== craving)
        : [...current, craving],
    );
  }

  async function handleGenerate() {
    if (await generate({ cravings, cuisines, maxCookingTime, servings, mealType, complexity })) {
      router.replace("/recipe");
    }
  }

  function handleClose() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerTransparent: false,
          headerBackVisible: Platform.OS === "web",
          gestureEnabled: !loading,
        }}
      />
      {Platform.OS !== "web" && (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon={Platform.OS === "ios" ? "xmark" : undefined}
            accessibilityLabel="Stäng"
            disabled={loading}
            onPress={handleClose}
          >
            Stäng
          </Stack.Toolbar.Button>
        </Stack.Toolbar>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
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
              onPress={() => setServings(value => Math.max(MIN_SERVINGS, value - 1))} />
            <Button title="+" accessibilityLabel="Öka antal portioner" disabled={loading || servings >= MAX_SERVINGS}
              onPress={() => setServings(value => Math.min(MAX_SERVINGS, value + 1))} />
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

        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      </ScrollView>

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
            {CUISINES.map(cuisine => (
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
