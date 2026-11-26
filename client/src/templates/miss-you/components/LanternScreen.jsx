
import { useRef, useState } from "react";

const LANTERN_POSITIONS = [
  { left: "30%", top: "0%" },
  { left: "70%", top: "-4%" },
  { left: "10%", top: "43%" },
  { left: "50%", top: "43%" },
  { left: "90%", top: "43%" },
];

export default function LanternScreen({
  data = {},
  onComplete,
  burstRef,
}) {
  const memories = Array.isArray(data.memories)
    ? data.memories
        .filter((item) => String(item).trim())
        .slice(0, 5)
    : [];

  const [released, setReleased] = useState([]);
  const completionCalled = useRef(false);

  const completed =
    memories.length === 0 ||
    released.length === memories.length;

  const releaseLantern = (index, event) => {
    if (released.includes(index)) return;

    const nextReleased = [...released, index];
    setReleased(nextReleased);

    burstRef?.current?.burst(
      event.currentTarget,
      22,
      false
    );

    if (
      nextReleased.length === memories.length &&
      !completionCalled.current
    ) {
      completionCalled.current = true;
      onComplete?.();
    }
  };

  return (
    <section className="my-lantern-screen">
      {/* Section heading */}
      <div className="my-screen-heading">
        <p className="my-eyebrow">
          3 / 7 · YAADEIN
        </p>

        <h2 className="my-screen-title">
          Yaadon ki <span>laalten</span>
        </h2>

        <p className="my-screen-subtitle">
          Har laalten jalao, ek yaad aasmaan tak udegi
        </p>
      </div>

      {/* Lantern arrangement */}
      {memories.length > 0 ? (
        <>
          <div className="my-lanterns my-lanterns-reference">
            {memories.map((memory, index) => {
              const isReleased = released.includes(index);

              return (
                <button
                  key={`${index}-${memory}`}
                  type="button"
                  className={`my-lantern ${
                    isReleased ? "is-flying" : ""
                  }`}
                  style={{
                    ...LANTERN_POSITIONS[index],
                    transform: "translateX(-50%)",
                  }}
                  onClick={(event) =>
                    releaseLantern(index, event)
                  }
                  disabled={isReleased}
                  aria-label={`Yaad ${index + 1} roshan karein`}
                  aria-pressed={isReleased}
                >
                  <span aria-hidden="true">
                    {isReleased ? "✨" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Memory message */}
          <div
            className={`my-memory my-lantern-message ${
              released.length > 0 ? "is-revealed" : ""
            }`}
            aria-live="polite"
          >
            <span aria-hidden="true">
              {released.length > 0 ? "💗" : ""}
            </span>

            <p>
              {released.length > 0
                ? memories[released[released.length - 1]]
                : "Kisi bhi laalten par tap karo"}
            </p>
          </div>
        </>
      ) : (
        <div className="my-memory my-lantern-message">
          <span aria-hidden="true">💗</span>
          <p>
            Hamari yaadein hamesha dil mein rahengi. ❤️
          </p>
        </div>
      )}
    </section>
  );
}
