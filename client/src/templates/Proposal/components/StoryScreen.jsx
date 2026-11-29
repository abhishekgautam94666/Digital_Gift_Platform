
import { useEffect, useMemo, useRef, useState } from "react";
import { centerOf, useEffects } from "./EkSawaalEffects";

/* Memory text ko individual cards mein convert karo */
const splitMemoryLines = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
};

/* Polaroid cards ke background colors */
const PAL = [
  ["#ffb4c6", "#ffe0bd"],
  ["#cbb8ff", "#ffc8e1"],
  ["#a6dcff", "#ffd6ea"],
  ["#ffd29f", "#ff9fb4"],
  ["#bff0d4", "#ffd9e8"],
  ["#ffc1a1", "#e3b7ff"],
];

const ROTATIONS = [-3, 4, -6, 7, -2, 5];

/* Stacked cards ki position */
const getCardTransform = (index) =>
  `translateY(${index * 5}px) rotate(${ROTATIONS[index % ROTATIONS.length]
  }deg) scale(${1 - index * 0.03})`;

export default function StoryScreen({ data = {}, onDone }) {
  const { burst } = useEffects();

  const memories = useMemo(
    () => splitMemoryLines(data.mem).slice(0, 6),
    [data.mem]
  );




  // Uploaded photos ko read karo
  const photos = Array.isArray(data.photos) ? data.photos : [];
  // Check whether uploaded photos reach StoryScreen
  console.log("Proposal StoryScreen Photos:", data.photos);
  console.log("Proposal StoryScreen Data:", data);

  const getPhotoUrl = (photo) => {
    if (typeof photo === "string") return photo;

    return photo?.secure_url || photo?.url || photo?.path || "";
  };

  const stackRef = useRef(null);
  const cardRefs = useRef([]);
  const drag = useRef(null);
  const completedRef = useRef(false);

  const [gone, setGone] = useState(0);
  const [dirs, setDirs] = useState({});
  const [ended, setEnded] = useState(false);

  /* All memory cards complete hone par scene finish karo */
  useEffect(() => {
    if (photos.length === 0 || gone !== photos.length || completedRef.current) return;

    completedRef.current = true;

    const timer = setTimeout(() => {
      setEnded(true);

      const [x, y] = centerOf(stackRef.current);
      burst(x, y, 100, 1);

      onDone?.();
    }, 600);

    return () => clearTimeout(timer);
  }, [gone, photos.length, burst, onDone]);

  /* Current card ko screen se bahar bhejo */
  const flyCard = (index, direction) => {
    if (index !== gone || completedRef.current) return;

    const card = cardRefs.current[index];
    if (!card) return;

    const [x, y] = centerOf(card);

    burst(x, y, 18, 0);

    setDirs((previous) => ({
      ...previous,
      [index]: direction,
    }));

    setGone((previous) => previous + 1);
  };

  /* Swipe start */
  const handlePointerDown = (event) => {
    if (ended || gone >= photos.length) return;

    const card = cardRefs.current[gone];

    if (!card || !card.contains(event.target)) return;

    drag.current = {
      card,
      index: gone,
      startX: event.clientX,
      dx: 0,
      pointerId: event.pointerId,
    };

    card.setPointerCapture(event.pointerId);
    card.style.transition = "none";
  };

  /* Card ko finger ke saath move karo */
  const handlePointerMove = (event) => {
    const current = drag.current;

    if (!current) return;

    current.dx = event.clientX - current.startX;

    current.card.style.transform = `
      translateX(${current.dx}px)
      rotate(${current.dx / 14}deg)
    `;
  };

  /* Swipe ya tap complete */
  const handlePointerUp = () => {
    const current = drag.current;

    if (!current) return;

    drag.current = null;

    if (Math.abs(current.dx) > 65) {
      flyCard(current.index, Math.sign(current.dx));
    } else if (Math.abs(current.dx) < 8) {
      flyCard(current.index, 1);
    } else {
      current.card.style.transition =
        "transform .45s cubic-bezier(.3,1.2,.5,1)";

      current.card.style.transform = getCardTransform(0);
    }
  };

  /* Uploaded photos available nahi hain */
  if (photos.length === 0) {
    return (
      <>
        <h2 className="story-title">Hamari kahani</h2>
        <p className="sub">
          Abhi koi photos upload nahi ki gayi hain. ❤️
        </p>
      </>
    );
  }
  return (
    <>

      <h2 className="story-title">Hamari kahani</h2>

      <p className="sub">
        Har tasveer ko side mein swipe karo ya tap karo
      </p>

      {/* Polaroid memory card stack */}
      <div
        className="stack"
        ref={stackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Uploaded photos ke according Polaroid cards banao */}
        {photos.map((photo, index) => {
          const memory = memories[index] || photo.caption || "";

          const position = index - gone;
          const isGone = position < 0;
          const direction = dirs[index] || 1;

          const cardStyle = isGone
            ? {
              transform: `translateX(${direction * 150}%) rotate(${direction * 28}deg)`,
              opacity: 0,
              pointerEvents: "none",
              zIndex: 0,
            }
            : {
              transform: getCardTransform(position),
              zIndex: 50 - position,
              cursor: position === 0 ? "grab" : "default",
            };

          return (
            <div
              key={photo._id || index}
              className="pol"
              ref={(element) => {
                cardRefs.current[index] = element;
              }}
              style={cardStyle}
            >
              <div
                className="ph"
                style={{
                  "--c1": PAL[index % PAL.length][0],
                  "--c2": PAL[index % PAL.length][1],
                }}
              >
                <img
                  src={getPhotoUrl(photo)}
                  alt={`Memory ${index + 1}`}
                  className="h-full w-full rounded-lg object-cover"
                />
              </div>

              <p className="cap">{memory}</p>
            </div>
          );
        })}
        {/* All memories complete */}
        {ended && (
          <div className="endc">
            Aur ye kahani abhi bahut lambi chalegi... ❤️
          </div>
        )}
      </div>

      {/* Memory progress */}
      <p className="sub sm">
        {gone} / {photos.length}
      </p>
    </>
  );
}
