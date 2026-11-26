
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

// Canvas ko parent ke size par set karta hai (retina support ke saath).
function fitCanvas(canvas) {
  const parent = canvas?.parentElement;

  if (!canvas || !parent) return null;

  const { width, height } = parent.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");

  if (!ctx) return null;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  return { ctx, width, height };
}

// Timtimate taare + kabhi-kabhi tootta taara.
export function SkyCanvas({ color = "#ffffff" }) {
  const ref = useRef(null);
  const colorRef = useRef(color);

  colorRef.current = color;

  useEffect(() => {
    const canvas = ref.current;

    if (!canvas || !canvas.parentElement) return;

    const reduced = prefersReducedMotion();

    let size = fitCanvas(canvas);

    if (!size) return;

    let stars = [];
    let shoot = null;
    let raf = 0;
    let disposed = false;

    const makeStars = () => {
      const count = Math.round(
        (size.width * size.height) / 5500
      );

      stars = Array.from({ length: count }, () => ({
        x: Math.random() * size.width,
        y: Math.random() * size.height,
        r: Math.random() * 1.3 + 0.3,
        p: Math.random() * 6.28,
        s: 0.5 + Math.random() * 1.5,
      }));
    };

    makeStars();

    const draw = (t) => {
      if (disposed || !size) return;

      const { ctx, width, height } = size;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = colorRef.current;

      for (const star of stars) {
        ctx.globalAlpha = reduced
          ? 0.7
          : 0.3 +
            0.7 *
              (0.5 +
                0.5 *
                  Math.sin((t / 1000) * star.s + star.p));

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, 6.283);
        ctx.fill();
      }

      if (!reduced) {
        if (!shoot && Math.random() < 0.004) {
          shoot = {
            x: Math.random() * width * 0.6,
            y: Math.random() * height * 0.35,
            l: 1,
          };
        }

        if (shoot) {
          const gradient = ctx.createLinearGradient(
            shoot.x,
            shoot.y,
            shoot.x - 90,
            shoot.y - 45
          );

          gradient.addColorStop(0, colorRef.current);
          gradient.addColorStop(1, "transparent");

          ctx.globalAlpha = shoot.l;
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 2;

          ctx.beginPath();
          ctx.moveTo(shoot.x, shoot.y);
          ctx.lineTo(shoot.x - 90, shoot.y - 45);
          ctx.stroke();

          shoot.x += 9;
          shoot.y += 4.5;
          shoot.l -= 0.015;

          if (shoot.l <= 0) shoot = null;
        }
      }

      ctx.globalAlpha = 1;

      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    if (reduced) {
      draw(0);
    } else {
      raf = requestAnimationFrame(draw);
    }

    const resizeObserver = new ResizeObserver(() => {
      size = fitCanvas(canvas);

      if (!size) return;

      makeStars();

      if (reduced) {
        draw(0);
      }
    });

    resizeObserver.observe(canvas.parentElement);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="my-sky"
      aria-hidden="true"
    />
  );
}

// Chamak (confetti) wala canvas.
// ref.current.burst(target, count, big)
export const BurstCanvas = forwardRef(function BurstCanvas(
  { colors },
  ref
) {
  const canvasRef = useRef(null);
  const colorsRef = useRef(colors);

  colorsRef.current = colors;

  const state = useRef({
    particles: [],
    running: false,
    raf: 0,
    size: null,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const s = state.current;

    if (!canvas || !canvas.parentElement) return;

    s.size = fitCanvas(canvas);

    if (!s.size) return;

    const resizeObserver = new ResizeObserver(() => {
      s.size = fitCanvas(canvas);
    });

    resizeObserver.observe(canvas.parentElement);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(s.raf);

      s.running = false;
      s.particles = [];
      s.size = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      // target: DOM element ya { x: 0..1, y: 0..1 }
      burst(target, count = 40, big = false) {
        const canvas = canvasRef.current;
        const s = state.current;

        if (!canvas || !s.size) return;

        const box = canvas.getBoundingClientRect();

        let x;
        let y;

        if (
          target &&
          typeof target.getBoundingClientRect === "function"
        ) {
          const rect = target.getBoundingClientRect();

          x = rect.left + rect.width / 2 - box.left;
          y = rect.top + rect.height / 2 - box.top;
        } else {
          x = (target?.x ?? 0.5) * box.width;
          y = (target?.y ?? 0.4) * box.height;
        }

        const particleCount = prefersReducedMotion()
          ? Math.min(count, 20)
          : count;

        const palette =
          colorsRef.current?.length
            ? colorsRef.current
            : ["#ffffff"];

        for (let i = 0; i < particleCount; i++) {
          const angle = Math.random() * 6.28;
          const speed =
            1.5 + Math.random() * (big ? 8 : 4.5);

          s.particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy:
              Math.sin(angle) * speed -
              (big ? 5 : 1),
            l: 1,
            c: palette[i % palette.length],
            z: big ? 3.2 : 2.2,
          });
        }

        if (s.running) return;

        s.running = true;

        const loop = () => {
          if (!s.size) {
            s.running = false;
            s.particles = [];
            return;
          }

          const { ctx, width, height } = s.size;

          ctx.clearRect(0, 0, width, height);

          s.particles = s.particles.filter(
            (particle) => particle.l > 0
          );

          for (const particle of s.particles) {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.16;
            particle.vx *= 0.99;
            particle.l -= 0.012;

            ctx.globalAlpha = Math.max(
              particle.l,
              0
            );

            ctx.fillStyle = particle.c;
            ctx.beginPath();
            ctx.arc(
              particle.x,
              particle.y,
              particle.z,
              0,
              6.283
            );
            ctx.fill();
          }

          ctx.globalAlpha = 1;

          if (s.particles.length) {
            s.raf = requestAnimationFrame(loop);
          } else {
            s.running = false;
            ctx.clearRect(0, 0, width, height);
          }
        };

        s.raf = requestAnimationFrame(loop);
      },
    }),
    []
  );

  return (
    <canvas
      ref={canvasRef}
      className="my-fx"
      aria-hidden="true"
    />
  );
});

// Timers jo component hatne par automatically clear ho jaate hain.
export function useTimers() {
  const timers = useRef(new Set());

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    };
  }, []);

  return useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);

    timers.current.add(id);

    return id;
  }, []);
}

// Text ko type hote hue dikhata hai.
export function useTypewriter(text, speed = 40, active = true) {
  const safeText = String(text ?? "");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) {
      setCount(0);
      return undefined;
    }

    if (prefersReducedMotion()) {
      setCount(safeText.length);
      return undefined;
    }

    setCount(0);

    let current = 0;

    const id = setInterval(() => {
      current += 1;
      setCount(current);

      if (current >= safeText.length) {
        clearInterval(id);
      }
    }, Math.max(1, speed));

    return () => clearInterval(id);
  }, [safeText, speed, active]);

  return safeText.slice(0, count);
}
