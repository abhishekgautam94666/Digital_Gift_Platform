
import { useEffect, useMemo, useRef, useState } from "react";
import { splitLines } from "../data/defaultEkSawaalData";
import { centerOf, useEffects } from "./EkSawaalEffects";

const PETAL = "M0 4 C-9 -8 -25 -35 -15 -53 C-8 -68 8 -68 15 -53 C25 -35 9 -8 0 4Z";

const PETAL_LAYERS = [
  { count: 5, scale: 0.72, rotation: -18 },
  { count: 6, scale: 0.9, rotation: 12 },
  { count: 8, scale: 1.08, rotation: 0 },
  { count: 10, scale: 1.22, rotation: 18 },
];

export default function RoseScreen({ data, onDone }) {
  const { burst } = useEffects();
  const roseRef = useRef(null);
  const timerRef = useRef(null);
  const [taps, setTaps] = useState(0);

 // Har reason ko alag line mein read karo
const reasons = useMemo(() => {
  const value = data?.rsn || "";

  const lines = Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : splitLines(value);

  return lines.length
    ? lines.slice(0, 5)
    : [
        "Kyunki tum tum ho ❤️",
        "Tumhari smile bahut pyari hai",
        "Tum mujhe samajhti ho",
        "Tum meri khushi ho",
        "Tum meri pehli pasand ho ❤️",
      ];
}, [data?.rsn]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const onTap = () => {
    if (taps >= 5) return;

    const nextTap = taps + 1;
    setTaps(nextTap);

    const [x, y] = centerOf(roseRef.current);
    burst(x, y - 30, nextTap === 5 ? 140 : 24, nextTap === 5 ? 1 : 0);

    if (nextTap === 5) {
      timerRef.current = setTimeout(() => {
        onDone?.();
      }, 1100);
    }
  };

  return (
    <>
      <h2 className="rose-title">Ek gulaab, paanch wajahein</h2>

      <p className="sub">
        Gulaab ko tap karte raho, woh khilta jayega
      </p>

      <button
        type="button"
        ref={roseRef}
        className={`rose rose-bloom stage-${taps}`}
        onClick={onTap}
        disabled={taps >= 5}
        aria-label="Gulaab ko tap karo"
      >
        <svg viewBox="0 0 200 250" aria-hidden="true">
          <defs>
            <linearGradient id="rosePetalGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--pet, var(--acc))" />
              <stop offset="100%" stopColor="var(--acc)" />
            </linearGradient>

            <radialGradient id="roseCenterGradient">
              <stop offset="0%" stopColor="#f8a0b9" />
              <stop offset="100%" stopColor="var(--acc)" />
            </radialGradient>
          </defs>

          {/* Curved green stem */}
          <path
            className="rose-stem"
            d="M100 112 C94 151 105 195 100 248"
            fill="none"
            stroke="#3f9660"
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Leaves */}
          <g className="rose-leaves">
            <path
              d="M101 181 C119 157 148 161 157 170 C144 188 119 193 101 181Z"
              fill="#4fa56b"
            />
            <path
              d="M99 207 C80 187 55 191 47 199 C62 216 84 217 99 207Z"
              fill="#4fa56b"
            />
            <path
              d="M105 178 Q130 169 150 171"
              fill="none"
              stroke="#78bd83"
              strokeWidth="1.5"
              opacity=".65"
            />
            <path
              d="M95 205 Q70 197 54 200"
              fill="none"
              stroke="#78bd83"
              strokeWidth="1.5"
              opacity=".65"
            />
          </g>

          {/* Flower petals: each layer opens progressively */}
          <g className="rose-flower" transform="translate(100 91)">
            {PETAL_LAYERS.map((layer, layerIndex) => (
              <g
                key={layerIndex}
                className={`rose-petal-layer layer-${layerIndex} ${
                  taps >= layerIndex + 2 ? "open" : ""
                }`}
              >
                {Array.from({ length: layer.count }, (_, i) => (
                  <path
                    key={i}
                    className="rose-petal"
                    d={PETAL}
                    transform={`rotate(${
                      layer.rotation + (i * 360) / layer.count
                    }) scale(${layer.scale})`}
                  />
                ))}
              </g>
            ))}

            {/* Closed bud visible from the first tap */}
            <g className={`rose-bud ${taps >= 2 ? "bud-open" : ""}`}>
              <path
                d="M0 9 C-20 3 -24 -19 -14 -35 C-7 -47 7 -47 14 -35 C24 -19 20 3 0 9Z"
                fill="var(--acc)"
              />
              <path
                d="M-7 -13 C-9 -27 7 -31 10 -19 C13 -10 3 -7 1 -14"
                fill="none"
                stroke="rgba(255,255,255,.55)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>

            {/* Glowing rose center */}
            <g className={`rose-heart ${taps >= 2 ? "visible" : ""}`}>
              <circle r="15" fill="url(#roseCenterGradient)" />
              <path
                d="M-7 2 C-12 -8 -1 -15 5 -8 C12 -1 3 8 -2 9 C-5 7 -7 5 -7 2Z"
                fill="var(--pet, #f5a0ba)"
              />
              <path
                d="M-2 -5 C-7 -12 3 -15 7 -8"
                fill="none"
                stroke="rgba(255,255,255,.7)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </button>

      {/* Personalized reason */}
      <div className={`mc ${taps ? "pop" : ""}`} key={taps}>
        {taps > 0
          ? reasons[Math.min(taps - 1, reasons.length - 1)]
          : "Pehli wajah ke liye tap karo"}
      </div>

      <p className="sub sm">
        {taps} / 5{" "}
        {taps === 5 ? "· Gulaab khil gaya ❤️" : "taps"}
      </p>
    </>
  );
}
