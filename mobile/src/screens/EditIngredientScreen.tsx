import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useInventoryItems, useUpdateIngredient } from "@/features/inventory/repository";
import { formatQuantity, UNIT_LABELS } from "@/features/inventory/units";
import { parseQuantityInput } from "@/features/inventory/validation";
import { stepCount } from "@/features/inventory/presentation";
import { DisplayText } from "@/ui/DisplayText";
import { EmptyState } from "@/ui/EmptyState";
import { IngredientIcon } from "@/ui/IngredientIcon";
import { Button } from "@/ui/Button";
import { formStyles as form } from "@/ui/form-styles";
import { colors, spacing, typography } from "@/ui/theme";

export default function EditIngredientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, updatedAt } = useInventoryItems();
  const item = data.find((entry) => entry.id === Number(id));
  const { updateQuantity, saving } = useUpdateIngredient();
  const [draftQuantity, setDraftQuantity] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const quantity = draftQuantity ?? (item ? String(item.quantity).replace(".", ",") : "");

  function changeQuantity(value: string) {
    setDraftQuantity(value);
    setFormError(null);
  }

  async function handleSave() {
    if (!item || saving) return;
    const parsed = parseQuantityInput(quantity);
    if (!parsed.ok) { setFormError(parsed.error); return; }
    setFormError(null);
    try {
      await updateQuantity(item.id, parsed.value);
      if (router.canGoBack()) router.back();
      else router.replace("/ingredients");
    } catch {
      setFormError("Couldn't save the change. Please try again.");
    }
  }

  // Check read errors and missing rows before showing a loading state.
  if (error || (updatedAt !== undefined && !item)) {
    return <View style={form.screen}><EmptyState pose="worried" title={error ? "Couldn't load the pantry" : "Ingredient not found"} description={error ? "Please try again in a moment." : "It may have already been removed from the pantry."} actionLabel="Back to ingredients" onAction={() => { if (router.canGoBack()) router.back(); else router.replace("/ingredients"); }} /></View>
  }
  if (updatedAt === undefined || !item) {
    return <View style={[form.screen, form.centered]}><ActivityIndicator color={colors.brandForeground} /></View>;
  }

  const less = stepCount(quantity, -1);
  const more = stepCount(quantity, 1);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={form.screen}>
      <ScrollView contentContainerStyle={form.content} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <IngredientIcon size={88} />
          <DisplayText style={styles.title}>{item.name}</DisplayText>
          <Text style={form.muted}>Current quantity: {formatQuantity(item.quantity, item.unit)}</Text>
        </View>
        <View style={form.field}>
          <Text style={form.label}>New quantity ({UNIT_LABELS[item.unit]})</Text>
          <View style={styles.amountRow}>
            {item.unit === "qty" && <Pressable accessibilityRole="button" accessibilityLabel="Decrease by one" accessibilityState={{ disabled: less === null || saving }} disabled={less === null || saving} onPress={() => { if (less !== null) changeQuantity(less); }} style={[form.iconButton, (less === null || saving) && styles.disabled]}><Ionicons name="remove" size={22} color={colors.brandForeground} accessible={false} /></Pressable>}
            <TextInput accessibilityLabel={`New quantity, ${UNIT_LABELS[item.unit]}`} autoFocus inputMode="decimal" keyboardType="decimal-pad"
              onChangeText={changeQuantity} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              onSubmitEditing={() => void handleSave()} returnKeyType="done" value={quantity} selectionColor={colors.brandForeground}
              style={[form.input, styles.amountInput, focused && form.focused, formError && form.invalid]}
            />
            {item.unit === "qty" && <Pressable accessibilityRole="button" accessibilityLabel="Increase by one" accessibilityState={{ disabled: more === null || saving }} disabled={more === null || saving} onPress={() => { if (more !== null) changeQuantity(more); }} style={[form.iconButton, (more === null || saving) && styles.disabled]}><Ionicons name="add" size={22} color={colors.brandForeground} accessible={false} /></Pressable>}
          </View>
          {formError && <Text accessibilityLiveRegion="polite" style={form.error}>{formError}</Text>}
        </View>
        <Button label="Save changes" loading={saving} onPress={() => void handleSave()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", gap: spacing.md, paddingVertical: spacing.lg },
  title: { textAlign: "center" },
  amountRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  amountInput: { flex: 1, minWidth: 0, textAlign: "center", fontSize: typography.section },
  disabled: { opacity: 0.4 },
});
