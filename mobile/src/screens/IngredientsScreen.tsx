import { useMemo, useState } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useInventoryItems, useRemoveIngredient } from "@/features/inventory/repository";
import { filterInventory } from "@/features/inventory/presentation";
import { formatQuantity } from "@/features/inventory/units";
import type { InventoryItem } from "@/db/schema";
import { Bob } from "@/ui/Bob";
import { ChoiceMenu, useChoiceMenu } from "@/ui/ChoiceMenu";
import { DisplayText } from "@/ui/DisplayText";
import { IngredientIcon } from "@/ui/IngredientIcon";
import { Button } from "@/ui/Button";
import { colors, radii, spacing, touchTarget, typography } from "@/ui/theme";

async function confirmRemove(name: string): Promise<boolean> {
  if (Platform.OS === "web") {
    return typeof window !== "undefined" && window.confirm(`Do you want to remove ${name}?`);
  }
  return new Promise((resolve) => {
    Alert.alert("Remove ingredient", `Do you want to remove ${name}?`, [
      { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
      { text: "Remove", style: "destructive", onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

function edit(item: InventoryItem) {
  router.push({ pathname: "/edit-ingredient", params: { id: String(item.id) } });
}

function addIngredient() {
  router.push("/add-ingredient");
}

export default function IngredientsScreen() {
  const { data, error, updatedAt } = useInventoryItems();
  const { remove, removing } = useRemoveIngredient();
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const choices = useChoiceMenu();
  const isLoading = updatedAt === undefined && !error;
  const filtered = useMemo(() => filterInventory(data, query), [data, query]);
  const empty = data.length === 0;
  const searching = query.trim().length > 0;

  async function handleRemove(item: InventoryItem) {
    if (removing || !(await confirmRemove(item.name))) return;
    setActionError(null);
    try {
      await remove(item.id);
    } catch {
      setActionError("Couldn't remove the ingredient. Please try again.");
    }
  }

  function showActions(item: InventoryItem) {
    choices.open({ title: item.name, choices: [
      { label: "Edit quantity", onSelect: () => edit(item) },
      { label: "Remove", destructive: true, onSelect: () => void handleRemove(item) },
    ] });
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <View style={styles.header}>
        <DisplayText style={styles.heading}>My ingredients</DisplayText>
        <Pressable accessibilityRole="button" accessibilityLabel="Add ingredient" onPress={addIngredient} style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <Ionicons name="add" size={28} color={colors.brandForeground} accessible={false} />
        </Pressable>
      </View>

      <View style={[styles.search, searchFocused && styles.searchFocused]}>
        <Ionicons name="search" size={20} color={colors.textMuted} accessible={false} />
        <TextInput
          accessibilityLabel="Search ingredients"
          placeholder="Search ingredients..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery("")} style={styles.iconButton}>
          <Ionicons name="close-circle" size={20} color={colors.textMuted} accessible={false} />
        </Pressable>}
      </View>

      {actionError && <Text accessibilityLiveRegion="polite" style={styles.error}>{actionError}</Text>}
      {error ? (
        <View style={styles.center}>
          <Bob pose="worried" size={120} />
          <Text accessibilityLiveRegion="polite" style={styles.error}>Couldn’t load your pantry. Please try again.</Text>
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brandForeground} />
          <Text accessibilityLiveRegion="polite" style={styles.muted}>Loading your ingredients…</Text>
        </View>
      ) : (
        <>
          <Text style={styles.count} accessibilityLiveRegion="polite">
            {searching ? `${filtered.length} of ${data.length}` : data.length} {data.length === 1 && !searching ? "ingredient" : "ingredients"}
          </Text>
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={styles.list}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <View style={styles.center}>
                {empty ? (
                  <>
                    <Bob pose="emptyPantry" size={156} />
                    <DisplayText style={styles.emptyHeading}>What do you have on hand?</DisplayText>
                    <Text style={styles.muted}>Add your first ingredients.</Text>
                    <Button label="Add ingredient" icon="add" onPress={addIngredient} />
                  </>
                ) : (
                  <>
                    <Ionicons name="search-outline" size={42} color={colors.textMuted} accessible={false} />
                    <Text style={styles.muted}>No ingredients match your search.</Text>
                    <Pressable accessibilityRole="button" onPress={() => setQuery("")} style={styles.iconButton}>
                      <Text style={styles.clearText}>Clear search</Text>
                    </Pressable>
                  </>
                )}
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name}, ${formatQuantity(item.quantity, item.unit)}. Edit quantity`}
                  onPress={() => edit(item)}
                  style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}
                >
                  <IngredientIcon />
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.quantity}>{formatQuantity(item.quantity, item.unit)}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`More options for ${item.name}`} accessibilityState={{ disabled: removing }} disabled={removing} onPress={() => showActions(item)} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
                  <Ionicons name="ellipsis-vertical" size={20} color={colors.brandForeground} accessible={false} />
                </Pressable>
              </View>
            )}
          />
        </>
      )}
      <ChoiceMenu menu={choices.menu} onClose={choices.close} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.lg },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  heading: { flex: 1 },
  add: { width: touchTarget, height: touchTarget, borderRadius: radii.pill, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center" },
  search: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.surfaceSubtle, borderRadius: radii.field, paddingHorizontal: spacing.lg, borderWidth: 1, borderColor: "transparent" },
  searchFocused: { borderColor: colors.brandForeground },
  searchInput: { flex: 1, minHeight: touchTarget, fontSize: typography.body, color: colors.text, paddingVertical: spacing.md },
  count: { color: colors.textMuted, fontSize: typography.metadata },
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  row: { flexDirection: "row", alignItems: "center" },
  rowMain: { flex: 1, minHeight: 60, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  name: { flex: 1, color: colors.text, fontSize: typography.body, fontWeight: "500" },
  quantity: { color: colors.textMuted, fontSize: typography.metadata, flexShrink: 1, maxWidth: "35%", textAlign: "right" },
  iconButton: { minWidth: touchTarget, minHeight: touchTarget, justifyContent: "center", alignItems: "center", paddingHorizontal: spacing.xs },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.divider },
  pressed: { opacity: 0.65 },
  center: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, paddingVertical: spacing.xxl },
  emptyHeading: { fontSize: typography.section, textAlign: "center" },
  muted: { color: colors.textMuted, fontSize: typography.body, textAlign: "center" },
  error: { color: colors.destructive, fontSize: typography.body, textAlign: "center" },
  clearText: { color: colors.brandForeground, fontSize: typography.body, fontWeight: "600" },
});
