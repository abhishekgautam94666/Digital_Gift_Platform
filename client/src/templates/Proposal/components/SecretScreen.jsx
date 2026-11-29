
import { useEffect, useRef, useState } from "react";
import { centerOf, useEffects } from "./EkSawaalEffects";

export default function SecretScreen({ data, onDone }) {
  const { burst } = useEffects();

  const boxRef = useRef(null);
  const cvRef = useRef(null);
  const ctxRef = useRef(null);

  const st = useRef({
    down: false,
    lx: 0,
    ly: 0,
    mv: 0,
    fin: false,
  });

  const [revealed, setRevealed] = useState(false);

  // Initialize golden scratch layer
  useEffect(() => {
    const cv = cvRef.current;
    const box = boxRef.current;

    if (!cv || !box) return;

    const ctx = cv.getContext("2d");
    const d = Math.min(2, window.devicePixelRatio || 1);

    const w = box.clientWidth;
    const h = box.clientHeight;

    cv.width = w * d;
    cv.height = h * d;

    ctx.scale(d, d);

    const gold =
      getComputedStyle(box).getPropertyValue("--gold").trim() ||
      "#c9963a";

    const gradient = ctx.createLinearGradient(0, 0, w, h);

    gradient.addColorStop(0, "#f6dfa4");
    gradient.addColorStop(0.35, gold);
    gradient.addColorStop(0.6, "#fbe9bd");
    gradient.addColorStop(1, gold);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Golden texture
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * w,
        Math.random() * h,
        Math.random() * 1.8,
        0,
        6.3
      );
      ctx.fill();
    }

    // Scratch instruction
    ctx.fillStyle = "rgba(90,50,10,.75)";
    ctx.font = "600 17px Outfit, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  Yahan khurcho  ✦", w / 2, h / 2 + 6);

    // Enable scratch effect
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 46;

    ctxRef.current = ctx;
  }, []);

  // Get pointer position
  const pos = (e) => {
    const rect = cvRef.current.getBoundingClientRect();

    return [
      e.clientX - rect.left,
      e.clientY - rect.top,
    ];
  };

  // Check scratch progress
  const check = () => {
    const cv = cvRef.current;
    const ctx = ctxRef.current;
    const state = st.current;

    if (!cv || !ctx || state.fin) return;

    const pixels = ctx.getImageData(
      0,
      0,
      cv.width,
      cv.height
    ).data;

    let cleared = 0;
    let total = 0;

    for (let i = 3; i < pixels.length; i += 4 * 37) {
      total++;

      if (pixels[i] < 40) {
        cleared++;
      }
    }

    // Reveal after approximately 50% scratch
    if (total > 0 && cleared / total > 0.5) {
      state.fin = true;

      // Remove the complete golden layer
      ctx.clearRect(
        0,
        0,
        cv.width / Math.min(2, window.devicePixelRatio || 1),
        cv.height / Math.min(2, window.devicePixelRatio || 1)
      );

      setRevealed(true);

      const [x, y] = centerOf(boxRef.current);

      burst(x, y, 130, 1);

      onDone?.();
    }
  };

  // Start scratching
  const onDown = (e) => {
    const state = st.current;
    const ctx = ctxRef.current;

    if (!ctx || state.fin) return;

    e.preventDefault();

    state.down = true;

    [state.lx, state.ly] = pos(e);

    e.currentTarget.setPointerCapture(e.pointerId);

    ctx.beginPath();
    ctx.arc(state.lx, state.ly, 23, 0, 6.3);
    ctx.fill();
  };

  // Continue scratching
  const onMove = (e) => {
    const state = st.current;

    if (!state.down || state.fin) return;

    e.preventDefault();

    const ctx = ctxRef.current;
    const [x, y] = pos(e);

    ctx.beginPath();
    ctx.moveTo(state.lx, state.ly);
    ctx.lineTo(x, y);
    ctx.stroke();

    state.lx = x;
    state.ly = y;

    if (++state.mv % 8 === 0) {
      check();
    }
  };

  // Stop scratching
  const onUp = (e) => {
    st.current.down = false;

    if (
      e.currentTarget.hasPointerCapture?.(e.pointerId)
    ) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    check();
  };

  return (
    <>
      <h2>Ek chhupa raaz</h2>

      <p className="sub">
        Sone ki parat ko ungli se khurcho
      </p>

      <div className="scr" ref={boxRef}>
        {/* Hidden message */}
        <p
          className="sec"
        >
          {data?.sec || "Tum mere liye bahut khaas ho ❤️"}
        </p>

        {/* Golden scratch layer */}
        <canvas
          ref={cvRef}
          style={
            revealed
              ? {
                  opacity: 0,
                  pointerEvents: "none",
                }
              : undefined
          }
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
      </div>

      <p className=" sub sm">
        {revealed
          ? "Ab tumhe mera raaz pata chal gaya ♥"
          : ""}
      </p>
    </>
  );
}
