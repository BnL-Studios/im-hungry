import { View, type StyleProp, type ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";
import celebrating from "../../assets/bob-le-chef/emotions/celebrating.svg";
import happy from "../../assets/bob-le-chef/emotions/happy.svg";
import thinking from "../../assets/bob-le-chef/emotions/thinking.svg";
import worried from "../../assets/bob-le-chef/emotions/worried.svg";
import cooking from "../../assets/bob-le-chef/scenarios/cooking.svg";
import emptyPantry from "../../assets/bob-le-chef/scenarios/empty-pantry.svg";
import finished from "../../assets/bob-le-chef/scenarios/finished.svg";
import loading from "../../assets/bob-le-chef/scenarios/loading.svg";
import noResults from "../../assets/bob-le-chef/scenarios/no-results.svg";
import recipeReady from "../../assets/bob-le-chef/scenarios/recipe-ready.svg";
import welcome from "../../assets/bob-le-chef/scenarios/welcome.svg";

const art = {
  "recipe-ready": recipeReady,
  welcome,
  cooking,
  thinking,
  loading,
  "no-results": noResults,
  "empty-pantry": emptyPantry,
  finished,
  celebrating,
  happy,
  worried,
} as const;

export type BobVariant = keyof typeof art;

/**
 * react-native-svg skickar vidare SVG-filernas aria-attribut till DOM på webben,
 * där react-dom varnar för camelCase-formen. Etiketten sätts på wrapper-Viewen.
 */
function stripAria(xml: string): string {
  return xml.replace(/\saria-[a-z-]+="[^"]*"/g, "");
}

const artXml = Object.fromEntries(
  Object.entries(art).map(([key, xml]) => [key, stripAria(xml)]),
) as Record<BobVariant, string>;

const VIEWBOX_RATIO = 280 / 256;

type Props = {
  variant?: BobVariant;
  size?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/** Renderar en godkänd Bob Le Chef-SVG utan att rita om karaktären. */
export function Bob({
  variant = "recipe-ready",
  size = 160,
  style,
  accessibilityLabel = "Bob Le Chef",
}: Props) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size * VIEWBOX_RATIO }, style]}
    >
      <SvgXml xml={artXml[variant]} width="100%" height="100%" />
    </View>
  );
}
