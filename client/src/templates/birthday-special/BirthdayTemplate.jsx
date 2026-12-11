

import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useParams } from "react-router-dom";
import api from "../../services/api";
import "./BirthdayTemplate.css";

const CONFETTI = ["🍒", "🎀", "⭐", "🩷", "🎉", "✨"];
/* wavy photo-frame outline (same shape for every frame) */
const WAVY = (() => {
  const p = [], m = 60, a = 2.2, n = 6;
  const s = (t) => a + a * Math.sin(t * n * 6.283);
  for (let i = 0; i <= m; i++) p.push([(i / m) * 100, s(i / m)]);
  for (let i = 0; i <= m; i++) p.push([100 - s(i / m), (i / m) * 100]);
  for (let i = 0; i <= m; i++) p.push([100 - (i / m) * 100, 100 - s(i / m)]);
  for (let i = 0; i <= m; i++) p.push([s(i / m), 100 - (i / m) * 100]);
  return "polygon(" + p.map((q) => q[0].toFixed(1) + "% " + q[1].toFixed(1) + "%").join(",") + ")";
})();

/* ---------- small building blocks ---------- */
const Defs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <symbol id="bd-bw" viewBox="0 0 80 56">
      <path d="M40 28C30 8 6 2 4 16c-2 14 20 18 36 12z" fill="currentColor" />
      <path d="M40 28C50 8 74 2 76 16c2 14-20 18-36 12z" fill="currentColor" />
      <path d="M38 30L22 54l12-6 6-14zM42 30l16 24-12-6-6-14z" fill="currentColor" />
      <rect x="33" y="21" width="14" height="15" rx="5" fill="currentColor" />
      <path d="M10 14c10-4 20 0 26 10M70 14c-10-4-20 0-26 10M40 22v12" stroke="#fff" strokeOpacity=".38" strokeWidth="2" fill="none" />
    </symbol>
    <symbol id="bd-st" viewBox="0 0 80 80">
      <path d="M40 8L48.8 29.9 72.3 31.5 54.3 46.6 60 69.5 40 57 20 69.5 25.7 46.6 7.7 31.5 31.2 29.9Z" fill="#f2e27a" stroke="#6a4fa8" strokeWidth="3" strokeDasharray="4 3" strokeLinejoin="round" />
      <path d="M40 20L44 32 56 33 47 41 50 53 40 46 30 53 33 41 24 33 36 32Z" fill="#fff6b0" opacity=".7" />
    </symbol>
    <symbol id="bd-ch" viewBox="0 0 80 80">
      <path d="M8 40C8 20 22 8 40 8s32 12 32 32-14 32-32 32S8 60 8 40z" fill="#fff3ea" stroke="#f1d3c3" strokeWidth="2" />
      <path d="M27 48C29 34 35 24 42 18M53 48C51 34 47 24 42 18" stroke="#4d8a3e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="27" cy="53" r="13" fill="#d12a3c" /><circle cx="53" cy="53" r="13" fill="#d12a3c" />
      <ellipse cx="22" cy="48" rx="4" ry="2.6" fill="#fff" opacity=".75" transform="rotate(-30 22 48)" />
      <ellipse cx="48" cy="48" rx="4" ry="2.6" fill="#fff" opacity=".75" transform="rotate(-30 48 48)" />
      <path d="M42 20c-8-8-14-2-12 3 2 5 9 3 12-3zM42 20c8-8 14-2 12 3-2 5-9 3-12-3z" fill="#b58be0" />
      <circle cx="42" cy="20" r="3.5" fill="#8f6ad0" />
    </symbol>
  </svg>
);
const Bow = ({ cls = "", style }) => (
  <svg className={"bow " + cls} style={style} aria-hidden="true"><use href="#bd-bw" /></svg>
);
const Sticker = ({ id, style }) => (
  <svg className="stk" style={style} aria-hidden="true"><use href={"#bd-" + id} /></svg>
);

