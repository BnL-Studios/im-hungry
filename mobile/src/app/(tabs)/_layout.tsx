import { router, Tabs } from "expo-router";
import { FreshTabBar } from "@/ui/FreshTabBar";
import { colors } from "@/ui/theme";

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FreshTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.brandForeground,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.brandForeground,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", headerShown: false }} />
      <Tabs.Screen
        name="generate"
        options={{ title: "Bob" }}
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            router.push("/generate-recipe");
          },
        }}
      />
      <Tabs.Screen name="ingredients" options={{ title: "Ingredients", headerShown: false }} />
    </Tabs>
  );
}
