
import { Stack } from "expo-router";
import { DesignFonts } from "@/ui/DesignFonts";
import { colors } from "@/ui/theme";
import { DatabaseProvider } from "@/db/provider";
import { RecipeProvider } from "@/features/recipes/recipe-context";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  return (
    <DesignFonts>
      <DatabaseProvider>
        <RecipeProvider>
          <Stack>
            <Stack.Screen
              name="(tabs)"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="add-ingredient"
              options={{
                presentation: "modal",
                title: "Lägg till råvara",
                headerTintColor: colors.brandForeground,
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="edit-ingredient"
              options={{
                presentation: "modal",
                title: "Ändra mängd",
                headerTintColor: colors.brandForeground,
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="generate-recipe"
              options={{
                presentation: "modal",
                title: "Generera recept",
              }}
            />
            <Stack.Screen
              name="recipe"
              options={{ title: "Ditt recept" }}
            />
          </Stack>
        </RecipeProvider>
      </DatabaseProvider>
    </DesignFonts>
  );
}
