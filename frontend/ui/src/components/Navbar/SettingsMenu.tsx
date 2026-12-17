import { useEffect, useRef, useState } from "react";
import {
  MdDarkMode,
  MdLightMode,
  MdStyle,
  MdVolumeOff,
  MdVolumeUp,
} from "react-icons/md";
import { useSettings, type PieceSet } from "../../context/SettingsContext";
import "./SettingsMenu.css";

const PIECE_SETS: { id: PieceSet; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "modern", label: "Modern" },
  { id: "pixel", label: "Pixel" },
];

type Panel = "volume" | "pieces" | null;

export default function SettingsMenu() {
  const { theme, toggleTheme, volume, setVolume, pieceSet, setPieceSet } = useSettings();
  const [panel, setPanel] = useState<Panel>(null);
  const ref = useRef<HTMLDivElement>(null);

  // clicking an icon opens its panel; clicking it again closes it
  const togglePanel = (p: Exclude<Panel, null>) =>
    setPanel((current) => (current === p ? null : p));

  // close the open panel when clicking elsewhere or pressing Escape
  useEffect(() => {
    if (!panel) return;
    const onMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setPanel(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [panel]);

  return (
    <div className="sm" ref={ref}>

      {/* volume: the icon opens a slider below the navbar */}
      <button
        className={"sm-btn" + (panel === "volume" ? " active" : "")}
        aria-label="Volume"
        aria-expanded={panel === "volume"}
        onClick={() => togglePanel("volume")}
      >
        {volume === 0 ? (
          <MdVolumeOff size={24} aria-hidden="true" />
        ) : (
          <MdVolumeUp size={24} aria-hidden="true" />
        )}
      </button>

      {/* theme: the icon is the button */}
      <button
        className="sm-btn"
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
      >
        {theme === "dark" ? (
          <MdLightMode size={24} aria-hidden="true" />
        ) : (
          <MdDarkMode size={24} aria-hidden="true" />
        )}
      </button>

      {/* piece style: the icon opens a list below the navbar */}
      <button
        className={"sm-btn" + (panel === "pieces" ? " active" : "")}
        aria-label="Piece style"
        aria-expanded={panel === "pieces"}
        onClick={() => togglePanel("pieces")}
      >
        <MdStyle size={24} aria-hidden="true" />
      </button>

      {panel === "volume" && (
        <div className="sm-panel">
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            aria-label="Volume"
            onChange={(e) => setVolume(Number(e.target.value))}
          />
        </div>
      )}

      {panel === "pieces" && (
        <div className="sm-panel">
          {PIECE_SETS.map((p) => (
            <button
              key={p.id}
              className={"sm-option" + (pieceSet === p.id ? " selected" : "")}
              aria-pressed={pieceSet === p.id}
              onClick={() => setPieceSet(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
