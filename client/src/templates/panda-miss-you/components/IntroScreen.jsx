
import React from "react";

export default function IntroScreen({ data, onComplete, burstRef }) {
  const handleContinue = (event) => {
    burstRef?.current?.(event.clientX, event.clientY);
    onComplete?.();
  };

  return (
    <div className="pmy-screen">
      <div className="pmy-glow">
        <img
          className="pmy-sticker pmy-float"
          src={data.images.meditate}
          alt="Panda"
          style={{ width: "min(48vw, 200px)" }}
        />
      </div>

      <h1 className="pmy-title">
        Hey <span className="pmy-name">{data.recipientName}</span>,
      </h1>

      <p className="pmy-sub">
        {data.intro?.subtitle}
      </p>

      <button className="pmy-btn" onClick={handleContinue}>
        {data.intro?.buttonText}
      </button>
    </div>
  );
}
