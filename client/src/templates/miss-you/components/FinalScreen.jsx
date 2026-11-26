
import { useEffect, useMemo, useState } from "react";

export default function FinalScreen({
  data = {},
  burstRef,
}) {
  const [remaining, setRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [hugCount, setHugCount] = useState(0);

  const recipientName = data.recipientName || "My Love";
  const senderName = data.senderName || "Yours";

  const finalLine =
    data.finalLine ||
    "Tab tak bas itna yaad rakhna, tum mere dil ke kareeb ho. ❤️";

  // Customization se selected meeting date
  const targetDate = useMemo(() => {
    if (!data.meetDate) return null;

    const dateString = String(data.meetDate).slice(0, 10);
    const date = new Date(`${dateString}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
  }, [data.meetDate]);

  useEffect(() => {
    if (!targetDate) return;

    const updateCountdown = () => {
      const difference = Math.max(
        0,
        targetDate.getTime() - Date.now()
      );

      const totalSeconds = Math.floor(difference / 1000);

      setRemaining({
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
      });
    };

    updateCountdown();

    const interval = window.setInterval(
      updateCountdown,
      1000
    );

    return () => window.clearInterval(interval);
  }, [targetDate]);

  const sendHug = (event) => {
    setHugCount((previous) => previous + 1);

    burstRef?.current?.burst(
      event.currentTarget,
      35,
      true
    );
  };

  return (
    <section className="my-final-screen">
      <div className="my-final-heading">
        <p className="my-eyebrow">7 / 7 · MILAN</p>

        <h2 className="my-final-title">
          Jaldi milenge
        </h2>
      </div>

      {/* Countdown */}
      <div className="my-countdown my-final-countdown">
        {[
          { label: "DIN", value: remaining.days },
          { label: "GHANTE", value: remaining.hours },
          { label: "MINUTE", value: remaining.minutes },
          { label: "SECOND", value: remaining.seconds },
        ].map((item) => (
          <div className="my-count-box" key={item.label}>
            <b>{item.value}</b>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {/* Final message */}
      <p className="my-final-line">
        {finalLine}
      </p>

      {/* Hug button */}
      <button
        type="button"
        className="my-btn my-hug-button"
        onClick={sendHug}
      >
        Ek jhappi bhejo 🥰
      </button>

      {/* Hug counter */}
      <p className="my-hug-count" aria-live="polite">
        Jhappiyan bheji: {hugCount}
      </p>

      <p className="my-final-signature">
        With love, {senderName} ❤️
      </p>
    </section>
  );
}
