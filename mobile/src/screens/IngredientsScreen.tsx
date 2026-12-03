import { useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { EmptyState } from "@/components/ui";
import {
  useInventoryItems,
  useRemoveIngredient,
} from "@/features/inventory/repository";
import { formatQuantity } from "@/features/inventory/units";
import type { InventoryItem } from "@/db/schema";
import { colors, fonts, radius, space, type } from "@/theme";

async function confirmRemove(name: string): Promise<boolean> {
  if (Platform.OS === "web") {
    return (
      typeof window !== "undefined" &&
      window.confirm(`Vill du ta bort ${name}?`)
    );
  }

  return new Promise((resolve) => {
    Alert.alert("Ta bort råvara", `Vill du ta bort ${name}?`, [
      { text: "Avbryt", style: "cancel", onPress: () => resolve(false) },
      { text: "Ta bort", style: "destructive", onPress: () => resolve(true) },
    ]);
  });
}

export default function IngredientsScreen() {
  const { data, error, updatedAt } = useInventoryItems();
  const { remove, removing } = useRemoveIngredient();
  const [actionError, setActionError] = useState<string | null>(null);
  const isLoading = updatedAt === undefined && !error;

  async function handleRemove(id: number, name: string) {
    if (!(await confirmRemove(name))) {
      return;
    }

    setActionError(null);
    try {
      await remove(id);
    } catch {
      setActionError("Kunde inte ta bort råvaran. Försök igen.");
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.heading}>Mina råvaror</Text>
          <Text style={styles.subheading}>
            Det du har hemma just nu.
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Lägg till råvara"
          accessibilityRole="button"
          onPress={() => router.push("/add-ingredient")}
          style={({ pressed }) => [
            styles.addButton,
            pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.addButtonText}>+ Lägg till</Text>
        </Pressable>
      </View>

      {actionError ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {actionError}
        </Text>
      ) : null}

      {error ? (
        <EmptyState
          variant="worried"
          title="Kunde inte läsa förrådet"
          description="Försök igen om en stund."
        />
      ) : isLoading ? (
        <ActivityIndicator
          color={colors.brandForeground}
          style={styles.loading}
        />
      ) : (
        <FlatList<InventoryItem>
          contentContainerStyle={styles.listContent}
          data={data}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={
            <EmptyState
              variant="empty-pantry"
              title="Förrådet är tomt"
              description="Lägg till några råvaror så kan Bob börja föreslå recept."
              actionLabel="Lägg till råvara"
              onAction={() => router.push("/add-ingredient")}
            />
          }
          renderItem={({ item }: ListRenderItemInfo<InventoryItem>) => (
            <View style={styles.item}>
              <View style={styles.itemInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.quantity}>
                  {formatQuantity(item.quantity, item.unit)}
                </Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  accessibilityLabel={`Ändra mängd för ${item.name}`}
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: "/edit-ingredient",
                      params: { id: String(item.id) },
                    })
                  }
                  style={({ pressed }) => [
                    styles.actionButton,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  <Text style={styles.actionText}>Ändra</Text>
                </Pressable>
                <Pressable
                  accessibilityLabel={`Ta bort ${item.name}`}
                  accessibilityRole="button"
                  disabled={removing}
                  onPress={() => void handleRemove(item.id, item.name)}
                  style={({ pressed }) => [
                    styles.actionButton,
                    pressed ? styles.pressed : null,
                    removing ? styles.disabled : null,
                  ]}
                >
                  <Text style={[styles.actionText, styles.removeText]}>
                    Ta bort
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: space.md,
    marginBottom: space.lg,
  },
  headerText: {
    flex: 1,
    gap: space.xs,
  },
  heading: {
    fontFamily: fonts.heading,
    fontSize: type.screenTitle,
    color: colors.text,
  },
  subheading: {
    fontSize: type.meta,
    color: colors.textMuted,
  },
  addButton: {
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.actionPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    fontFamily: fonts.headingMedium,
    fontSize: type.meta,
    color: colors.brandForeground,
  },
  pressed: {
    opacity: 0.72,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: space.xxl,
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.lg,
    minHeight: 64,
  },
  itemInfo: {
    flexShrink: 1,
    gap: 2,
  },
  name: {
    fontSize: type.list,
    fontWeight: "600",
    color: colors.text,
    flexShrink: 1,
  },
  quantity: {
    fontSize: type.meta,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: "row",
    gap: space.sm,
  },
  actionButton: {
    minHeight: 40,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontSize: type.meta,
    fontWeight: "600",
    color: colors.brandForeground,
  },
  removeText: {
    color: colors.destructive,
  },
  disabled: {
    opacity: 0.5,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
  },
  error: {
    marginBottom: space.md,
    fontSize: type.meta,
    color: colors.destructive,
  },
  loading: {
    marginTop: space.xxl,
  },
});
