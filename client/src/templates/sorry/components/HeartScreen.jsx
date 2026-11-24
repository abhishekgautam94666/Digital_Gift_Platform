
import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'

export default function HeartScreen({
  accent = '#f2680c',
  onComplete,
}) {
  const [heartStage, setHeartStage] = useState(0)
  const completionCalled = useRef(false)

  const hugged = heartStage === 2

  useEffect(() => {
    if (!hugged) return

    confetti({
      particleCount: 90,
      spread: 85,
      startVelocity: 35,
      origin: { y: 0.6 },
      colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
    })

    if (!completionCalled.current) {
      completionCalled.current = true
      onComplete?.()
    }
  }, [hugged, accent, onComplete])

  const handleHeart = () => {
    if (heartStage >= 2) return

    setHeartStage((previous) => previous + 1)

    if (heartStage === 0) {
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.6 },
        colors: [accent, '#ffd166', '#ffffff'],
      })
    }
  }

  return (
    <div
      className="sorry-heart-experience"
      style={{ '--heart-accent': accent }}
    >
      <div className="heart-particles" aria-hidden="true">
        {['💕', '💗', '💖', '❤️', '💞'].map((heart, index) => (
          <span
            key={index}
            style={{
              left: `${8 + index * 21}%`,
              top: `${10 + (index % 2) * 25}%`,
              animationDelay: `${index * 0.3}s`,
              animationDuration: `${2 + index * 0.3}s`,
            }}
          >
            {heart}
          </span>
        ))}
      </div>

      <div className={`heart-scene heart-stage-${heartStage}`}>
        <span className="heart-main" aria-live="polite">
          {heartStage === 0 && '💔'}
          {heartStage === 1 && '❤️'}
          {heartStage === 2 && '🤗'}
        </span>

        {heartStage > 0 && (
          <>
            <span className="heart-sparkle sparkle-one">✨</span>
            <span className="heart-sparkle sparkle-two">💗</span>
          </>
        )}
      </div>

      <div className="heart-content">
        <span className="heart-eyebrow">
          {heartStage === 0 && 'A little request'}
          {heartStage === 1 && 'Getting better'}
          {heartStage === 2 && 'A hug from the heart'}
        </span>

        <h2>
          {heartStage === 0 && 'Dil Se Sorry 💔'}
          {heartStage === 1 && 'Dil Phir Se Jud Gaya! ❤️'}
          {heartStage === 2 && 'Ek Tight Hug! 🤗'}
        </h2>

        <p>
          {heartStage === 0 &&
            'Mera dil tumhare bina udaas hai... kya tum ise phir se jod doge?'}

          {heartStage === 1 &&
            'Thank you! Tumne mera toota hua dil phir se jod diya. ❤️'}

          {heartStage === 2 &&
            'Ek bahut tight hug! Tum mere liye bahut special ho. ❤️'}
        </p>
      </div>

      {heartStage < 2 ? (
        <button
          type="button"
          onClick={handleHeart}
          className="heart-action"
        >
          {heartStage === 0
            ? 'Dil jodo 💞'
            : 'Ek Tight Hug Do 🤗'}
        </button>
      ) : (
        <div className="heart-success">
          <span>🫂</span>
          <strong>Virtual Hug Received!</strong>
          <p>Sending you lots of love 💗</p>
        </div>
      )}

      <style>{`
        .sorry-heart-experience {
          position: relative;
          width: 100%;
          min-height: 310px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 17px;
          overflow: hidden;
          padding: 15px 5px;
          font-family: 'Baloo 2', sans-serif;
          text-align: center;
        }

        .heart-particles {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .heart-particles span {
          position: absolute;
          font-size: 19px;
          opacity: .45;
          animation: heart-float 3s ease-in-out infinite;
        }

        .heart-scene {
          position: relative;
          z-index: 1;
          width: 145px;
          height: 145px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            color-mix(in srgb, var(--heart-accent) 15%, white),
            transparent 72%
          );
          transition: .5s;
        }

        .heart-main {
          display: block;
          font-size: 85px;
          line-height: 1;
        }

        .heart-stage-0 .heart-main {
          animation: broken-heart-beat 1.5s ease-in-out infinite;
          filter: drop-shadow(0 8px 12px rgba(232,93,117,.18));
        }

        .heart-stage-1 .heart-main {
          animation: heart-repair .8s ease both;
          filter: drop-shadow(0 8px 18px rgba(232,93,117,.3));
        }

        .heart-stage-2 .heart-main {
          animation: hug-bounce 1s ease-in-out infinite;
        }

        .heart-sparkle {
          position: absolute;
          font-size: 24px;
          animation: heart-float 1.8s ease-in-out infinite;
        }

        .sparkle-one {
          top: 5px;
          right: 5px;
        }

        .sparkle-two {
          bottom: 10px;
          left: 0;
          animation-delay: -.7s;
        }

        .heart-content {
          position: relative;
          z-index: 1;
          max-width: 390px;
        }

        .heart-eyebrow {
          display: inline-block;
          padding: 5px 13px;
          border-radius: 30px;
          background: color-mix(in srgb, var(--heart-accent) 10%, white);
          color: var(--heart-accent);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .08em;
          text-transform: uppercase;
        }

        .heart-content h2 {
          margin: 10px 0 5px;
          color: #4d3540;
          font-size: 25px;
          font-weight: 800;
        }

        .heart-content p {
          margin: 0;
          color: #8b747d;
          font-size: 14px;
          line-height: 1.7;
        }

        .heart-action {
          position: relative;
          z-index: 1;
          padding: 12px 27px;
          border: 0;
          border-radius: 30px;
          background: var(--heart-accent);
          color: white;
          font-family: inherit;
          font-size: 14px;
          font-weight: 800;
          box-shadow: 0 8px 22px color-mix(
            in srgb,
            var(--heart-accent) 30%,
            transparent
          );
          cursor: pointer;
          transition: .25s;
        }

        .heart-action:hover {
          transform: translateY(-3px);
        }

        .heart-success {
          position: relative;
          z-index: 1;
          padding: 13px 25px;
          border: 1px solid color-mix(
            in srgb,
            var(--heart-accent) 25%,
            white
          );
          border-radius: 17px;
          background: color-mix(
            in srgb,
            var(--heart-accent) 8%,
            white
          );
        }

        .heart-success span {
          display: block;
          font-size: 35px;
        }

        .heart-success strong {
          display: block;
          color: var(--heart-accent);
          font-size: 15px;
        }

        .heart-success p {
          margin: 3px 0 0;
          color: #927d85;
          font-size: 12px;
        }

        @keyframes broken-heart-beat {
          0%, 100% {
            transform: scale(1) rotate(-3deg);
          }
          50% {
            transform: scale(1.12) rotate(3deg);
          }
        }

        @keyframes heart-repair {
          0% {
            transform: scale(.3) rotate(-25deg);
            opacity: 0;
          }
          60% {
            transform: scale(1.25) rotate(10deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0);
            opacity: 1;
          }
        }

        @keyframes hug-bounce {
          0%, 100% {
            transform: scale(1) translateY(0);
          }
          50% {
            transform: scale(1.12) translateY(-7px);
          }
        }

        @keyframes heart-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .sorry-heart-experience * {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>
  )
}
