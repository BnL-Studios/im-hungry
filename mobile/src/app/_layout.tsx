
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Fredoka_500Medium, Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import { DatabaseProvider } from "@/db/provider";
import { RecipeProvider } from "@/features/recipes/recipe-context";
import { colors, fonts } from "@/theme";

export const unstable_settings = {
  anchor: "(tabs)",
};

// Håll kvar splash-skärmen tills Fredoka-rubrikerna är laddade.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <DatabaseProvider>
      <RecipeProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.brandForeground,
            headerTitleStyle: {
              fontFamily: fonts.headingMedium,
              color: colors.text,
            },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="add-ingredient"
            options={{
              presentation: "modal",
              title: "Lägg till råvara",
            }}
          />
          <Stack.Screen
            name="edit-ingredient"
            options={{
              presentation: "modal",
              title: "Ändra mängd",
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
          <Stack.Screen
            name="cook"
            options={{ title: "Laga mat" }}
          />
        </Stack>
      </RecipeProvider>
    </DatabaseProvider>
  );
}
