
import { useEffect, useMemo, useRef, useState } from "react";
import { splitLines } from "../data/defaultEkSawaalData";
import { centerOf, useEffects, useTimers } from "./EkSawaalEffects";

export default function PromisesScreen({ data, onDone }) {
  const { burst } = useEffects();
  const { to } = useTimers();

// Har promise ko alag item mein read karo
const promises = useMemo(() => {
  const value = data?.prom || "";

  const lines = Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : splitLines(value);

  return lines.slice(0, 5);
}, [data?.prom]);

  const rowRef = useRef(null);
  const completedRef = useRef(false);
  const readyNotifiedRef = useRef(false);

  const [lit, setLit] = useState(() =>
    promises.map(() => false)
  );

  const [message, setMessage] = useState({
    text: "Kisi bhi diye ko chhuo",
    index: 0,
  });

  useEffect(() => {
    if (promises.length === 0 && !completedRef.current) {
      completedRef.current = true;
      readyNotifiedRef.current = true;
      onDone?.();
    }
  }, [promises.length, onDone]);

  const lightDiya = (index, event) => {
    if (lit[index] || completedRef.current) return;

    const nextLit = lit.map((value, i) =>
      i === index ? true : value
    );

    setLit(nextLit);

    setMessage({
      text: promises[index],
      index: message.index + 1,
    });

    const [x, y] = centerOf(event.currentTarget);
    burst(x, y - 20, 28, 0);

    if (nextLit.every(Boolean)) {
      completedRef.current = true;

      to(() => {
        const [x2, y2] = centerOf(rowRef.current);
        burst(x2, y2, 120, 1);
      }, 450);

      // Notify parent that all promises are complete.
      // Navigation must happen only when user clicks Aage.
      if (!readyNotifiedRef.current) {
        readyNotifiedRef.current = true;
        onDone?.();
      }
    }
  };

  return (
    <div className="promises-screen">
     
      <h2>Mere vaade</h2>

      <p className="sub">
        Har diya jalao, ek vaada roshan hoga
      </p>

      <div className="diyas" ref={rowRef}>
        {promises.map((_, index) => (
          <button
            key={index}
            type="button"
            className={`diya ${lit[index] ? "on" : ""}`}
            onClick={(event) => lightDiya(index, event)}
            aria-label={`Diya ${index + 1} jalao`}
            aria-pressed={Boolean(lit[index])}
            disabled={Boolean(lit[index])}
          >
            <span className="fl" />
            <span className="bw" />
          </button>
        ))}
      </div>

      <div
        className={`mc  ${message.index ? "pop" : ""}`}
        key={message.index}
        aria-live="polite"
      >
        {message.text}
      </div>
    </div>
  );
}
