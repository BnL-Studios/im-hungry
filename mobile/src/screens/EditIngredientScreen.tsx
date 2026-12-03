import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useInventoryItems, useUpdateIngredient } from "@/features/inventory/repository";
import { formatQuantity, UNIT_LABELS } from "@/features/inventory/units";
import { parseQuantityInput } from "@/features/inventory/validation";
import { stepCount } from "@/features/inventory/presentation";
import { DisplayText } from "@/ui/DisplayText";
import { IngredientIcon } from "@/ui/IngredientIcon";
import { PrimaryButton } from "@/ui/PrimaryButton";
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
      setFormError("Kunde inte spara ändringen. Försök igen.");
    }
  }

  // Check read errors and missing rows before showing a loading state.
  if (error || (updatedAt !== undefined && !item)) {
    return <View style={[form.screen, form.centered]}><Text style={form.error}>{error ? "Kunde inte läsa matförrådet. Försök igen." : "Råvaran hittades inte."}</Text></View>;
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
          <Text style={form.muted}>Nuvarande mängd: {formatQuantity(item.quantity, item.unit)}</Text>
        </View>
        <View style={form.field}>
          <Text style={form.label}>Ny mängd ({UNIT_LABELS[item.unit]})</Text>
          <View style={styles.amountRow}>
            {item.unit === "qty" && <Pressable accessibilityRole="button" accessibilityLabel="Minska med ett" accessibilityState={{ disabled: less === null || saving }} disabled={less === null || saving} onPress={() => { if (less !== null) changeQuantity(less); }} style={[form.iconButton, (less === null || saving) && styles.disabled]}><Ionicons name="remove" size={22} color={colors.brandForeground} accessible={false} /></Pressable>}
            <TextInput accessibilityLabel={`Ny mängd, ${UNIT_LABELS[item.unit]}`} autoFocus inputMode="decimal" keyboardType="decimal-pad"
              onChangeText={changeQuantity} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              onSubmitEditing={() => void handleSave()} returnKeyType="done" value={quantity} selectionColor={colors.brandForeground}
              style={[form.input, styles.amountInput, focused && form.focused, formError && form.invalid]}
            />
            {item.unit === "qty" && <Pressable accessibilityRole="button" accessibilityLabel="Öka med ett" accessibilityState={{ disabled: more === null || saving }} disabled={more === null || saving} onPress={() => { if (more !== null) changeQuantity(more); }} style={[form.iconButton, (more === null || saving) && styles.disabled]}><Ionicons name="add" size={22} color={colors.brandForeground} accessible={false} /></Pressable>}
          </View>
          {formError && <Text accessibilityLiveRegion="polite" style={form.error}>{formError}</Text>}
        </View>
        <PrimaryButton label="Spara ändring" loading={saving} onPress={() => void handleSave()} />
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
