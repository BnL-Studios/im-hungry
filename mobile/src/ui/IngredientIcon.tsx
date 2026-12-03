import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, View } from "react-native";
import { colors, radii } from "./theme";

// One neutral fallback until the approved ingredient artwork library exists.
// Keep this component as the future asset selection boundary.
export function IngredientIcon({ size = 44 }: { size?: number }) {
  return (
    <View style={[styles.icon, { width: size, height: size }]} accessible={false}>
      <Ionicons name="basket-outline" size={Math.round(size * 0.5)} color={colors.brandForeground} accessible={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { backgroundColor: colors.surfaceSubtle, borderRadius: radii.field, alignItems: "center", justifyContent: "center" },
});
