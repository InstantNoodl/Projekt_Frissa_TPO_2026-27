import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import "./InviteCard.css";

interface InviteCardProps {
  roomId: string;
  onCancel: () => void;
}

export default function InviteCard({ roomId, onCancel }: InviteCardProps) {
  const [copied, setCopied] = useState(false);

  // the link your opponent opens to join the room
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

  return (
    <section className="invite-card">
      <h1 id="invite-title" className="invite-title">
        Waiting for an opponent to join the room…
      </h1>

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
          <p className="invite-code">
            Game code: <strong>{roomId}</strong>
          </p>
        </div>
      </div>

      <button className="invite-cancel" onClick={onCancel}>
        Cancel
      </button>
    </section>
  );
}
