import { useEffect } from "react";
import InviteCard from "./InviteCard";

interface InviteModalProps {
  roomId: string;
  onCancel: () => void;
}

// The invite card on top of a dimmed page.
// It closes (= cancels the invite) with the Cancel button or the Escape key.
// Clicking the dimmed area does nothing on purpose, so a stray tap on a
// phone doesn't throw the room away.
export default function InviteModal({ roomId, onCancel }: InviteModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <div className="modal-backdrop">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
      >
        <InviteCard roomId={roomId} onCancel={onCancel} />
      </div>
    </div>
  );
}
