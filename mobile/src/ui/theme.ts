// Fresh Kitchen / Soft & Friendly — decisions 08–10.
export const colors = {
  background: "#FAF8F2",
  surface: "#FFFFFF",
  surfaceSubtle: "#F0F1E8",
  actionPrimary: "#BEE36B",
  actionPressed: "#A6CF50",
  brandForeground: "#243C2B",
  text: "#242722",
  textMuted: "#687265",
  accent: "#FF805A",
  divider: "#E5E5DC",
  destructive: "#B42318",
  disabled: "#E5E8DB",
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, hero: 48 } as const;
export const radii = { compact: 12, field: 16, surface: 24, pill: 999 } as const;
export const typography = {
  display: 38,
  screen: 30,
  section: 21,
  body: 16,
  metadata: 14,
  tab: 13,
} as const;
export const touchTarget = 48;
export const displayFont = "Fredoka-SemiBold";
