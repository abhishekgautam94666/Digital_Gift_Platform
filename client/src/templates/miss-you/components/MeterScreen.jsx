
import { useRef, useState, useEffect } from "react";

export default function MeterScreen({
  data = {},
  onComplete,
  burstRef,
}) {
  const [love, setLove] = useState(0);
  const [hearts, setHearts] = useState([]);
  const meterRef = useRef(null);
  const timeoutRefs = useRef([]);

  const isMax = love >= 100;
  const recipientName = data.recipientName || "Jaan";

  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach(clearTimeout);
    };
  }, []);

  const handleMeterClick = (event) => {
    if (isMax || !meterRef.current) return;

    const rect = meterRef.current.getBoundingClientRect();
    const clientX = event.clientX ?? rect.left + rect.width / 2;

    const nextLove = Math.min(love + 10, 100);
    setLove(nextLove);

    const id = `${Date.now()}-${Math.random()}`;

    setHearts((previous) => [
      ...previous,
      {
        id,
        left: Math.max(0, Math.min(clientX - rect.left, rect.width)),
      },
    ]);

    const timeoutId = window.setTimeout(() => {
      setHearts((previous) =>
        previous.filter((heart) => heart.id !== id)
      );

      timeoutRefs.current = timeoutRefs.current.filter(
        (timer) => timer !== timeoutId
      );
    }, 1300);

    timeoutRefs.current.push(timeoutId);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleMeterClick(event);
    }
  };

  const handleContinue = (event) => {
    if (!isMax) return;

    burstRef?.current?.burst(event.currentTarget, 45, true);
    onComplete?.();
  };

  return (
    <>
      <p className="my-eyebrow">A little love test 💗</p>

      <h2 className="my-title">
        Mere pyaar ka <span>meter</span>
      </h2>

      <p className="my-sub">
        {recipientName}, meter ko tap karke dekho mera pyaar kitna hai.
      </p>

      <div className="my-meter-wrap">
        <div
          ref={meterRef}
          className="my-meter"
          onClick={handleMeterClick}
          onKeyDown={handleKeyDown}
          role="button"
          tabIndex={0}
          aria-label={`Love meter ${love}%. Tap to increase`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={love}
        >
          <div
            className="my-meter-fill"
            style={{ height: `${love}%` }}
          />

          <div className="my-meter-heart" aria-hidden="true">
            ❤️
          </div>

          {hearts.map((heart) => (
            <span
              key={heart.id}
              className="my-float-heart"
              style={{ left: `${heart.left}px` }}
              aria-hidden="true"
            >
              ♥
            </span>
          ))}
        </div>
      </div>

      <p className={`my-meter-value ${isMax ? "is-max" : ""}`}>
        {isMax ? "Infinite Love ❤️" : `${love}%`}
      </p>

      <div
        className="my-meter-bar"
        role="progressbar"
        aria-label="Love level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={love}
      >
        <b style={{ width: `${love}%` }} />
      </div>

      <p className="my-sub">
        {isMax
          ? "Mera pyaar kabhi khatam nahi hoga! ❤️"
          : "Tap karo... mera pyaar unlimited hai!"}
      </p>

      <button
        type="button"
        className="my-btn"
        onClick={handleContinue}
        disabled={!isMax}
      >
        Aage chalo →
      </button>
    </>
  );
}