function Photo({ id, photos = {}, wavy }) {
  const photo = photos?.[id];
  const src = typeof photo === "string" ? photo : photo?.url || "";
  const style = {
    backgroundImage: src ? `url(${src})` : undefined,
    clipPath: wavy ? WAVY : undefined,
  };

  return (
    <div className={"ph ro" + (src ? " has" : "")} style={style} aria-label={src ? "Gift photo" : "Photo not available"}>
      {!src && <span aria-hidden="true">🍒</span>}
    </div>
  );
}
const Wavy = (props) => (
  <div className="wvo" style={{ clipPath: WAVY }}><Photo {...props} wavy /></div>
);
const Pol = ({ id, label, photos, r = -3, cap, style, tape, small }) => {
  return (
    <div className="gp" style={{ "--r": r + "deg", ...(small ? { padding: 7 } : null), ...style }}>
      <div className="mt" style={small ? { padding: 5 } : undefined}>
        <Photo id={id} label={label} photos={photos} />
        {cap && <div className="cap">{cap}</div>}
      </div>
      {tape && <i className="gt" style={{ top: -10, left: "50%", marginLeft: -44, "--t": "-4deg" }} />}
    </div>
  );
};

/* ---------- main component ---------- */
export default function BirthdayTemplate({ data, loading = false, music, sound = true }) {
  const root = useRef(null);
  const location = useLocation();
  const { shareToken } = useParams();
  const [fetchedGift, setFetchedGift] = useState(null);
  const [giftLoading, setGiftLoading] = useState(Boolean(shareToken));
  const [giftError, setGiftError] = useState("");
  const audioTimer = useRef(0);
  const sfxCtx = useRef(null);
  const master = useRef(null);
  const silent = useRef(null);
  const bgm = useRef(null);
  const [sfxOn, setSfxOn] = useState(sound);

  // Public gift links load their saved gift from the backend using the share token.
  useEffect(() => {
    if (!shareToken) {
      setGiftLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchGift = async () => {
      try {
        setGiftLoading(true);
        setGiftError("");
        const response = await api.get(`/api/gifts/${shareToken}`, {
          signal: controller.signal,
        });
        setFetchedGift(response.data?.gift || null);
      } catch (error) {
        if (error.name === "CanceledError" || error.code === "ERR_CANCELED") return;
        setGiftError(
          error.response?.data?.message || "Gift load nahi ho paya. Link check karein."
        );
      } finally {
        if (!controller.signal.aborted) setGiftLoading(false);
      }
    };

    fetchGift();
    return () => controller.abort();
  }, [shareToken]);

  // Preview gets customData from checkout navigation; public links use the fetched gift.
  const previewData =
    location.state?.customData ||
    location.state?.gift?.customData ||
    location.state?.gift ||
    null;
  const sourceData = fetchedGift || data || previewData || {};
  const cfg = sourceData?.customData?.birthdaySpecial || sourceData?.birthdaySpecial || sourceData || {};
  const wishes = Array.isArray(cfg.wishes) ? cfg.wishes : [];
  const photos = cfg.photos && typeof cfg.photos === "object" ? cfg.photos : {};
  const [openWish, setOpenWish] = useState({});
  const [cakeOff, setCakeOff] = useState(false);
  const [envOpen, setEnvOpen] = useState(false);
  const [wishMsg, setWishMsg] = useState("");
  const [playing, setPlaying] = useState(false);
  const [fx, setFx] = useState([]);

  /* reveal on scroll + hint timer */
  useEffect(() => {
    // Wait until the gift data and main content are ready
    if (loading || giftLoading || giftError || !root.current) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target
              .querySelectorAll(".rv")
              .forEach((element) => element.classList.add("in"));
          }
        });
      },
      { threshold: 0.2 }
    );

    root.current.querySelectorAll(".sec").forEach((section) => {
      io.observe(section);
    });

    return () => io.disconnect();
  }, [loading, giftLoading, giftError]);

  /* confetti */
  const boom = () => {
    const id = Date.now();
    setFx((a) => [...a, ...Array.from({ length: 46 }, (_, i) => ({
      k: id + "-" + i, e: CONFETTI[i % 6], l: Math.random() * 100, d: 2 + Math.random() * 2.5, dl: Math.random(),
    }))]);
    setTimeout(() => setFx((a) => a.filter((x) => !x.k.startsWith(id + "-"))), 6000);
  };

  /* ---------- audio: Web Audio, no audio files needed ---------- */
  const getAC = useCallback(() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sfxCtx.current) sfxCtx.current = new AC();
    return sfxCtx.current;
  }, []);
  // run fn only once the audio context is really running (avoids silent first sound)
  const withAC = useCallback((fn) => {
    const ac = getAC();
    if (!ac) return;
    if (ac.state === "running") fn(ac);
    else ac.resume().then(() => fn(ac)).catch(() => { });
  }, [getAC]);

  // browsers (and iPhone) keep sound locked until the first touch/click
  useEffect(() => {
    const evs = ["pointerdown", "touchend", "keydown", "click"];
    const unlock = () => {
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { }
      const ac = getAC();
      if (ac) {
        if (ac.state !== "running") ac.resume().catch(() => { });
        const s = ac.createBufferSource();
        s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0);
      }
      try { // silent <audio> lets sound play on iPhone even when the silent switch is on
        const a = new Audio("data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");
        a.loop = true; a.play().catch(() => { }); silent.current = a;
      } catch (e) { }
      evs.forEach((ev) => document.removeEventListener(ev, unlock, true));
    };
    evs.forEach((ev) => document.addEventListener(ev, unlock, true));
    return () => {
      evs.forEach((ev) => document.removeEventListener(ev, unlock, true));
      if (silent.current) { silent.current.pause(); silent.current = null; }
      if (sfxCtx.current) { try { sfxCtx.current.close(); } catch (e) { } sfxCtx.current = null; }
    };
  }, [getAC]);

  const sfx = useCallback((kind) => {
    if (!sfxOn) return;
    withAC((ac) => {
      const tone = (f, d, type = "sine", v = 0.18, at = 0, slide = 0) => {
        const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
      };
      const whoosh = (d = 0.5, v = 0.14) => {
        const len = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
        src.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2;
        f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2800, t + d);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t);
      };
      if (kind === "cherry") { tone(700, 0.1, "sine", 0.28, 0, 0.5); tone(880, 0.14, "triangle", 0.2, 0.06); tone(1320, 0.2, "sine", 0.16, 0.12); tone(1760, 0.26, "sine", 0.12, 0.18); }
      else if (kind === "open") { whoosh(0.5, 0.2); tone(784, 0.4, "sine", 0.22, 0.2); tone(1047, 0.55, "sine", 0.18, 0.32); }
      else if (kind === "boom") { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, "triangle", 0.18, i * 0.07)); whoosh(0.6, 0.12); }
      else if (kind === "star") { [523, 587, 659, 784, 880, 1047, 1319].forEach((f, i) => tone(f, 0.45, "sine", 0.15, i * 0.09)); }
      else if (kind === "photo") { tone(420, 0.07, "sine", 0.22); tone(640, 0.1, "sine", 0.18, 0.06); }
      else { tone(620, 0.06, "square", 0.08); } // "tap"
    });
  }, [sfxOn, withAC]);

  /* happy birthday melody (or your own mp3 via the "music" prop) */
  const stopHB = useCallback(() => {
    if (master.current) {
      try { master.current.gain.cancelScheduledValues(0); master.current.gain.value = 0; master.current.disconnect(); } catch (e) { }
      master.current = null;
    }
    if (bgm.current) { bgm.current.pause(); bgm.current = null; }
    clearTimeout(audioTimer.current);
    setPlaying(false);
  }, []);
  const playHB = useCallback(() => {
    stopHB();
    if (music) {
      const a = new Audio(music);
      a.loop = true;
      bgm.current = a;
      setPlaying(true);
      a.play().catch(() => setPlaying(false));
      return;
    }
    withAC((ac) => {
      const mg = (master.current = ac.createGain());
      mg.gain.value = 1; mg.connect(ac.destination);
      const N = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 466.16, H: 523.25 };
      const q = [["C", .75], ["C", .25], ["D", 1], ["C", 1], ["F", 1], ["E", 2], ["C", .75], ["C", .25], ["D", 1], ["C", 1], ["G", 1], ["F", 2],
      ["C", .75], ["C", .25], ["H", 1], ["A", 1], ["F", 1], ["E", 1], ["D", 1], ["B", .75], ["B", .25], ["A", 1], ["F", 1], ["G", 1], ["F", 2]];
      let t = ac.currentTime + 0.05;
      const bt = 0.46;
      q.forEach(([n, d]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "triangle"; o.frequency.value = N[n];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.3, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + d * bt * 0.95);
        o.connect(g); g.connect(mg);
        o.start(t); o.stop(t + d * bt);
        t += d * bt;
      });
      setPlaying(true);
      audioTimer.current = setTimeout(stopHB, (t - ac.currentTime) * 1000);
    });
  }, [stopHB, music, withAC]);
  useEffect(() => stopHB, [stopHB]);

  const blow = () => { setCakeOff(true); boom(); sfx("boom"); playHB(); };
  const replay = () => {
    sfx("tap"); stopHB(); setCakeOff(false); setEnvOpen(false); setWishMsg(""); setOpenWish({});
    root.current.scrollIntoView({ behavior: "smooth" });
  };
  if (giftError) {
    return (
      <div className="bd-root" ref={root} style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <div className="big" role="alert">{giftError}</div>
      </div>
    );
  }

  if (loading || giftLoading)
    return (
      <div className="bd-root" ref={root} style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div className="big">🍒 Loading…</div>
      </div>
    );

  return (
    <div className="bd-root" ref={root}>
      <Defs />
      <button className="mus" onClick={() => (playing ? stopHB() : playHB())} aria-label="Music">{playing ? "⏹" : "🎵"}</button>
      <button className="snd" onClick={() => setSfxOn((v) => !v)} aria-label="Sound effects on/off">{sfxOn ? "🔊" : "🔇"}</button>


      {/* 1 cover */}
      <section className="sec gh">
        <div className="pc rv" style={{ transform: "rotate(-1.5deg)" }}>
          <Bow style={{ top: -30, left: -16, transform: "rotate(-14deg)" }} />
          <Bow style={{ top: -30, right: -16, transform: "rotate(14deg) scaleX(-1)" }} />
          <Sticker id="ch" style={{ bottom: -26, right: -14 }} />
          <Sticker id="st" style={{ top: "38%", left: -30, width: "clamp(40px,12vw,60px)", height: "clamp(40px,12vw,60px)", animationDelay: "1s" }} />
          <p className="sc" style={{ marginTop: 16 }}>Aaj ka din sirf tumhara hai</p>
          <h1 className="t1">Happy<br />Birthday</h1>
          <div className="sc" style={{ fontSize: "clamp(30px,9vw,44px)", color: "var(--red)" }}>{cfg.name} 🎀</div>
          <Wavy id="cover" photos={photos} />
        </div>
        <p className="sc" style={{ background: "var(--cream)", padding: "4px 20px", borderRadius: 20, boxShadow: "0 3px 8px rgba(143,27,49,.3)" }}>Neeche scroll karo ↓</p>
      </section>

      {/* 2 memories poster */}
      <section className="sec">
        <i className="torn" />
        <h2 className="t2 rv" style={{ marginTop: 20 }}>Hamari Yaadein</h2>
        <div className="poster rv">
          <div className="strip">
            <Bow cls="p" style={{ top: -18, left: -14, width: "clamp(40px,13vw,60px)", height: "auto", transform: "rotate(-12deg)" }} />
            <Wavy id="s1" photos={photos} />
            <Wavy id="s2" photos={photos} />
            <Wavy id="s3" photos={photos} />
            <Bow cls="p" style={{ bottom: -16, right: -12, width: "clamp(38px,12vw,56px)", height: "auto", transform: "rotate(18deg)" }} />
          </div>
          <div className="p1">
            <Pol id="s4" photos={photos} r={3} />
            <Bow style={{ top: -34, right: -20, transform: "rotate(12deg)" }} />
          </div>
          <div className="p2">
            <Pol id="s5" photos={photos} r={-3} />
            <Bow style={{ top: -32, left: -22, transform: "rotate(-12deg)" }} />
            <i className="gt" style={{ bottom: -4, right: -22, "--t": "-38deg" }} />
          </div>
          <i className="gt" style={{ top: "31%", left: "31%", "--t": "42deg" }} />
          <Sticker id="st" style={{ top: -4, left: "35%", width: "clamp(40px,12vw,58px)", height: "clamp(40px,12vw,58px)" }} />
          <Sticker id="ch" style={{ top: "41%", right: -10, animationDelay: ".8s" }} />
          <Sticker id="st" style={{ bottom: -6, left: -6, width: "clamp(54px,18vw,84px)", height: "clamp(54px,18vw,84px)", animationDelay: "1.4s" }} />
        </div>
      </section>

      {/* 3 cherry wishes */}
      <section className="sec gh">
        <div className="pc wide rv">
          <Bow style={{ top: -30, left: "50%", marginLeft: -42 }} />
          <h2 className="t2" style={{ marginTop: 16 }}>Cherry Wishes</h2>
          <p className="sub" style={{ margin: 0 }}>Har cherry par tap karo, andar ek wish chhupi hai.</p>
          <div className="chs">
            {wishes.map((w, i) => (
              <div key={i} className={"chy" + (openWish[i] ? " on" : "")}>
                <button className="cb" aria-label="Wish kholo" onClick={() => { sfx("cherry"); setOpenWish((o) => ({ ...o, [i]: !o[i] })); }}>
                  <svg aria-hidden="true"><use href="#bd-ch" /></svg>
                </button>
                <div className="nt">{w}</div>
              </div>
            ))}
          </div>
          <Pol id="wish" photos={photos} r={2} cap="Meri favourite" tape style={{ width: "min(210px,60vw)", marginTop: 10 }} />
        </div>
      </section>

      {/* 4 cake */}
      <section className="sec">
        <i className="torn" />
        <h2 className="t2 rv" style={{ marginTop: 20 }}>Candle Phoonko!</h2>
        {!cakeOff && <p className="sub rv">Pehle ek wish maango, phir cake par tap karo.</p>}
        <button className="cake rv" onClick={blow} aria-label="Candle bujhao">
          {!cakeOff && <span className="flame">🔥</span>}🎂
        </button>
        {cakeOff && <h1 className="t1">Happy Birthday<br />{cfg.name}!</h1>}
        <Pol id="cake" photos={photos} r={-3} cap="Cake time!" tape style={{ width: "min(220px,62vw)" }} />
      </section>

      {/* 5 letter */}
      <section className="sec gh">
        <div className="pc rv">
          <Bow style={{ top: -30, left: -16, transform: "rotate(-14deg)" }} />
          <h2 className="t2" style={{ marginTop: 8 }}>Letter For You</h2>
          {!envOpen ? (
            <button className="env gh" onClick={() => { sfx("open"); setEnvOpen(true); }}><em>💌</em>click me</button>
          ) : (
            <div className="paper">
              <div className="sm"><Pol id="letter" photos={photos} r={4} small /></div>
              <span>{cfg.letter}</span>
              <span style={{ display: "block", textAlign: "right", marginTop: 10 }}>Pyaar se, {cfg.from} 💖</span>
            </div>
          )}
        </div>
      </section>

      {/* 6 make a wish */}
      <section className="sec">
        <i className="torn" />
        <h2 className="t2 rv" style={{ marginTop: 20 }}>Make A Wish</h2>
        <p className="sub rv">Aankhein band karo, ek wish socho, phir tara dabao.</p>
        <button className="star rv" aria-label="Wish karo" onClick={() => { setWishMsg("Wish poori hogi, ye tara gawah hai ✨"); boom(); sfx("star"); }}>
          <svg aria-hidden="true"><use href="#bd-st" /></svg>
        </button>
        <div className="big" aria-live="polite">{wishMsg}</div>
        <div style={{ display: "flex", gap: 26, flexWrap: "wrap", justifyContent: "center", width: "min(480px,92vw)" }}>
          <Pol id="w1" photos={photos} r={-4} style={{ width: "46%" }} />
          <Pol id="w2" photos={photos} r={4} style={{ width: "46%" }} />
        </div>
        <button className="btn" onClick={replay}>Replay</button>
      </section>

      {fx.map((x) => (
        <span key={x.k} className="fl" style={{ left: x.l + "vw", animationDuration: x.d + "s", animationDelay: x.dl + "s" }}>{x.e}</span>
      ))}
    </div>
  );
}
