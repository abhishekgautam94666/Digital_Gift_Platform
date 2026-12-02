
import React, { useState } from "react";

export default function NightScreen({ data, onComplete, burstRef }) {
  const [tappedStars, setTappedStars] = useState([]);

  const totalStars = 3;
  const isComplete = tappedStars.length === totalStars;

  const handleStarTap = (event, index) => {
    if (tappedStars.includes(index)) return;

    burstRef?.current?.(event.clientX, event.clientY);

    setTappedStars((prev) => [...prev, index]);
  };

  return (
    <div
      className="pmy-screen"
      style={{
        backgroundImage: `linear-gradient(rgba(30, 20, 55, 0.35), rgba(30, 20, 55, 0.55)), url(${data.images.moon})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderRadius: "24px",
      }}
    >
      <div className="pmy-glow">
        <img
          className="pmy-sticker pmy-float"
          src={data.images.sleeping}
          alt="Sleeping Panda"
          style={{ width: "min(42vw, 180px)" }}
        />
      </div>

      <h1 className="pmy-title">
        {data.night?.title}
      </h1>

      <p className="pmy-sub">
        {isComplete
          ? data.night?.wishText
          : data.night?.hint}
      </p>

      {!isComplete && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "22px",
            margin: "24px 0",
          }}
        >
          {[0, 1, 2].map((index) => (
            <button
              key={index}
              type="button"
              onClick={(event) => handleStarTap(event, index)}
              disabled={tappedStars.includes(index)}
              aria-label={`Star ${index + 1}`}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "38px",
                cursor: "pointer",
                opacity: tappedStars.includes(index) ? 0.35 : 1,
                transition: "opacity 0.3s ease",
              }}
            >
              ✨
            </button>
          ))}
        </div>
      )}

      {isComplete && (
        <button
          type="button"
          className="pmy-btn"
          onClick={onComplete}
        >
          Aage chalo 💜
        </button>
      )}
    </div>
  );
}
