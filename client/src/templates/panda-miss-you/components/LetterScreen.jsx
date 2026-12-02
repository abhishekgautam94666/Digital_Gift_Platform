
import React, { useState } from "react";

export default function LetterScreen({ data, onComplete, burstRef }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = (event) => {
    if (isOpen) return;

    burstRef?.current?.(event.clientX, event.clientY);
    setIsOpen(true);
  };

  return (
    <div className="pmy-screen">
      <h1 className="pmy-title">
        {isOpen ? "Tumhare liye ek letter 💌" : "Ek chhota sa khat..."}
      </h1>

      <p className="pmy-sub">
        {isOpen ? data.letter?.body : data.letter?.hint}
      </p>

      <button
        type="button"
        onClick={handleOpen}
        disabled={isOpen}
        aria-label="Open love letter"
        style={{
          border: "none",
          background: "transparent",
          cursor: isOpen ? "default" : "pointer",
          padding: "10px",
        }}
      >
        <img
          className={isOpen ? "pmy-sticker" : "pmy-sticker pmy-float"}
          src={isOpen ? data.images.heart : data.images.envelope}
          alt="Love letter envelope"
          style={{ width: "min(48vw, 200px)" }}
        />
      </button>

      {isOpen && (
        <button
          type="button"
          className="pmy-btn"
          onClick={onComplete}
        >
          Aage chalo 💗
        </button>
      )}
    </div>
  );
}
