
import React, { useState } from "react";

export default function FinalScreen({ data, onReplay, burstRef }) {
  const [hugReceived, setHugReceived] = useState(false);

  const handleHug = (event) => {
    if (hugReceived) return;

    burstRef?.current?.(event.clientX, event.clientY);
    setHugReceived(true);
  };

  return (
    <div className="pmy-screen">
      <div className="pmy-glow">
        <img
          className="pmy-sticker pmy-float"
          src={hugReceived ? data.images.hugBear : data.images.stickSad}
          alt="Panda"
          style={{ width: "min(48vw, 200px)" }}
        />
      </div>

      <h1 className="pmy-title">
        {data.final?.title}
      </h1>

      <p className="pmy-sub">
        {hugReceived
          ? data.final?.afterText
          : data.final?.message}
      </p>

      {!hugReceived ? (
        <button
          type="button"
          className="pmy-btn"
          onClick={handleHug}
        >
          {data.final?.buttonText}
        </button>
      ) : (
        <button
          type="button"
          className="pmy-btn"
          onClick={onReplay}
        >
          Phir se dekho 🐼
        </button>
      )}
    </div>
  );
}
