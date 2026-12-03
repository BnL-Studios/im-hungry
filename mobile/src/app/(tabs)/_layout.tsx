
import { router, Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, fonts } from "@/theme";

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: true,
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.brandForeground,
                headerTitleStyle: {
                    fontFamily: fonts.headingMedium,
                    color: colors.text,
                },
                headerShadowVisible: false,
                tabBarActiveTintColor: colors.brandForeground,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.divider,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: "600",
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Hem",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "home" : "home-outline"}
                            size={size}
                            color={typeof color === "string" ? color : colors.textMuted}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="generate"
                options={{
                    title: "Laga",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "sparkles" : "sparkles-outline"}
                            size={size}
                            color={typeof color === "string" ? color : colors.textMuted}
                        />
                    ),
                }}
                listeners={{
                    tabPress: (event) => {
                        event.preventDefault();
                        router.push("/generate-recipe");
                    },
                }}
            />

            <Tabs.Screen
                name="ingredients"
                options={{
                    title: "Råvaror",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "basket" : "basket-outline"}
                            size={size}
                            color={typeof color === "string" ? color : colors.textMuted}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
