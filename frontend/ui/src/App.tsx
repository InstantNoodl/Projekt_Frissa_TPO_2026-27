import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SettingsProvider } from "./context/SettingsContext";
import HomePage from "./pages/Home/HomePage";
import InvitePage from "./pages/Invite/InvitePage";
import GamePage from "./pages/Game/GamePage";

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/invite/:roomId" element={<InvitePage />} />
          <Route path="/game/:roomId" element={<GamePage />} />
        </Routes>
      </SettingsProvider>
    </BrowserRouter>
  );
}
