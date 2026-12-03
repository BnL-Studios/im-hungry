/**
 * Fresh Kitchen — tokens from docs/ui-ux-design.md.
 * Använd alltid dessa i ny frontend; lägg inte till nya hexvärden lokalt.
 */
export const colors = {
  background: "#FAF8F2",
  surface: "#FFFFFF",
  surfaceSubtle: "#F0F1E8",
  actionPrimary: "#BEE36B",
  brandForeground: "#243C2B",
  text: "#242722",
  textMuted: "#687265",
  accent: "#FF805A",
  divider: "#E5E5DC",
  destructive: "#B42318",
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  pill: 999,
  field: 14,
  choice: 16,
  surface: 24,
} as const;

export const fonts = {
  heading: "Fredoka_600SemiBold",
  headingMedium: "Fredoka_500Medium",
} as const;

export const type = {
  display: 38,
  screenTitle: 30,
  sectionTitle: 21,
  body: 17,
  list: 16,
  meta: 14,
} as const;
