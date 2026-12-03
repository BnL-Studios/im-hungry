import { Text, type TextProps } from "react-native";
import { useDisplayFont } from "./DesignFonts";
import { colors, typography } from "./theme";

type Props = TextProps & { variant?: "display" | "screen" };

export function DisplayText({ variant = "screen", style, ...props }: Props) {
  const fontFamily = useDisplayFont();
  return (
    <Text
      accessibilityRole="header"
      {...props}
      style={[
        {
          color: colors.brandForeground,
          fontSize: typography[variant],
          fontFamily,
          fontWeight: fontFamily ? undefined : "600",
        },
        style,
      ]}
    />
  );
}
