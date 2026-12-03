import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Button } from "@/components/ui";
import { useAddIngredient } from "@/features/inventory/repository";
import {
  getDefaultScale,
  QUANTITY_SCALES,
} from "@/features/inventory/scales";
import { UNIT_LABELS, UNITS, type Unit } from "@/features/inventory/units";
import {
  parseIngredientInput,
  type FieldErrors,
  type IngredientField,
} from "@/features/inventory/validation";
import { colors, radius, space, type } from "@/theme";

export default function AddIngredientScreen() {
  const { add, saving } = useAddIngredient();

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<Unit>("g");
  const [scaleFactor, setScaleFactor] = useState(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const quantityRef = useRef<TextInputInstance>(null);

  function clearError(field: IngredientField) {
    setFormError(null);
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit() {
    if (saving) {
      return;
    }

    setFormError(null);

    const result = parseIngredientInput({ name, quantity, unit, scaleFactor });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});

    try {
      await add(result.value);

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/ingredients");
      }
    } catch {
      setFormError("Kunde inte spara råvaran. Försök igen.");
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.intro}>
          Ange vad du har hemma. Mängden måste vara större än 0.
        </Text>

        <View style={styles.field}>
          <Text style={styles.label}>Namn</Text>
          <TextInput
            accessibilityLabel="Råvarans namn"
            autoCapitalize="sentences"
            autoCorrect
            maxLength={80}
            onChangeText={(value) => {
              setName(value);
              clearError("name");
            }}
            onSubmitEditing={() => quantityRef.current?.focus()}
            placeholder="t.ex. Mjöl"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
            selectionColor={colors.brandForeground}
            style={[styles.input, errors.name ? styles.inputInvalid : null]}
            value={name}
          />
          {errors.name ? (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {errors.name}
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Mängd</Text>
          <TextInput
            accessibilityLabel="Mängd"
            inputMode="numeric"
            keyboardType="number-pad"
            onChangeText={(value) => {
              setQuantity(value);
              clearError("quantity");
            }}
            onSubmitEditing={handleSubmit}
            placeholder="t.ex. 500"
            placeholderTextColor={colors.textMuted}
            ref={quantityRef}
            returnKeyType="done"
            selectionColor={colors.brandForeground}
            style={[styles.input, errors.quantity ? styles.inputInvalid : null]}
            value={quantity}
          />
          {errors.quantity ? (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {errors.quantity}
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Enhet</Text>
          <View accessibilityRole="radiogroup" style={styles.chips}>
            {UNITS.map((option) => {
              const selected = unit === option;

              return (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  key={option}
                  onPress={() => {
                    setUnit(option);
                    setScaleFactor(getDefaultScale(option).factor);
                    clearError("unit");
                  }}
                  style={({ pressed }) => [
                    styles.unit,
                    selected ? styles.chipSelected : styles.chip,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  {selected ? (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={colors.brandForeground}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.unitText,
                      selected ? styles.chipTextSelected : null,
                    ]}
                  >
                    {UNIT_LABELS[option]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.unit ? (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {errors.unit}
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Skala</Text>
          <View accessibilityRole="radiogroup" style={styles.chips}>
            {QUANTITY_SCALES[unit].map((scale) => {
              const selected = scaleFactor === scale.factor;

              return (
                <Pressable
                  accessibilityLabel={`Skala ${scale.label}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  key={scale.label}
                  onPress={() => setScaleFactor(scale.factor)}
                  style={({ pressed }) => [
                    styles.scaleUnit,
                    selected ? styles.chipSelected : styles.chip,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.scaleUnitText,
                      selected ? styles.chipTextSelected : null,
                    ]}
                  >
                    {scale.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.note}>
            Sparas som {UNIT_LABELS[unit]} i förrådet.
          </Text>
        </View>

        {formError ? (
          <Text accessibilityLiveRegion="polite" style={styles.formError}>
            {formError}
          </Text>
        ) : null}

        <Button
          label="Spara råvara"
          onPress={() => void handleSubmit()}
          disabled={saving}
          loading={saving}
        />

        <Text style={styles.note}>Råvaran sparas lokalt på telefonen.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    alignSelf: "center",
    gap: space.xl,
    maxWidth: 520,
    padding: space.xl,
    width: "100%",
  },
  intro: {
    color: colors.textMuted,
    fontSize: type.body,
    lineHeight: 24,
  },
  field: {
    gap: space.sm,
  },
  label: {
    color: colors.text,
    fontSize: type.list,
    fontWeight: "600",
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.divider,
    borderRadius: radius.field,
    borderWidth: 1,
    color: colors.text,
    fontSize: type.body,
    minHeight: 52,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  inputInvalid: {
    borderColor: colors.destructive,
  },
  chips: {
    flexDirection: "row",
    gap: space.sm,
  },
  chip: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: "transparent",
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: colors.actionPrimary,
    borderColor: colors.actionPrimary,
    borderWidth: 1,
  },
  chipTextSelected: {
    color: colors.brandForeground,
  },
  unit: {
    alignItems: "center",
    borderRadius: radius.pill,
    flex: 1,
    flexDirection: "row",
    gap: space.xs,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: space.sm,
  },
  unitText: {
    fontSize: type.list,
    fontWeight: "600",
    color: colors.text,
  },
  scaleUnit: {
    alignItems: "center",
    borderRadius: radius.pill,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: space.sm,
  },
  scaleUnitText: {
    fontSize: type.meta,
    fontWeight: "600",
    color: colors.text,
  },
  error: {
    color: colors.destructive,
    fontSize: type.meta,
  },
  formError: {
    color: colors.destructive,
    fontSize: type.list,
  },
  pressed: {
    opacity: 0.72,
  },
  note: {
    color: colors.textMuted,
    fontSize: type.meta,
    textAlign: "center",
  },
});
