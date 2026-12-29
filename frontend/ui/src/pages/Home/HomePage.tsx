import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdPerson, MdSmartToy } from "react-icons/md";
import {
  type CreateResponse,
  type JoinResponse,
  WSClientContext,
} from "../../context/WSClientContext";
import InviteModal from "../Invite/InviteModal";
import "./HomePage.css";

export default function HomePage() {
  const navigate = useNavigate();
  const WSClient = useContext(WSClientContext);

  const [roomId, setRoomId] = useState<string | null>(null); // set = invite window is open
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The server made a room: join it ourselves (the server doesn't do that for
  // us) and open the invite window.
  useEffect(() => {
    return WSClient.on("create", (data: CreateResponse) => {
      setCreating(false);
      setRoomId(data.roomId);
      WSClient.joinRoom(data.roomId);
    });
  }, [WSClient]);

  // While the invite window is open: go to the game as soon as the opponent
  // joins ("start"), and close the window if our own join fails.
  useEffect(() => {
    if (!roomId) return;

    const offStart = WSClient.on("start", () => navigate(`/${roomId}`));
    const offJoin = WSClient.on("join", (data: JoinResponse) => {
      if (data.ok) return;
      setError(data.error ?? "Could not join the room.");
      setRoomId(null);
    });

    return () => {
      offStart();
      offJoin();
    };
  }, [WSClient, roomId, navigate]);

  function startVersus() {
    if (creating || roomId) return; // ignore double clicks
    setError(null);
    setCreating(true);
    WSClient.createRoom();
  }

  function cancelInvite() {
    WSClient.leaveRoom();
    setRoomId(null);
  }

  return (
    <main className="home">
      <h1 className="home-title">Choose a game mode</h1>

      <div className="home-modes">
        <button className="mode-card" onClick={startVersus} disabled={creating}>
          <MdPerson className="mode-icon" aria-hidden="true" />
          <span className="mode-label">VS</span>
        </button>

        {/* There is no bot page yet; /game/bot is a placeholder address. */}
        <button className="mode-card" onClick={() => navigate("/game/bot")}>
          <MdSmartToy className="mode-icon" aria-hidden="true" />
          <span className="mode-label">BOT</span>
        </button>
      </div>

      {error && (
        <p className="home-error" role="alert">
          {error}
        </p>
      )}

      {roomId && <InviteModal roomId={roomId} onCancel={cancelInvite} />}
    </main>
  );
}
