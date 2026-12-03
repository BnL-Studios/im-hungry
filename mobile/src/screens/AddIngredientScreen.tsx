import { useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useAddIngredient } from "@/features/inventory/repository";
import { DEFAULT_UNIT_OPTION, UNIT_OPTIONS, allowsScaledDecimal, type UnitOption } from "@/features/inventory/presentation";
import { parseIngredientInput, type FieldErrors, type IngredientField } from "@/features/inventory/validation";
import { ChoiceMenu, useChoiceMenu } from "@/ui/ChoiceMenu";
import { PrimaryButton } from "@/ui/PrimaryButton";
import { formStyles as form } from "@/ui/form-styles";
import { colors, spacing, typography } from "@/ui/theme";

export default function AddIngredientScreen() {
  const { add, saving } = useAddIngredient();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [option, setOption] = useState<UnitOption>(DEFAULT_UNIT_OPTION);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [focus, setFocus] = useState<"name" | "quantity" | null>(null);
  const quantityRef = useRef<TextInputInstance>(null);
  const choices = useChoiceMenu();
  const decimal = allowsScaledDecimal(option);

  function clearError(field: IngredientField) {
    setFormError(null);
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function chooseUnit() {
    Keyboard.dismiss();
    choices.open({ title: "Välj enhet", choices: UNIT_OPTIONS.map((choice) => ({
      label: choice.label,
      selected: choice.label === option.label,
      onSelect: () => { setOption(choice); clearError("unit"); clearError("quantity"); },
    })) });
  }

  async function handleSubmit() {
    if (saving) return;
    setFormError(null);
    const result = parseIngredientInput({ name, quantity, unit: option.unit, scaleFactor: option.factor });
    if (!result.ok) { setErrors(result.errors); return; }
    setErrors({});
    try {
      await add(result.value);
      if (router.canGoBack()) router.back();
      else router.replace("/ingredients");
    } catch {
      setFormError("Kunde inte spara råvaran. Försök igen.");
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={form.screen}>
      <ScrollView contentContainerStyle={form.content} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
        <View style={form.field}>
          <Text style={form.label}>Namn</Text>
          <TextInput accessibilityLabel="Råvarans namn" autoCapitalize="sentences" autoCorrect maxLength={80}
            value={name} onChangeText={(value) => { setName(value); clearError("name"); }}
            onFocus={() => setFocus("name")} onBlur={() => setFocus(null)}
            onSubmitEditing={() => quantityRef.current?.focus()} returnKeyType="next"
            placeholder="t.ex. Tomater" placeholderTextColor={colors.textMuted} selectionColor={colors.brandForeground}
            style={[form.input, focus === "name" && form.focused, errors.name && form.invalid]}
          />
          {errors.name && <Text accessibilityLiveRegion="polite" style={form.error}>{errors.name}</Text>}
        </View>

        <View style={form.field}>
          <Text style={form.label}>Mängd</Text>
          <View style={styles.amountRow}>
            <TextInput ref={quantityRef} accessibilityLabel="Mängd"
              inputMode={decimal ? "decimal" : "numeric"} keyboardType={decimal ? "decimal-pad" : "number-pad"}
              value={quantity} onChangeText={(value) => { setQuantity(value); clearError("quantity"); }}
              onFocus={() => setFocus("quantity")} onBlur={() => setFocus(null)}
              onSubmitEditing={() => void handleSubmit()} returnKeyType="done"
              placeholder="250" placeholderTextColor={colors.textMuted} selectionColor={colors.brandForeground}
              style={[form.input, styles.amountInput, focus === "quantity" && form.focused, errors.quantity && form.invalid]}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={`Enhet, ${option.label}`} accessibilityHint="Välj enhet och skala"
              onPress={chooseUnit} style={({ pressed }) => [form.input, styles.unit, errors.unit && form.invalid, pressed && form.pressed]}>
              <Text style={styles.unitText}>{option.label}</Text>
              <Ionicons name="chevron-down" size={18} color={colors.brandForeground} accessible={false} />
            </Pressable>
          </View>
          {errors.quantity && <Text accessibilityLiveRegion="polite" style={form.error}>{errors.quantity}</Text>}
          {errors.unit && <Text accessibilityLiveRegion="polite" style={form.error}>{errors.unit}</Text>}
        </View>

        {formError && <Text accessibilityLiveRegion="polite" style={form.error}>{formError}</Text>}
        <PrimaryButton label="Spara råvara" loading={saving} onPress={() => void handleSubmit()} />
      </ScrollView>
      <ChoiceMenu menu={choices.menu} onClose={choices.close} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  amountRow: { flexDirection: "row", alignItems: "stretch", gap: spacing.md },
  amountInput: { flex: 1, minWidth: 0 },
  unit: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, minWidth: 90 },
  unitText: { color: colors.brandForeground, fontSize: typography.body, fontWeight: "600" },
});
