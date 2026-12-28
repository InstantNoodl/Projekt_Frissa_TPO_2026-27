import { createContext, useContext } from "react";

export type Theme = "light" | "dark";
export type PieceSet = "classic" | "modern" | "pixel";

export interface Settings {
  theme: Theme;
  toggleTheme: () => void;
  volume: number; // 0 to 100
  setVolume: (value: number) => void;
  pieceSet: PieceSet;
  setPieceSet: (value: PieceSet) => void;
}

export const SettingsContext = createContext<Settings | null>(null);

// any component can call useSettings() to read or change the settings
export function useSettings(): Settings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}
