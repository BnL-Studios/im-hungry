import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, EmptyState } from "@/components/ui";
import {
  useInventoryItems,
  useUpdateIngredient,
} from "@/features/inventory/repository";
import { formatQuantity } from "@/features/inventory/units";
import { parseQuantityInput } from "@/features/inventory/validation";
import { colors, fonts, radius, space, type } from "@/theme";

export default function EditIngredientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const itemId = Number(id);
  const { data, error, updatedAt } = useInventoryItems();
  const item = data.find((entry) => entry.id === itemId);
  const { updateQuantity, saving } = useUpdateIngredient();

  const [draftQuantity, setDraftQuantity] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const quantity = draftQuantity ?? (item ? String(item.quantity) : null);

  async function handleSave() {
    if (!item || saving || quantity === null) {
      return;
    }

    const parsed = parseQuantityInput(quantity);
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }

    setFormError(null);
    try {
      await updateQuantity(item.id, parsed.value);

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/ingredients");
      }
    } catch {
      setFormError("Kunde inte spara ändringen. Försök igen.");
    }
  }

  const isLoading = updatedAt === undefined && !error;

  if (isLoading || quantity === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.brandForeground} />
      </View>
    );
  }

  if (error || !item) {
    return (
      <EmptyState
        variant="worried"
        title={error ? "Kunde inte läsa förrådet" : "Råvaran hittades inte"}
        description={
          error
            ? "Försök igen om en stund."
            : "Den kan redan vara borttagen ur förrådet."
        }
        actionLabel="Till råvarorna"
        onAction={() => router.replace("/ingredients")}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.heading}>Ändra mängd</Text>
          <Text style={styles.subheading}>
            {item.name} · {formatQuantity(item.quantity, item.unit)}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Ny mängd</Text>
          <TextInput
            accessibilityLabel="Ny mängd"
            autoFocus
            inputMode="decimal"
            keyboardType="decimal-pad"
            onChangeText={(value) => {
              setDraftQuantity(value);
              setFormError(null);
            }}
            onSubmitEditing={handleSave}
            returnKeyType="done"
            selectionColor={colors.brandForeground}
            style={styles.input}
            value={quantity}
          />
        </View>

        {formError ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {formError}
          </Text>
        ) : null}

        <Button
          label="Spara ändring"
          onPress={() => void handleSave()}
          disabled={saving}
          loading={saving}
        />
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
  centered: {
    alignItems: "center",
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
    padding: space.xl,
  },
  header: {
    gap: space.xs,
  },
  heading: {
    fontFamily: fonts.heading,
    fontSize: type.screenTitle,
    color: colors.text,
  },
  subheading: {
    color: colors.textMuted,
    fontSize: type.body,
  },
  field: {
    gap: space.sm,
  },
  label: {
    fontSize: type.list,
    fontWeight: "600",
    color: colors.text,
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
  error: {
    color: colors.destructive,
    fontSize: type.meta,
  },
});
