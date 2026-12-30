import { createContext, useContext } from "react";

import { elevationByScheme, type ElevationLevel } from "./metrics";
import { palettes, type ColorScheme, type Palette } from "./palette";

/** The theme in use: light or dark. Until the user picks one, it starts from the system's setting. */
export type ThemePreference = ColorScheme;

export type Theme = {
  scheme: ColorScheme;
  colors: Palette;
  shadow: (level: ElevationLevel) => { boxShadow: string };
  preference: ThemePreference;
  setPreference: (next: ThemePreference) => void;
};

export const ThemeContext = createContext<Theme>({
  scheme: "light",
  colors: palettes.light,
  shadow: (l) => ({ boxShadow: elevationByScheme.light[l] }),
  preference: "light",
  setPreference: () => {},
});

export const useTheme = () => useContext(ThemeContext);
export const useColors = () => useContext(ThemeContext).colors;
