
import { useEffect, useRef, useState } from "react";

export default function CallScreen({
  data = {},
  onComplete,
  burstRef,
}) {
  const [status, setStatus] = useState("ringing");
  const [elapsed, setElapsed] = useState(0);
  const [sliderValue, setSliderValue] = useState(0);

  const completionCalled = useRef(false);
  const sliderRef = useRef(null);
  const dragging = useRef(false);
  const answerTimeoutRef = useRef(null);

  const senderName = data.senderName || "Someone special";
  const recipientName = data.recipientName || "You";

  const voiceMessage =
    data.voiceMessage ||
    "I miss you so much. Kaash tum abhi mere paas hote. ❤️";

  const completeCall = () => {
    setStatus("connected");
    setSliderValue(0);
  };

  const answerCall = (event) => {
    if (status !== "ringing") return;

    setStatus("connecting");
    setSliderValue(100);

    burstRef?.current?.burst(
      event?.currentTarget,
      25,
      false
    );

    answerTimeoutRef.current = window.setTimeout(() => {
      completeCall();
      answerTimeoutRef.current = null;
    }, 900);
  };

  const handlePointerDown = (event) => {
    if (status !== "ringing") return;

    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragging.current || status !== "ringing") return;

    const rect = sliderRef.current?.getBoundingClientRect();

    if (!rect) return;

    const percentage = Math.max(
      0,
      Math.min(
        100,
        ((event.clientX - rect.left) / rect.width) * 100
      )
    );

    setSliderValue(percentage);

    if (percentage >= 85) {
      dragging.current = false;
      answerCall(event);
    }
  };

  const handlePointerUp = () => {
    if (!dragging.current) return;

    dragging.current = false;
    setSliderValue(0);
  };

  useEffect(() => {
    if (status !== "connected") return;

    const interval = window.setInterval(() => {
      setElapsed((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status]);

  useEffect(() => {
    return () => {
      if (answerTimeoutRef.current) {
        window.clearTimeout(answerTimeoutRef.current);
      }

      dragging.current = false;
    };
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const handleEndCall = () => {
    setStatus("ended");
  };

  const handleContinue = () => {
    if (completionCalled.current) return;

    completionCalled.current = true;
    onComplete?.();
  };

  return (
    <section className="my-call-screen">
      {/* Section heading */}
      <div className="my-call-heading">
        <p className="my-eyebrow">4 / 7 · CALL</p>

        <h2 className="my-call-title">
          Raat ko ek call aaya
        </h2>
      </div>

      {/* Phone card */}
      <div
        className={`my-phone my-phone-reference ${
          status === "ringing" ? "is-ringing" : ""
        } ${status === "connected" ? "is-on" : ""}`}
      >
        <div className="my-call-avatar-wrap">
          <div className="my-ring" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>

          <div className="my-caller">
            {senderName.charAt(0).toUpperCase()}
          </div>
        </div>

        <h3 className="my-call-name">{senderName}</h3>

        <p className="my-call-status" aria-live="polite">
          {status === "ringing"
            ? "Calling..."
            : status === "connecting"
              ? "Connecting..."
              : status === "connected"
                ? "Connected with love ❤️"
                : "Call ended"}
        </p>

        {status === "connected" && (
          <>
            <p className="my-call-time">
              {formatTime(elapsed)}
            </p>

            <div className="my-wave" aria-hidden="true">
              {Array.from({ length: 9 }, (_, index) => (
                <i
                  key={index}
                  style={{
                    animationDelay: `${index * 0.1}s`,
                  }}
                />
              ))}
            </div>

            <div className="my-voice" aria-live="polite">
              {voiceMessage}
            </div>

            <button
              type="button"
              className="my-btn my-call-end"
              onClick={handleEndCall}
            >
              End Call ❤️
            </button>
          </>
        )}

        {status === "ringing" && (
          <div
            className="my-slide my-call-slider"
            ref={sliderRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="group"
            aria-label="Swipe right to answer"
          >
            <span>Uthane ke liye slide karo →</span>

            <button
              type="button"
              className="my-knob"
              style={{
                left: `calc(3px + ${sliderValue * 0.5}%)`,
              }}
              aria-label="Answer call"
              onClick={answerCall}
            >
              ♡
            </button>
          </div>
        )}

        {status === "connecting" && (
          <div className="my-call-connecting">
            <span className="my-call-loader" />
            Connecting your hearts...
          </div>
        )}

        {status === "ended" && (
          <div className="my-call-ended">
            <p>Call ended, but the love stays forever. ❤️</p>

            <button
              type="button"
              className="my-btn"
              onClick={handleContinue}
            >
              Continue →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
