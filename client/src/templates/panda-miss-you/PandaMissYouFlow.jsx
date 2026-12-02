
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import IntroScreen from "./components/IntroScreen";
import RainScreen from "./components/RainScreen";
import TearsScreen from "./components/TearsScreen";
import MemoriesScreen from "./components/MemoriesScreen";
import MeterScreen from "./components/MeterScreen";
import LetterScreen from "./components/LetterScreen";
import NightScreen from "./components/NightScreen";
import FinalScreen from "./components/FinalScreen";

const SCREENS = [
  IntroScreen,
  RainScreen,
  TearsScreen,
  MemoriesScreen,
  MeterScreen,
  LetterScreen,
  NightScreen,
  FinalScreen,
];

const NIGHT_INDEX = 6;

// Heart burst animation
function HeartBurst({ burstRef }) {
  const [parts, setParts] = useState([]);
  const timersRef = useRef([]);

  useEffect(() => {
    burstRef.current = (x, y, emojis = ["💗", "💕", "💖", "🐼"]) => {
      const id = `${Date.now()}-${Math.random()}`;

      const items = Array.from({ length: 14 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
        const radius = 70 + Math.random() * 90;

        return {
          k: `${id}-${i}`,
          x,
          y,
          emoji: emojis[i % emojis.length],
          dx: `${Math.cos(angle) * radius}px`,
          dy: `${Math.sin(angle) * radius - 30}px`,
          rot: `${Math.random() * 120 - 60}deg`,
        };
      });

      setParts((previous) => [...previous, ...items]);

      const timer = setTimeout(() => {
        setParts((previous) =>
          previous.filter((item) => !item.k.startsWith(`${id}-`))
        );
      }, 1300);

      timersRef.current.push(timer);
    };

    return () => {
      timersRef.current.forEach(clearTimeout);
      burstRef.current = null;
    };
  }, [burstRef]);

  return (
    <div className="pmy-burst">
      {parts.map((part) => (
        <span
          key={part.k}
          style={{
            left: part.x,
            top: part.y,
            "--dx": part.dx,
            "--dy": part.dy,
            "--rot": part.rot,
          }}
        >
          {part.emoji}
        </span>
      ))}
    </div>
  );
}

// Background floating hearts
function FloatingHearts({ night }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: 16 }, () => ({
        left: Math.random() * 100,
        size: 14 + Math.random() * 18,
        duration: 9 + Math.random() * 10,
        delay: -Math.random() * 18,
      })),
    []
  );

  return (
    <div className="pmy-bg-layer">
      {hearts.map((heart, index) => (
        <span
          key={index}
          className="pmy-bg-heart"
          style={{
            left: `${heart.left}%`,
            fontSize: heart.size,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
          }}
        >
          {night
            ? index % 2
              ? "✨"
              : "⭐"
            : index % 3
              ? "♡"
              : "🤍"}
        </span>
      ))}
    </div>
  );
}

export default function PandaMissYouFlow({ data }) {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const burstRef = useRef(null);
  const transitionTimerRef = useRef(null);

  // Move to the next screen
  const next = useCallback(() => {
    if (leaving || step >= SCREENS.length - 1) return;

    setLeaving(true);

    transitionTimerRef.current = setTimeout(() => {
      setStep((current) => Math.min(current + 1, SCREENS.length - 1));
      setLeaving(false);
    }, 520);
  }, [step, leaving]);

  // Replay complete experience
  const replay = useCallback(() => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    setLeaving(true);

    transitionTimerRef.current = setTimeout(() => {
      setStep(0);
      setLeaving(false);
    }, 520);
  }, []);

  // Cleanup pending transition
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const Screen = SCREENS[step];
  const night = step === NIGHT_INDEX;

  const theme = data?.theme || {};
  const images = data?.images || {};

  return (
    <div
      className={`pmy-root ${night ? "pmy-night" : ""}`}
      style={{
        "--pmy-primary": theme.primary,
        "--pmy-secondary": theme.secondary,
        "--pmy-text": theme.text,
        "--pmy-bg": theme.bg,
      }}
    >
      <div
        className="pmy-moon-bg"
        style={{
          backgroundImage: images.moon
            ? `url("${images.moon}")`
            : "none",
        }}
      />

      <FloatingHearts night={night} />

      <div
        key={step}
        className={
          leaving
            ? "pmy-screen-wrap pmy-leaving-wrap"
            : "pmy-screen-wrap"
        }
      >
        <div
          className={leaving ? "pmy-leaving-inner" : ""}
          style={
            leaving
              ? { animation: "pmy-screen-out .55s ease-in both" }
              : undefined
          }
        >
          <Screen
            data={data}
            onComplete={step === SCREENS.length - 1 ? undefined : next}
            burstRef={burstRef}
            onReplay={replay}
          />
        </div>
      </div>

      <div className="pmy-dots">
        {SCREENS.map((_, index) => (
          <i
            key={index}
            className={index === step ? "on" : ""}
          />
        ))}
      </div>

      <HeartBurst burstRef={burstRef} />
    </div>
  );
}
