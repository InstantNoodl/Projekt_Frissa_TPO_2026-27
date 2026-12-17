import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import "../theme.css";

export type Theme = "light" | "dark";
export type PieceSet = "classic" | "modern" | "pixel";

interface Settings {
  theme: Theme;
  toggleTheme: () => void;
  volume: number; // 0 to 100
  setVolume: (value: number) => void;
  pieceSet: PieceSet;
  setPieceSet: (value: PieceSet) => void;
}

const SettingsContext = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [volume, setVolume] = useState(50);
  const [pieceSet, setPieceSet] = useState<PieceSet>("classic");

  // tell the whole page which theme is active (theme.css reacts to this)
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <SettingsContext.Provider
      value={{ theme, toggleTheme, volume, setVolume, pieceSet, setPieceSet }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

// any component can call useSettings() to read or change the settings
export function useSettings(): Settings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}
