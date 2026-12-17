import { useSettings, type PieceSet } from "../../context/SettingsContext";

const PIECE_SETS: { id: PieceSet; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "modern", label: "Modern" },
  { id: "pixel", label: "Pixel" },
];

export default function SettingsMenu() {
  const { theme, toggleTheme, volume, setVolume, pieceSet, setPieceSet } = useSettings();

  return (
    <div className="settings-menu">
      <div className="settings-row">
        <span>🌙 Dark mode</span>
        <button
          className="toggle"
          role="switch"
          aria-checked={theme === "dark"}
          onClick={toggleTheme}
        >
          {theme === "dark" ? "On" : "Off"}
        </button>
      </div>

      <label className="settings-row">
        <span>🔊 Volume</span>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </label>

      <div className="settings-section">
        <span>♟ Piece style</span>
        <div className="piece-options">
          {PIECE_SETS.map((p) => (
            <button
              key={p.id}
              className={"piece-option" + (pieceSet === p.id ? " selected" : "")}
              aria-pressed={pieceSet === p.id}
              onClick={() => setPieceSet(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
