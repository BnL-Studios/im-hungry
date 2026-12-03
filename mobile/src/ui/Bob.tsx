import { Image } from "expo-image";
import type { StyleProp, ViewStyle } from "react-native";

// Static require paths make Metro bundle the approved assets for offline use.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const classic = require("../../assets/bob-le-chef/concepts/classic.svg");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const welcome = require("../../assets/bob-le-chef/scenarios/welcome.svg");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const emptyPantry = require("../../assets/bob-le-chef/scenarios/empty-pantry.svg");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const worried = require("../../assets/bob-le-chef/emotions/worried.svg");

const poses = { classic, welcome, emptyPantry, worried };
export type BobPose = keyof typeof poses;

type Props = { pose: BobPose; size: number; style?: StyleProp<ViewStyle>; accessibilityLabel?: string };

export function Bob({ pose, size, style, accessibilityLabel }: Props) {
  return (
    <Image
      source={poses[pose]}
      contentFit="contain"
      transition={0}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size * (280 / 256) }, style]}
    />
  );
}
