import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useFonts } from "expo-font";
import { displayFont } from "./theme";

// Bundled OFL font: no network or new runtime dependency.
const FontsContext = createContext(false);

export function DesignFonts({ children }: { children: ReactNode }) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const [loaded, error] = useFonts({ [displayFont]: require("../../assets/fonts/Fredoka_600SemiBold.ttf") });

  useEffect(() => {
    if (error) console.warn("Fredoka kunde inte laddas; använder systemtypsnitt.", error);
  }, [error]);

  return <FontsContext.Provider value={loaded}>{children}</FontsContext.Provider>;
}

export function useDisplayFont() {
  return useContext(FontsContext) ? displayFont : undefined;
}
