import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  cuisineOptions,
  maxTimeOptions,
  servingOptions,
} from "@/features/recipes/preferences";
import type { RecipePreferences } from "../../../shared/recipe-contract";

type Option<T> = { value: T; label: string };

interface Props {
  value: RecipePreferences;
  onChange: (preferences: RecipePreferences) => void;
  disabled?: boolean;
}

function ChoiceRow<T extends string | number>({
  title,
  options,
  value,
  onSelect,
  disabled,
}: {
  title: string;
  options: Option<T>[];
  value: T;
  onSelect: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{title}</Text>
      <View style={styles.choices}>
        {options.map(option => (
          <Pressable
            accessibilityLabel={option.label}
            accessibilityRole="button"
            accessibilityState={{ selected: option.value === value }}
            disabled={disabled}
            key={String(option.value)}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.choice,
              option.value === value ? styles.selected : null,
              pressed ? styles.pressed : null,
            ]}
          >
            <Text style={[
              styles.choiceText,
              option.value === value ? styles.selectedText : null,
            ]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function RecipePreferencesForm({ value, onChange, disabled }: Props) {
  return (
    <View style={styles.settings}>
      <Text style={styles.settingsTitle}>Inställningar</Text>
      <ChoiceRow
        disabled={disabled}
        onSelect={cuisine => onChange({ ...value, cuisine })}
        options={cuisineOptions}
        title="Kök eller matstil"
        value={value.cuisine}
      />
      <ChoiceRow
        disabled={disabled}
        onSelect={maxCookingTime => onChange({ ...value, maxCookingTime })}
        options={maxTimeOptions}
        title="Maximal tillagningstid"
        value={value.maxCookingTime}
      />
      <ChoiceRow
        disabled={disabled}
        onSelect={servings => onChange({ ...value, servings })}
        options={servingOptions}
        title="Portioner"
        value={value.servings}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  settings: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  settingsTitle: { fontSize: 16, fontWeight: "600" },
  row: { gap: 8 },
  label: { fontSize: 14, fontWeight: "600", color: "#334155" },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  choiceText: { color: "#475569", fontSize: 14 },
  selected: { backgroundColor: "#208AEF", borderColor: "#208AEF" },
  selectedText: { color: "#fff", fontWeight: "600" },
  pressed: { opacity: 0.7 },
});
