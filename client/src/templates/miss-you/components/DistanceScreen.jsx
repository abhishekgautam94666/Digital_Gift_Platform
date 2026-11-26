
import { useEffect, useRef, useState } from "react";

export default function DistanceScreen({
  data = {},
  onComplete,
  burstRef,
}) {
  const [distance, setDistance] = useState(() => {
    const value = Number(data.distanceKm);

    return Number.isFinite(value)
      ? Math.min(50000, Math.max(1, value))
      : 1200;
  });

  const [isMet, setIsMet] = useState(false);
  const completionCalled = useRef(false);
  const completionTimer = useRef(null);

  const senderName = data.senderName || "Main";
  const recipientName = data.recipientName || "Jaan";

  useEffect(() => {
    const value = Number(data.distanceKm);

    if (Number.isFinite(value)) {
      setDistance(Math.min(50000, Math.max(1, value)));
    }
  }, [data.distanceKm]);

  useEffect(() => {
    return () => {
      if (completionTimer.current) {
        window.clearTimeout(completionTimer.current);
      }
    };
  }, []);

  const handleDistanceChange = (event) => {
    setDistance(Number(event.target.value));
    setIsMet(false);
    completionCalled.current = false;
  };

  const handleMeet = (event) => {
    if (completionCalled.current) return;

    completionCalled.current = true;
    setIsMet(true);

    burstRef?.current?.burst(
      event.currentTarget,
      55,
      true
    );

    completionTimer.current = window.setTimeout(() => {
      onComplete?.();
    }, 900);
  };

  return (
    <section className="my-distance-screen">
      <div className="my-screen-heading">
        <span className="my-screen-icon" aria-hidden="true">
          🌍
        </span>

        <p className="my-eyebrow">
          Miles apart, hearts together
        </p>

        <h2>
          Kitni bhi ho <span>doori</span>...
        </h2>

        <p className="my-screen-subtitle">
          Dil se dil ka connection kabhi kam nahi hota.
        </p>
      </div>

      <div
        className={`my-distance ${isMet ? "is-met" : ""}`}
      >
        <div className="my-avatar my-avatar-me">
          {senderName.trim().charAt(0).toUpperCase()}
        </div>

        <div className="my-avatar my-avatar-you">
          {recipientName.trim().charAt(0).toUpperCase()}
        </div>

        <div className="my-distance-line">
          <b>
            {distance.toLocaleString("en-IN")} km
          </b>
        </div>

        <span
          className="my-distance-heart"
          aria-hidden="true"
        >
          ♥
        </span>
      </div>

      <div className="my-distance-names">
        <span>{senderName}</span>
        <span>{recipientName}</span>
      </div>

      <div className="my-distance-control">
        <label htmlFor="my-distance-range">
          Hamare beech ki doori
        </label>

        <input
          id="my-distance-range"
          className="my-range"
          type="range"
          min="1"
          max="50000"
          step="1"
          value={distance}
          onChange={handleDistanceChange}
          disabled={isMet}
        />

        <div className="my-distance-value">
          <strong>
            {distance.toLocaleString("en-IN")} km
          </strong>
        </div>
      </div>

      <p className="my-distance-message">
        {isMet
          ? "Dekha? Dil toh hamesha paas hi hain. ❤️"
          : "Kaash ye doori ek pal mein khatam ho jaaye..."}
      </p>

      <button
        type="button"
        className="my-btn my-distance-button"
        onClick={handleMeet}
        disabled={isMet}
      >
        {isMet ? "Dil mil gaye ❤️" : "Dil se milo ❤️"}
      </button>
    </section>
  );
}
