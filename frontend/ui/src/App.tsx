import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SettingsProvider } from "./context/SettingsContext";
import HomePage from "./pages/Home/HomePage";
import GamePage from "./pages/Game/GamePage";
import Layout from "./Layout";
import BotPage from "./pages/Bot/BotPage";

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/game/bot" element={<BotPage />} />
            <Route path="/:roomId" element={<GamePage />} />
            <Route path="*" element={<h1 className="text-center text-5xl pt-10">Page Not Found</h1>} />
          </Route>
        </Routes>
      </SettingsProvider>
    </BrowserRouter>
  );
}
