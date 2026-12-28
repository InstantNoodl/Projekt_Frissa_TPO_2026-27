import Logo from "./Logo";
import SettingsMenu from "./SettingsMenu";
import "./Navbar.css";

export default function Navbar() {
  return (
    <header className="navbar">
      <Logo />
      <SettingsMenu />
    </header>
  );
}
