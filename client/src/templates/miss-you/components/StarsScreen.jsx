
import { useState } from "react";

const starPositions = [
  { x: 25, y: 35 },
  { x: 35, y: 12 },
  { x: 50, y: 28 },
  { x: 65, y: 12 },
  { x: 75, y: 35 },
  { x: 50, y: 80 },
];

// Heart outline connection order
const connections = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 0],
];

export default function StarsScreen({ onComplete, burstRef }) {
  const [selectedStars, setSelectedStars] = useState([]);

  const isFull = selectedStars.length === 6;

  // Message sirf tab dikhega jab neeche wala
  // 6th star select ho aur baaki 5 bhi select hon.
  const bottomStarSelected =
    selectedStars.includes(5) && isFull;

  const handleStarClick = (index, event) => {
    if (selectedStars.includes(index)) return;

    setSelectedStars((previous) => [...previous, index]);

    burstRef?.current?.burst(
      event.currentTarget,
      12,
      false
    );
  };

  return (
    <section className="my-stars-screen">
      <div className="my-stars-heading">
        <p className="my-eyebrow">5 / 7 · TAARE</p>

        <h2 className="my-stars-title">
          Dil ke taare
        </h2>

        <p className="my-stars-subtitle">
          Saare taare jodo aur dekho kya banta hai
        </p>
      </div>

      <div className={`my-stars-reference ${isFull ? "is-full" : ""}`}>
        <svg
          className="my-stars-connections"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {connections.map(([from, to], index) => {
            const start = starPositions[from];
            const end = starPositions[to];

            const isConnected =
              selectedStars.includes(from) &&
              selectedStars.includes(to);

            return (
              <line
                key={index}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                className={isConnected ? "is-connected" : ""}
              />
            );
          })}
        </svg>

        {starPositions.map((position, index) => {
          const isSelected = selectedStars.includes(index);

          return (
            <button
              key={index}
              type="button"
              className={`my-star ${isSelected ? "is-on" : ""}`}
              style={{
                left: `${position.x}%`,
                top: `${position.y}%`,
              }}
              onClick={(event) => handleStarClick(index, event)}
              aria-label={`Taara ${index + 1} chhuyein`}
              aria-pressed={isSelected}
            >
              <span aria-hidden="true">
                {isSelected ? "✦" : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`my-stars-message ${
          bottomStarSelected ? "is-revealed" : ""
        }`}
        aria-live="polite"
      >
        {bottomStarSelected ? (
          <>
            <span aria-hidden="true">💗</span>
            <p>Tumhara saath, hamesha ❤️</p>
          </>
        ) : (
          <p>Kisi taare ko chhuo</p>
        )}
      </div>
    </section>
  );
}
