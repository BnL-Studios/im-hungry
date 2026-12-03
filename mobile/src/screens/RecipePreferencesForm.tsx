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
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui";
import { colors, fonts, radius, space, type } from "@/theme";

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

type Choice = { label: string; select: () => void; selected?: boolean };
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
  const insets = useSafeAreaInsets();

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
      <View style={styles.section}>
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
                accessibilityRole="checkbox"
                accessibilityLabel={option.label}
                accessibilityState={{ checked: selected, disabled: loading }}
                disabled={loading}
                onPress={() => surprise ? setCravings([]) : toggleCraving(craving)}
                style={({ pressed }) => [
                  styles.cravingCard,
                  selected ? styles.cravingSelected : null,
                  pressed ? styles.pressed : null,
                ]}
              >
                {selected ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.brandForeground}
                    style={styles.cravingCheck}
                  />
                ) : null}
                <Ionicons
                  name={option.icon}
                  size={26}
                  color={selected ? colors.brandForeground : colors.textMuted}
                />
                <Text
                  style={[
                    styles.cravingLabel,
                    selected ? styles.cravingLabelSelected : null,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Anpassa receptet</Text>

        <View style={styles.group}>
          <Pressable
            accessibilityLabel={`Kök: ${cuisines.length ? cuisines.map(cuisine => cuisineLabels[cuisine]).join(", ") : "Alla"}`}
            accessibilityRole="button"
            disabled={loading}
            onPress={() => setCuisinePickerOpen(true)}
            style={({ pressed }) => [
              styles.row,
              pressed && !loading ? styles.pressed : null,
            ]}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Kök</Text>
              <Text style={styles.rowValue}>
                {cuisines.length ? cuisines.map(cuisine => cuisineLabels[cuisine]).join(", ") : "Alla"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <Pressable
            accessibilityLabel={`Maximal tillagningstid: ${maxCookingTime === undefined ? "Ingen gräns" : `${maxCookingTime} min`}`}
            accessibilityRole="button"
            disabled={loading}
            onPress={() => choose("Maximal tillagningstid", [
              { label: "Ingen gräns", selected: maxCookingTime === undefined, select: () => setMaxCookingTime(undefined) },
              ...COOKING_TIME_OPTIONS.map(minutes => ({
                label: `${minutes} min`,
                selected: maxCookingTime === minutes,
                select: () => setMaxCookingTime(minutes),
              })),
            ])}
            style={({ pressed }) => [
              styles.row,
              pressed && !loading ? styles.pressed : null,
            ]}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Tillagningstid</Text>
              <Text style={styles.rowValue}>
                {maxCookingTime === undefined ? "Ingen gräns" : `${maxCookingTime} min`}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Portioner</Text>
            </View>
            <View style={styles.stepper}>
              <Pressable
                accessibilityLabel="Minska antal portioner"
                accessibilityRole="button"
                accessibilityState={{ disabled: loading || servings <= MIN_SERVINGS }}
                disabled={loading || servings <= MIN_SERVINGS}
                onPress={() => setServings(Math.max(MIN_SERVINGS, servings - 1))}
                style={({ pressed }) => [
                  styles.stepperButton,
                  pressed ? styles.pressed : null,
                  loading || servings <= MIN_SERVINGS ? styles.disabled : null,
                ]}
              >
                <Ionicons name="remove" size={20} color={colors.brandForeground} />
              </Pressable>
              <Text accessibilityLiveRegion="polite" style={styles.stepperValue}>
                {servings}
              </Text>
              <Pressable
                accessibilityLabel="Öka antal portioner"
                accessibilityRole="button"
                accessibilityState={{ disabled: loading || servings >= MAX_SERVINGS }}
                disabled={loading || servings >= MAX_SERVINGS}
                onPress={() => setServings(Math.min(MAX_SERVINGS, servings + 1))}
                style={({ pressed }) => [
                  styles.stepperButton,
                  pressed ? styles.pressed : null,
                  loading || servings >= MAX_SERVINGS ? styles.disabled : null,
                ]}
              >
                <Ionicons name="add" size={20} color={colors.brandForeground} />
              </Pressable>
            </View>
          </View>

          <Pressable
            accessibilityLabel={`Måltid: ${mealType ? mealLabels[mealType] : "Alla"}`}
            accessibilityRole="button"
            disabled={loading}
            onPress={() => choose("Måltid", [
              { label: "Alla", selected: mealType === undefined, select: () => setMealType(undefined) },
              ...MEAL_TYPES.map(type => ({
                label: mealLabels[type],
                selected: mealType === type,
                select: () => setMealType(type),
              })),
            ])}
            style={({ pressed }) => [
              styles.row,
              pressed && !loading ? styles.pressed : null,
            ]}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Måltid</Text>
              <Text style={styles.rowValue}>{mealType ? mealLabels[mealType] : "Alla"}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <Pressable
            accessibilityLabel={`Svårighetsgrad: ${complexity ? complexityLabels[complexity] : "Alla"}`}
            accessibilityRole="button"
            disabled={loading}
            onPress={() => choose("Svårighetsgrad", [
              { label: "Alla", selected: complexity === undefined, select: () => setComplexity(undefined) },
              ...COMPLEXITIES.map(level => ({
                label: complexityLabels[level],
                selected: complexity === level,
                select: () => setComplexity(level),
              })),
            ])}
            style={({ pressed }) => [
              styles.row,
              pressed && !loading ? styles.pressed : null,
            ]}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Svårighetsgrad</Text>
              <Text style={styles.rowValue}>
                {complexity ? complexityLabels[complexity] : "Alla"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>

      <Modal
        visible={cuisinePickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCuisinePickerOpen(false)}
      >
        <View style={[styles.modal, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Välj kök</Text>
            <Text style={styles.hint}>Inga val betyder alla kök.</Text>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            {CUISINES.filter(cuisine => cuisine !== "asian").map(cuisine => {
              const selected = cuisines.includes(cuisine);

              return (
                <Pressable
                  key={cuisine}
                  accessibilityLabel={cuisineLabels[cuisine]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggleCuisine(cuisine, !selected)}
                  style={({ pressed }) => [
                    styles.optionRow,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  <Text style={[styles.optionText, selected ? styles.optionTextSelected : null]}>
                    {cuisineLabels[cuisine]}
                  </Text>
                  <Ionicons
                    name={selected ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={selected ? colors.brandForeground : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.modalFooter}>
            <Button
              label="Rensa val"
              variant="secondary"
              disabled={cuisines.length === 0}
              onPress={() => setCuisines([])}
              style={styles.modalButton}
            />
            <Button
              label="Klar"
              onPress={() => setCuisinePickerOpen(false)}
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={choicePicker !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setChoicePicker(null)}
      >
        <View style={[styles.modal, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{choicePicker?.title}</Text>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            {choicePicker?.choices.map(choice => (
              <Pressable
                key={choice.label}
                accessibilityLabel={choice.label}
                accessibilityRole="radio"
                accessibilityState={{ selected: choice.selected }}
                onPress={() => {
                  choice.select();
                  setChoicePicker(null);
                }}
                style={({ pressed }) => [
                  styles.optionRow,
                  pressed ? styles.pressed : null,
                ]}
              >
                <Text style={[styles.optionText, choice.selected ? styles.optionTextSelected : null]}>
                  {choice.label}
                </Text>
                <Ionicons
                  name={choice.selected ? "checkmark-circle" : "ellipse-outline"}
                  size={22}
                  color={choice.selected ? colors.brandForeground : colors.textMuted}
                />
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.modalFooter}>
            <Button
              label="Avbryt"
              variant="secondary"
              onPress={() => setChoicePicker(null)}
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  preferences: {
    gap: space.xxl,
  },
  section: {
    gap: space.md,
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: type.sectionTitle,
    color: colors.text,
  },
  hint: {
    fontSize: type.meta,
    lineHeight: 20,
    color: colors.textMuted,
  },
  cravingGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: space.sm,
    marginTop: space.xs,
  },
  cravingCard: {
    width: "31%",
    minHeight: 96,
    paddingHorizontal: space.xs,
    paddingVertical: space.md,
    borderRadius: radius.choice,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
  },
  cravingSelected: {
    backgroundColor: colors.actionPrimary,
  },
  cravingCheck: {
    position: "absolute",
    top: space.xs,
    right: space.xs,
  },
  cravingLabel: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    color: colors.text,
  },
  cravingLabelSelected: {
    color: colors.brandForeground,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.surface,
    paddingHorizontal: space.lg,
  },
  row: {
    alignItems: "center",
    borderBottomColor: colors.divider,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: space.md,
    justifyContent: "space-between",
    minHeight: 62,
    paddingVertical: space.sm,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontSize: type.meta,
    color: colors.textMuted,
  },
  rowValue: {
    fontSize: type.list,
    fontWeight: "600",
    color: colors.text,
  },
  stepper: {
    alignItems: "center",
    flexDirection: "row",
    gap: space.md,
  },
  stepperButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.pill,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  stepperValue: {
    fontFamily: fonts.headingMedium,
    fontSize: type.body,
    color: colors.text,
    minWidth: 24,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
  modal: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    gap: space.xs,
    paddingHorizontal: space.xl,
    paddingBottom: space.md,
  },
  modalTitle: {
    fontFamily: fonts.heading,
    fontSize: type.screenTitle,
    color: colors.text,
  },
  modalContent: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xxl,
  },
  optionRow: {
    alignItems: "center",
    borderBottomColor: colors.divider,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingVertical: space.sm,
  },
  optionText: {
    fontSize: type.list,
    color: colors.text,
  },
  optionTextSelected: {
    fontWeight: "600",
    color: colors.brandForeground,
  },
  modalFooter: {
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
  },
  modalButton: {
    flex: 1,
  },
});
