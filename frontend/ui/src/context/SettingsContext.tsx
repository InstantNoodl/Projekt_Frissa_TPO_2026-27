import { useEffect, useState, type ReactNode } from "react";
import "../theme.css";
import { SettingsContext, type PieceSet, type Theme } from "./settings";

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
