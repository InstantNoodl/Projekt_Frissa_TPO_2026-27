import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import "./HomePage.css";

// temporary fake room code; the real one will come from the backend later
function makeRoomId() {
  return Math.random().toString(36).slice(2, 8);
}

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <main className="home">
        <h1 className="home-title">Choose a game mode</h1>

        <div className="home-modes">
          <button
            className="mode-card"
            onClick={() => navigate(`/invite/${makeRoomId()}`)}
          >
            <span className="mode-icon" aria-hidden="true">👤</span>
            <span className="mode-label">VS</span>
          </button>

          <button
            className="mode-card"
            onClick={() => navigate("/game/bot")}
          >
            <span className="mode-icon" aria-hidden="true">🤖</span>
            <span className="mode-label">BOT</span>
          </button>
        </div>
      </main>
    </>
  );
}
