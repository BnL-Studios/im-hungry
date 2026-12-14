import { Redirect } from "expo-router";

/** Web fallback: tabBarButton is only used on native, so open the modal here. */
export default function GenerateTabRoute() {
  return <Redirect href="/generate-recipe" />;
}
