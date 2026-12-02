
import React, { useState } from "react";

export default function TearsScreen({ data, onComplete, burstRef }) {
  const [removedTears, setRemovedTears] = useState([]);

  const totalTears = 3;
  const isComplete = removedTears.length >= totalTears;

  const handleTearTap = (event, index) => {
    if (removedTears.includes(index)) return;

    burstRef?.current?.(event.clientX, event.clientY);

    const updatedTears = [...removedTears, index];
    setRemovedTears(updatedTears);

    if (updatedTears.length === totalTears) {
      setTimeout(() => {
        onComplete?.();
      }, 700);
    }
  };

  return (
    <div className="pmy-screen">
      <div className="pmy-glow">
        <img
          className="pmy-sticker pmy-float"
          src={
            isComplete
              ? data.images.smile
              : data.images.sadCry
          }
          alt="Panda"
          style={{ width: "min(48vw, 200px)" }}
        />
      </div>

      <h1 className="pmy-title">
        {data.tears?.title}
      </h1>

      <p className="pmy-sub">
        {isComplete
          ? data.tears?.doneText
          : data.tears?.hint}
      </p>

      {!isComplete && (
        <div className="pmy-tears">
          {[0, 1, 2].map((index) => (
            <button
              key={index}
              type="button"
              onClick={(event) => handleTearTap(event, index)}
              disabled={removedTears.includes(index)}
              aria-label={`Aansu ${index + 1} pocho`}
              style={{
                opacity: removedTears.includes(index) ? 0 : 1,
                transition: "opacity 0.3s ease",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                fontSize: "32px",
                padding: "8px",
              }}
            >
              💧
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
