
import React, { useState } from "react";

export default function RainScreen({ data, onComplete, burstRef }) {
  const [tapCount, setTapCount] = useState(0);

  const handleCloudTap = (event) => {
    const nextCount = tapCount + 1;
    setTapCount(nextCount);

    burstRef?.current?.(event.clientX, event.clientY);

    if (nextCount >= 3) {
      onComplete?.();
    }
  };

  return (
    <div className="pmy-screen">
      <div className="pmy-glow">
        <img
          className="pmy-sticker pmy-float"
          src={data.images.rainCry}
          alt="Crying Panda"
          style={{ width: "min(48vw, 200px)" }}
        />
      </div>

      <h1 className="pmy-title">
        {data.rain?.title}
      </h1>

      <p className="pmy-sub">
        {data.rain?.subtitle}
      </p>

      <button
        type="button"
        className="pmy-btn"
        onClick={handleCloudTap}
      >
        {data.rain?.hint}
      </button>

      <p className="pmy-sub">
        {tapCount > 0 && `${tapCount}/3`}
      </p>
    </div>
  );
}
