import { useContext, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import "./InviteCard.css";
import { WSClientContext } from "../../context/WSClientContext";

export default function InviteCard() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const WSClient = useContext(WSClientContext);

  const link = `${window.location.origin}/${roomId}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard can be blocked by the browser; ignored in the prototype
    }
  }

  async function cancelInvite() {
    WSClient.leaveRoom()
    navigate("/")
  }

  return (
    <div className="invite">
      <section className="invite-card">
        <h1 className="invite-title">Waiting for an opponent to join the room…</h1>

        <div className="invite-body">
          <div className="invite-qr">
            <QRCodeSVG value={link} size={160} bgColor="#ffffff" fgColor="#000000" />
          </div>

          <div className="invite-share">
            <p>
              Share the link below with your opponent
              <br />
              or let them scan the QR code
            </p>
            <button className="invite-link" onClick={copyLink} title="Click to copy">
              {link}
            </button>
            <span className="invite-copied" aria-live="polite">
              {copied ? "Copied!" : "Click the link to copy it"}
            </span>
          </div>
        </div>

        <button className="invite-cancel" onClick={cancelInvite}>
          Cancel
        </button>
      </section>
    </div>
  );
}
