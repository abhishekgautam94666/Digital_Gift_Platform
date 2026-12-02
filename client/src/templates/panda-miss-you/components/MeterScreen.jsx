
import React, { useState, useRef } from "react";

export default function MeterScreen({ data, onComplete, burstRef }) {
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef(null);

  const startHolding = (event) => {
    if (completed || intervalRef.current) return;

    burstRef?.current?.(event.clientX, event.clientY);

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 2, 100);

        if (next >= 100) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setCompleted(true);

          setTimeout(() => {
            onComplete?.();
          }, 1200);
        }

        return next;
      });
    }, 50);
  };

  const stopHolding = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <div className="pmy-screen">
      <div className="pmy-glow">
        <img
          className="pmy-sticker pmy-float"
          src={completed ? data.images.hugBear : data.images.heart}
          alt="Love Meter Panda"
          style={{ width: "min(48vw, 200px)" }}
        />
      </div>

      <h1 className="pmy-title">
        {data.meter?.title}
      </h1>

      <p className="pmy-sub">
        {completed
          ? data.meter?.doneText
          : data.meter?.hint}
      </p>

      <div
        style={{
          width: "min(80%, 320px)",
          height: "18px",
          margin: "20px auto",
          borderRadius: "20px",
          overflow: "hidden",
          background: "rgba(255,143,171,0.2)",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            borderRadius: "20px",
            background: "linear-gradient(90deg, #ff8fab, #c9b6ff)",
            transition: "width 0.05s linear",
          }}
        />
      </div>

      <p className="pmy-sub">
        {completed ? "∞" : `${progress}%`}
      </p>

      {!completed && (
        <button
          type="button"
          className="pmy-btn"
          onPointerDown={startHolding}
          onPointerUp={stopHolding}
          onPointerLeave={stopHolding}
          onPointerCancel={stopHolding}
          onContextMenu={(event) => event.preventDefault()}
          style={{ touchAction: "none" }}
        >
          {data.meter?.holdText}
        </button>
      )}
    </div>
  );
}
