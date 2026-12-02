
import React, { useState } from "react";

export default function MemoriesScreen({ data, onComplete, burstRef }) {
  const [openedCards, setOpenedCards] = useState([]);

  const memories = data.memories?.items || [];

  const allOpened =
    memories.length > 0 && openedCards.length === memories.length;

  const handleCardTap = (event, index) => {
    if (openedCards.includes(index)) return;

    burstRef?.current?.(event.clientX, event.clientY);

    setOpenedCards((prev) => [...prev, index]);
  };

  return (
    <div className="pmy-screen">
      <h1 className="pmy-title">
        {data.memories?.title}
      </h1>

      <p className="pmy-sub">
        {allOpened
          ? "Ye saare pal hamesha special rahenge ❤️"
          : data.memories?.hint}
      </p>

      <div
        className="pmy-memories"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "14px",
          width: "100%",
          maxWidth: "420px",
          margin: "20px auto",
        }}
      >
        {memories.map((item, index) => {
          const isOpened = openedCards.includes(index);

          return (
            <button
              key={index}
              type="button"
              onClick={(event) => handleCardTap(event, index)}
              aria-label={`Memory ${index + 1}`}
              aria-expanded={isOpened}
              style={{
                border: "none",
                borderRadius: "18px",
                padding: "12px",
                background: "rgba(255,255,255,0.75)",
                boxShadow: "0 5px 18px rgba(90,62,54,0.10)",
                cursor: "pointer",
                minHeight: "150px",
                color: "inherit",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isOpened ? (
                <>
                  <img
                    src={data.images?.[item.image]}
                    alt={`Memory ${index + 1}`}
                    style={{
                      width: "100%",
                      height: "95px",
                      objectFit: "contain",
                    }}
                  />

                  <p className="pmy-sub" style={{ fontSize: "13px" }}>
                    {item.caption}
                  </p>
                </>
              ) : (
                <span style={{ fontSize: "35px" }}>
                  🎁
                  <span
                    style={{
                      display: "block",
                      fontSize: "13px",
                      marginTop: "10px",
                    }}
                  >
                    Tap to reveal 💗
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {allOpened && (
        <button
          type="button"
          className="pmy-btn"
          onClick={onComplete}
        >
          Aage chalo 💕
        </button>
      )}
    </div>
  );
}
