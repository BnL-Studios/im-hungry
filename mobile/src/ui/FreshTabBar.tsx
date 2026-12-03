import { router, Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bob } from "./Bob";
import { colors, radii, spacing, touchTarget, typography } from "./theme";

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

/**
 * Custom visual shell; Expo Router still owns route state and tab events.
 * The raised circle occupies real layout space so its upper half remains tappable.
 */
export function FreshTabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[
      styles.safe,
      {
        paddingBottom: Math.max(insets.bottom, spacing.sm),
        paddingLeft: Math.max(insets.left, spacing.md),
        paddingRight: Math.max(insets.right, spacing.md),
      },
    ]}>
      <View style={styles.bar}>
        <View pointerEvents="none" style={styles.surface} />
        {state.routes.map((route, index) => {
          if (route.name === "generate") {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityLabel="Bob, generera recept"
                accessibilityHint="Öppnar receptinställningar"
                onPress={() => router.push("/generate-recipe")}
                style={({ pressed }) => [styles.item, styles.bobItem, pressed && styles.pressed]}
              >
                <View style={styles.bobRing}>
                  <View style={styles.bobCircle}>
                    <Bob pose="classic" size={62} />
                  </View>
                </View>
                <Text style={styles.bobLabel}>Bob</Text>
              </Pressable>
            );
          }

          const focused = state.index === index;
          const home = route.name === "index";
          const label = home ? "Hem" : "Råvaror";
          const icon = home ? (focused ? "home" : "home-outline") : (focused ? "basket" : "basket-outline");
          const color = focused ? colors.brandForeground : colors.textMuted;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={() => {
                const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
              onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
              style={({ pressed }) => [styles.item, styles.destination, pressed && styles.pressed]}
            >
              <Ionicons name={icon} size={26} color={color} accessible={false} />
              <Text style={[styles.label, { color, fontWeight: focused ? "600" : "400" }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background, paddingTop: spacing.xs },
  bar: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: spacing.xs, paddingBottom: spacing.sm },
  surface: { position: "absolute", top: 38, left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderRadius: radii.surface, borderWidth: 1, borderColor: colors.divider },
  item: { flex: 1, minHeight: touchTarget, alignItems: "center", justifyContent: "flex-end", paddingHorizontal: spacing.xs, gap: spacing.xs },
  destination: { paddingTop: spacing.sm },
  bobItem: { justifyContent: "flex-start" },
  bobRing: { width: 84, height: 84, borderRadius: radii.pill, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  bobCircle: { width: 72, height: 72, borderRadius: radii.pill, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  label: { fontSize: typography.tab, textAlign: "center" },
  bobLabel: { fontSize: typography.tab, fontWeight: "700", color: colors.brandForeground, textAlign: "center" },
  pressed: { opacity: 0.75 },
});
