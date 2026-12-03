import { Image } from "expo-image";
import type { StyleProp, ImageStyle } from "react-native";

// eslint-disable @typescript-eslint/no-require-imports
const poses = {
  "classic": require("../../assets/bob-le-chef/concepts/classic.svg"),
  "welcome": require("../../assets/bob-le-chef/scenarios/welcome.svg"),
  "emptyPantry": require("../../assets/bob-le-chef/scenarios/empty-pantry.svg"),
  "worried": require("../../assets/bob-le-chef/emotions/worried.svg"),
  "thinking": require("../../assets/bob-le-chef/emotions/thinking.svg"),
  "happy": require("../../assets/bob-le-chef/emotions/happy.svg"),
  "celebrating": require("../../assets/bob-le-chef/emotions/celebrating.svg"),
  "cooking": require("../../assets/bob-le-chef/scenarios/cooking.svg"),
  "loading": require("../../assets/bob-le-chef/scenarios/loading.svg"),
  "no-results": require("../../assets/bob-le-chef/scenarios/no-results.svg"),
  "recipe-ready": require("../../assets/bob-le-chef/scenarios/recipe-ready.svg"),
  "finished": require("../../assets/bob-le-chef/scenarios/finished.svg"),
};
// eslint-enable @typescript-eslint/no-require-imports
export type BobPose = keyof typeof poses;
type Props = { pose: BobPose; size: number; style?: StyleProp<ImageStyle>; accessibilityLabel?: string };
export function Bob({ pose, size, style, accessibilityLabel }: Props) {
  return <Image source={poses[pose]} contentFit="contain" transition={0}
    accessible={Boolean(accessibilityLabel)} accessibilityLabel={accessibilityLabel}
    style={[{ width: size, height: size * (280 / 256) }, style]} />;
}
