import { useContext, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { MdPerson, MdSmartToy } from "react-icons/md";
import {
  type CreateResponse,
  type JoinResponse,
  WSClientContext,
} from "../../context/WSClientContext";
import { parseRoomCode } from "../../utils/roomCode";
import InviteModal from "../Invite/InviteModal";
import "./HomePage.css";

const SERVER_TIMEOUT_MS = 5000;
const SERVER_DOWN = "Could not reach the server. Is it running?";

export default function HomePage() {
  const navigate = useNavigate();
  const WSClient = useContext(WSClientContext);

  // VS: create a room and show the invite window
  const [roomId, setRoomId] = useState<string | null>(null); // set = invite window is open
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createTimer = useRef<number | undefined>(undefined);

  // join with a code
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState<string | null>(null); // set = waiting for the server
  const [joinError, setJoinError] = useState<string | null>(null);
  const joinTimer = useRef<number | undefined>(undefined);

  // The server made a room: join it ourselves (the server doesn't do that for
  // us) and open the invite window.
  useEffect(() => {
    return WSClient.on("create", (data: CreateResponse) => {
      window.clearTimeout(createTimer.current);
      setCreating(false);
      setError(null);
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

  // While we wait for the answer to "join with a code": go to the game if it
  // worked, show the server's message under the input if it didn't.
  useEffect(() => {
    if (!joining) return;

    return WSClient.on("join", (data: JoinResponse) => {
      window.clearTimeout(joinTimer.current);
      if (data.ok) {
        navigate(`/${joining}`);
      } else {
        setJoinError(data.error ?? "Could not join the room.");
        setJoining(null);
      }
    });
  }, [WSClient, joining, navigate]);

  // stop the timers if we leave the page
  useEffect(
    () => () => {
      window.clearTimeout(createTimer.current);
      window.clearTimeout(joinTimer.current);
    },
    [],
  );

  function startVersus() {
    if (creating || roomId || joining) return; // ignore double clicks
    setError(null);
    setJoinError(null);
    setCreating(true);
    WSClient.createRoom();

    // if the server never answers, don't leave the button greyed out forever
    createTimer.current = window.setTimeout(() => {
      setCreating(false);
      setError(SERVER_DOWN);
    }, SERVER_TIMEOUT_MS);
  }

  function cancelInvite() {
    WSClient.leaveRoom();
    setRoomId(null);
  }

  function submitCode(e: FormEvent) {
    e.preventDefault();
    if (creating || roomId || joining) return;

    const parsed = parseRoomCode(code);
    if (!parsed) {
      setJoinError("Enter a game code or paste an invite link.");
      return;
    }

    setError(null);
    setJoinError(null);
    setJoining(parsed);
    WSClient.joinRoom(parsed);

    joinTimer.current = window.setTimeout(() => {
      setJoining(null);
      setJoinError(SERVER_DOWN);
    }, SERVER_TIMEOUT_MS);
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

      <form className="home-join" onSubmit={submitCode}>
        <label className="home-join-label" htmlFor="join-code">
          Have a game code?
        </label>
        <div className="home-join-row">
          <input
            id="join-code"
            className="home-join-input"
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setJoinError(null);
            }}
            placeholder="Code or invite link"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={joining !== null}
          />
          <button
            className="home-join-btn"
            type="submit"
            disabled={joining !== null || code.trim() === ""}
          >
            {joining ? "Joining…" : "Join"}
          </button>
        </div>
        {joinError && (
          <p className="home-error" role="alert">
            {joinError}
          </p>
        )}
      </form>

      {roomId && <InviteModal roomId={roomId} onCancel={cancelInvite} />}
    </main>
  );
}
