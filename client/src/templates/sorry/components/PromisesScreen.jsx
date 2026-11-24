
import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'

export default function PromisesScreen({
  items = [],
  accent = '#f2680c',
  onComplete,
}) {
  const [confirmed, setConfirmed] = useState([])
  const completionCalled = useRef(false)

  const promises = items.slice(0, 6)

  const allConfirmed =
    promises.length === 0 ||
    confirmed.length === promises.length

  const progress = promises.length
    ? (confirmed.length / promises.length) * 100
    : 100

  const confirmPromise = (index) => {
    if (confirmed.includes(index)) return

    setConfirmed((previous) => [...previous, index])

    confetti({
      particleCount: 25,
      spread: 60,
      startVelocity: 24,
      origin: { y: 0.65 },
      colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
    })
  }

  useEffect(() => {
    if (!allConfirmed || completionCalled.current) return

    completionCalled.current = true

    if (promises.length > 0) {
      confetti({
        particleCount: 110,
        spread: 90,
        origin: { y: 0.65 },
        colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
      })
    }

    onComplete?.()
  }, [allConfirmed, accent, onComplete, promises.length])

  return (
    <div className="sorry-promises">
      <div className="promises-heading">
        <span className="promises-icon">🤝</span>

        <h2>Mere Pakke Waade</h2>

        <p>
          Main ye saare waade dil se karta hoon.
          Kya tum mujh par bharosa karoge?
        </p>
      </div>

      <div className="promises-progress">
        <div className="promises-progress-info">
          <span>Promise Progress</span>

          <strong style={{ color: accent }}>
            {confirmed.length}/{promises.length}
          </strong>
        </div>

        <div className="promises-progress-track">
          <div
            className="promises-progress-fill"
            style={{
              width: `${progress}%`,
              background: accent,
            }}
          />
        </div>
      </div>

      <div className="promises-list">
        {promises.map((item, index) => {
          const isConfirmed = confirmed.includes(index)

          return (
            <button
              key={`${index}-${item}`}
              type="button"
              onClick={() => confirmPromise(index)}
              disabled={isConfirmed}
              className={`promise-item ${
                isConfirmed ? 'promise-confirmed' : ''
              }`}
            >
              <span
                className={`promise-check ${
                  isConfirmed ? 'is-checked' : ''
                }`}
                style={{
                  '--promise-accent': accent,
                }}
              >
                {isConfirmed ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5 12.5 10 17l9-10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  '🤞'
                )}
              </span>

              <span className="promise-text">
                {item}
              </span>

              <span
                className="promise-action"
                style={{
                  color: isConfirmed ? '#26945b' : accent,
                  background: isConfirmed
                    ? '#e4f5e9'
                    : `${accent}15`,
                }}
              >
                {isConfirmed ? 'Pakka ✓' : 'Wada karo'}
              </span>
            </button>
          )
        })}
      </div>

      <div
        className={`promises-completion ${
          allConfirmed ? 'is-complete' : ''
        }`}
      >
        <span className="completion-emoji">
          {allConfirmed ? '🥰' : '💗'}
        </span>

        <p>
          {allConfirmed
            ? 'Saare promises pakke! ❤️'
            : `${confirmed.length}/${promises.length} promises confirm hue`}
        </p>

        <small>
          {allConfirmed
            ? 'Ab in waadon ko hamesha nibhana!'
            : 'Har promise tumhare liye dil se hai.'}
        </small>
      </div>

      <style>{`
        .sorry-promises {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 20px;
          font-family: 'Baloo 2', sans-serif;
        }

        .promises-heading {
          text-align: center;
        }

        .promises-icon {
          display: grid;
          place-items: center;
          width: 58px;
          height: 58px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: color-mix(in srgb, ${accent} 12%, white);
          font-size: 29px;
        }

        .promises-heading h2 {
          margin: 0;
          color: #4d3540;
          font-size: 25px;
          font-weight: 800;
        }

        .promises-heading p {
          max-width: 390px;
          margin: 5px auto 0;
          color: #8b747d;
          font-size: 14px;
          line-height: 1.6;
        }

        .promises-progress {
          padding: 15px;
          border: 1px solid rgba(120,87,98,.1);
          border-radius: 17px;
          background: rgba(255,255,255,.75);
        }

        .promises-progress-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          color: #705b64;
          font-size: 13px;
          font-weight: 700;
        }

        .promises-progress-track {
          height: 9px;
          overflow: hidden;
          border-radius: 20px;
          background: #f1e9eb;
        }

        .promises-progress-fill {
          height: 100%;
          border-radius: inherit;
          transition: width .5s ease;
        }

        .promises-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .promise-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          border: 1px solid rgba(120,87,98,.12);
          border-radius: 16px;
          background: rgba(255,255,255,.85);
          text-align: left;
          cursor: pointer;
          transition: .3s ease;
        }

        .promise-item:not(:disabled):hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(100,65,76,.08);
        }

        .promise-item.promise-confirmed {
          border-color: #bce7c9;
          background: #f0faf3;
          cursor: default;
        }

        .promise-check {
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: color-mix(in srgb, ${accent} 12%, white);
          font-size: 17px;
          transition: .3s ease;
        }

        .promise-check svg {
          width: 22px;
          height: 22px;
        }

        .promise-check.is-checked {
          color: white;
          background: #26945b;
          animation: promise-check-pop .35s ease;
        }

        .promise-text {
          flex: 1;
          min-width: 0;
          color: #634d57;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.5;
        }

        .promise-action {
          flex-shrink: 0;
          padding: 7px 10px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .promises-completion {
          padding: 17px 12px;
          border: 1px solid ${accent}30;
          border-radius: 17px;
          background: color-mix(in srgb, ${accent} 7%, white);
          text-align: center;
          transition: .3s;
        }

        .promises-completion.is-complete {
          border-color: #bce7c9;
          background: #effaf2;
        }

        .completion-emoji {
          display: block;
          margin-bottom: 5px;
          font-size: 29px;
        }

        .promises-completion p {
          margin: 0;
          color: #70545f;
          font-size: 14px;
          font-weight: 800;
        }

        .promises-completion small {
          display: block;
          margin-top: 4px;
          color: #927d85;
          font-size: 11px;
        }

        @keyframes promise-check-pop {
          0% {
            transform: scale(.6);
          }

          70% {
            transform: scale(1.15);
          }

          100% {
            transform: scale(1);
          }
        }

        @media(max-width: 480px) {
          .promise-item {
            gap: 7px;
            padding: 10px;
          }

          .promise-action {
            padding: 7px 8px;
            font-size: 10px;
          }

          .promise-text {
            font-size: 12px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .promise-check.is-checked {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
