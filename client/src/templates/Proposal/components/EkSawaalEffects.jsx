
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

/* Shared effects context */
export const EffectsContext = createContext({
  burst: () => {},
  floatHeart: () => {},
});

export const useEffects = () => useContext(EffectsContext);

/* Element ke center ki screen position calculate karo */
export const centerOf = (el) => {
  if (!el) {
    return [
      window.innerWidth / 2,
      window.innerHeight / 2,
    ];
  }

  const rect = el.getBoundingClientRect();

  return [
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
  ];
};

/* CSS animation dobara trigger karo */
export function retrigger(el, cls) {
  if (!el) return;

  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/* Screen unmount hone par timers clean karo */
export function useTimers() {
  const cancels = useRef([]);

  useEffect(() => {
    return () => {
      cancels.current.forEach((fn) => fn());
      cancels.current = [];
    };
  }, []);

  const to = useCallback((fn, ms) => {
    const timer = setTimeout(fn, ms);

    const cancel = () => clearTimeout(timer);
    cancels.current.push(cancel);

    return cancel;
  }, []);

  const iv = useCallback((fn, ms) => {
    const timer = setInterval(fn, ms);

    const cancel = () => clearInterval(timer);
    cancels.current.push(cancel);

    return cancel;
  }, []);

  return { to, iv };
}

/* Text typing animation */
export function useTypewriter(text, speed = 35, active = true) {
  const [output, setOutput] = useState("");

  useEffect(() => {
    if (!active) {
      setOutput("");
      return undefined;
    }

    let index = 0;
    let timer;

    const tick = () => {
      setOutput(text.slice(0, index));

      if (index++ < text.length) {
        timer = setTimeout(tick, speed);
      }
    };

    tick();

    return () => clearTimeout(timer);
  }, [text, speed, active]);

  return output;
}

/* Reduced motion preference */
const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Background petals and confetti effects */
const EkSawaalEffects = forwardRef(function EkSawaalEffects(
  { theme },
  ref
) {
  const petalCanvas = useRef(null);
  const fxCanvas = useRef(null);

  const themeRef = useRef(theme);
  const api = useRef({});

  const heartId = useRef(0);
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const RM = reducedMotion();

    const pCv = petalCanvas.current;
    const fCv = fxCanvas.current;

    if (!pCv || !fCv) return undefined;

    const pc = pCv.getContext("2d");
    const c = fCv.getContext("2d");

    let petals = [];
    let particles = [];

    let running = false;
    let raf1 = 0;
    let raf2 = 0;

    /* Create a new petal */
    const newPetal = (any) => ({
      x: Math.random() * window.innerWidth,
      y: any
        ? Math.random() * window.innerHeight
        : -20,

      s: 7 + Math.random() * 9,
      r: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.04,
      vy: 0.35 + Math.random() * 0.8,
      ph: Math.random() * 6.28,
      ci: Math.floor(Math.random() * 4),
    });

    /* Resize both canvases */
    const resize = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);

      [
        [pCv, pc],
        [fCv, c],
      ].forEach(([cv, cx]) => {
        cv.width = window.innerWidth * d;
        cv.height = window.innerHeight * d;

        cv.style.width = window.innerWidth + "px";
        cv.style.height = window.innerHeight + "px";

        cx.setTransform(d, 0, 0, d, 0, 0);
      });

      petals = Array.from(
        {
          length: Math.max(
            14,
            Math.round(
              (window.innerWidth * window.innerHeight) / 26000
            )
          ),
        },
        () => newPetal(true)
      );
    };

    /* Petal animation */
    const petalLoop = (time) => {
      const PET = themeRef.current.pet || ["#ffb4c6"];

      pc.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
      );

      for (const p of petals) {
        if (!RM) {
          p.y += p.vy;
          p.x += Math.sin(time / 1400 + p.ph) * 0.5;
          p.r += p.vr;

          if (p.y > window.innerHeight + 20) {
            Object.assign(p, newPetal(false));
          }
        }

        pc.save();

        pc.translate(p.x, p.y);
        pc.rotate(p.r);

        pc.globalAlpha = 0.55;
        pc.fillStyle = PET[p.ci % PET.length];

        pc.beginPath();
        pc.ellipse(
          0,
          0,
          p.s,
          p.s * 0.55,
          0,
          0,
          6.283
        );
        pc.fill();

        pc.globalAlpha = 0.25;
        pc.fillStyle = "#fff";

        pc.beginPath();
        pc.ellipse(
          -p.s * 0.3,
          -p.s * 0.12,
          p.s * 0.35,
          p.s * 0.15,
          0,
          0,
          6.283
        );
        pc.fill();

        pc.restore();
      }

      if (!RM) {
        raf1 = requestAnimationFrame(petalLoop);
      }
    };

    /* Confetti and particle animation */
    const step = () => {
      c.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
      );

      particles = particles.filter((p) => p.l > 0);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        p.vy += 0.16;
        p.vx *= 0.99;
        p.l -= 0.012;

        c.globalAlpha = Math.max(p.l, 0);
        c.fillStyle = p.c;

        if (p.h) {
          c.font = `${p.z * 5}px sans-serif`;
          c.fillText("♥", p.x, p.y);
        } else {
          c.beginPath();
          c.arc(p.x, p.y, p.z, 0, 6.283);
          c.fill();
        }
      }

      c.globalAlpha = 1;

      if (particles.length) {
        raf2 = requestAnimationFrame(step);
      } else {
        running = false;

        c.clearRect(
          0,
          0,
          window.innerWidth,
          window.innerHeight
        );
      }
    };

    /* Create confetti burst */
    api.current.burst = (x, y, count, confetti) => {
      if (RM) count = Math.min(count, 20);

      const t = themeRef.current;

      const COLORS = [
        t.acc,
        t.gold,
        ...(t.pet || []).slice(0, 2),
      ].filter(Boolean);

      if (!COLORS.length) {
        COLORS.push("#d6336c", "#ffd29f");
      }

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * 6.28;

        const speed =
          1.5 + Math.random() * (confetti ? 8 : 4.5);

        particles.push({
          x,
          y,

          vx: Math.cos(angle) * speed,
          vy:
            Math.sin(angle) * speed -
            (confetti ? 5 : 1),

          l: 1,
          c: COLORS[i % COLORS.length],

          z: confetti ? 3.4 : 2.4,
          h: Math.random() < 0.3,
        });
      }

      if (!running && particles.length) {
        running = true;
        raf2 = requestAnimationFrame(step);
      }
    };

    resize();

    window.addEventListener("resize", resize);

    if (!RM) {
      raf1 = requestAnimationFrame(petalLoop);
    } else {
      petalLoop(0);
    }

    return () => {
      window.removeEventListener("resize", resize);

      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);

      api.current.burst = undefined;
    };
  }, []);

  /* Expose effects to EkSawaalFlow */
  useImperativeHandle(
    ref,
    () => ({
      burst: (...args) => api.current.burst?.(...args),

      floatHeart: (x, y, size = 22) => {
        const t = themeRef.current;

        const COLORS = [
          t.acc,
          t.gold,
          ...(t.pet || []).slice(0, 2),
        ].filter(Boolean);

        const id = ++heartId.current;

        const color =
          COLORS[Math.floor(Math.random() * COLORS.length)] ||
          "#d6336c";

        setHearts((previous) => [
          ...previous,
          { id, x, y, size, color },
        ]);

        setTimeout(() => {
          setHearts((previous) =>
            previous.filter((item) => item.id !== id)
          );
        }, 2600);
      },
    }),
    []
  );

  return (
    <>
      <canvas className="petals" ref={petalCanvas} />
      <canvas className="fx" ref={fxCanvas} />

      {hearts.map((heart) => (
        <i
          key={heart.id}
          className="ht"
          style={{
            left: heart.x,
            top: heart.y,
            fontSize: heart.size,
            color: heart.color,
          }}
        >
          ♥
        </i>
      ))}
    </>
  );
});

export default EkSawaalEffects;
