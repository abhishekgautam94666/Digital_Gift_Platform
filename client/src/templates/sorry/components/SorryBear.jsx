
export default function SorryBear({
  accent = '#f2680c',
  mood = 'crying',
}) {
  const isHappy = mood === 'happy'
  const isSad = mood === 'sad'

  return (
    <div
      className="sorry-bear-wrap"
      style={{ '--bear-accent': accent }}
      aria-label="Cute teddy bear"
    >
      <div className="sorry-leaves" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => (
          <span key={index} style={{ '--i': index }}>
            🍂
          </span>
        ))}
      </div>

      <svg
        className={`sorry-bear ${isHappy ? 'bear-happy' : ''} ${isSad ? 'bear-sad' : ''}`}
        viewBox="0 0 180 170"
        role="img"
        aria-label={
          isHappy
            ? 'Happy teddy bear'
            : 'Sad teddy bear with tears'
        }
      >
        <ellipse
          cx="90"
          cy="163"
          rx="53"
          ry="6"
          fill="#000"
          opacity=".08"
        />

        {/* Ears */}
        <circle cx="40" cy="40" r="22" fill="#b9814f" />
        <circle cx="140" cy="40" r="22" fill="#b9814f" />
        <circle cx="40" cy="40" r="11" fill="#e8b98a" />
        <circle cx="140" cy="40" r="11" fill="#e8b98a" />

        {/* Face */}
        <circle cx="90" cy="95" r="62" fill="#c8915c" />

        {/* Cheeks */}
        <ellipse
          cx="48"
          cy="108"
          rx="9"
          ry="5"
          fill="#ff9a6b"
          opacity=".6"
        />
        <ellipse
          cx="132"
          cy="108"
          rx="9"
          ry="5"
          fill="#ff9a6b"
          opacity=".6"
        />

        {/* Eyes */}
        <circle cx="66" cy="85" r="9" fill="#fff" />
        <circle cx="114" cy="85" r="9" fill="#fff" />

        <circle
          className="bear-pupil"
          cx="66"
          cy={isHappy ? 87 : 87}
          r="5"
          fill="#3a2418"
        />
        <circle
          className="bear-pupil"
          cx="114"
          cy={isHappy ? 87 : 87}
          r="5"
          fill="#3a2418"
        />

        <circle cx="64" cy="84" r="2" fill="#fff" />
        <circle cx="112" cy="84" r="2" fill="#fff" />

        {/* Eyebrows */}
        <path
          className="bear-brow bear-brow-left"
          d={isHappy ? 'M56 69 Q66 63 76 69' : 'M56 66 L76 76'}
          stroke="#3a2418"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          className="bear-brow bear-brow-right"
          d={isHappy ? 'M104 69 Q114 63 124 69' : 'M124 66 L104 76'}
          stroke="#3a2418"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Tears */}
        {!isHappy && (
          <g className="bear-tears">
            <ellipse
              cx="62"
              cy="98"
              rx="4"
              ry="6"
              fill="#75cfee"
              className="bear-tear"
            />
            <ellipse
              cx="118"
              cy="98"
              rx="4"
              ry="6"
              fill="#75cfee"
              className="bear-tear bear-tear-right"
            />
          </g>
        )}

        {/* Nose */}
        <ellipse
          cx="90"
          cy="105"
          rx="8"
          ry="6"
          fill="#3a2418"
        />

        {/* Mouth */}
        <path
          className="bear-mouth"
          d={
            isHappy
              ? 'M78 124 Q90 140 102 124'
              : isSad
                ? 'M78 132 Q90 118 102 132'
                : 'M78 124 Q90 120 102 124'
          }
          stroke="#3a2418"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>

      <div className="sorry-bear-caption">
        {isHappy ? 'Yay! Thank you ❤️' : 'Please maan jao 🥺'}
      </div>

      <style>{`
        .sorry-bear-wrap {
          position: relative;
          width: min(280px, 75vw);
          margin: 0 auto 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 1;
        }

        .sorry-bear {
          width: 100%;
          overflow: visible;
          transform-origin: center bottom;
          animation: sorry-bear-float 2.2s ease-in-out infinite;
          filter: drop-shadow(0 9px 7px rgba(91,54,36,.08));
        }

        .bear-tear {
          animation: bear-tear-fall 1.2s ease-in infinite;
        }

        .bear-tear-right {
          animation-delay: .5s;
        }

        .bear-happy {
          animation: bear-happy-bounce 1.1s ease-in-out infinite;
        }

        .bear-sad {
          animation: bear-sad-move 2s ease-in-out infinite;
        }

        .sorry-bear-caption {
          color: var(--bear-accent);
          font-family: 'Caveat', cursive;
          font-size: 25px;
          font-weight: 700;
          margin-top: -2px;
        }

        .sorry-leaves {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .sorry-leaves span {
          position: absolute;
          top: -25px;
          left: calc(var(--i) * 7%);
          font-size: 17px;
          opacity: .7;
          animation: sorry-leaf-fall
            calc(4s + var(--i) * .45s) linear infinite;
          animation-delay: calc(var(--i) * -.7s);
        }

        @keyframes sorry-bear-float {
          0%, 100% {
            transform: translateY(0) rotate(-1deg);
          }
          50% {
            transform: translateY(5px) rotate(1deg);
          }
        }

        @keyframes sorry-bear-sad {
          0%, 100% {
            transform: translateY(0) rotate(-2deg);
          }
          50% {
            transform: translateY(5px) rotate(2deg);
          }
        }

        @keyframes bear-happy-bounce {
          0%, 100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-8px) scale(1.02);
          }
        }

        @keyframes bear-tear-fall {
          0% {
            opacity: 0;
            transform: translateY(-3px);
          }
          25% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(22px);
          }
        }

        @keyframes sorry-leaf-fall {
          from {
            transform: translateY(-20px) rotate(0);
          }
          to {
            transform: translateY(280px) rotate(300deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sorry-bear,
          .bear-tear,
          .sorry-leaves span {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}
