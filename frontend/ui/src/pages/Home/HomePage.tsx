import { useNavigate } from "react-router-dom";
import "./HomePage.css";
import { useContext, useEffect } from "react";
import { CreateResponse, WSClientContext } from "../../context/WSClientContext";

export default function HomePage() {
  const navigate = useNavigate();
  const WSClient = useContext(WSClientContext)

  useEffect(() => {
    const unsubscribers: (() => void)[] = [
      WSClient.on(
        "create",
        (data: CreateResponse) => navigate(`/${data.roomId}`)
      )
    ]

    return () => unsubscribers.forEach(fn => fn())
  }, [])

  return (
    <main className="home">
      <h1 className="home-title">Choose a game mode</h1>

      <div className="home-modes">
        <button
          className="mode-card"
          onClick={() => WSClient.createRoom()}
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
  );
}
