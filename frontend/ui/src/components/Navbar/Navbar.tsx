import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SettingsMenu from "./SettingsMenu";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // close the dropdown when clicking elsewhere or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        logo
      </Link>

      <div className="navbar-right" ref={ref}>
        <button
          className="navbar-settings-btn"
          aria-label="Settings"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          ⚙
        </button>
        {open && <SettingsMenu />}
      </div>
    </header>
  );
}
