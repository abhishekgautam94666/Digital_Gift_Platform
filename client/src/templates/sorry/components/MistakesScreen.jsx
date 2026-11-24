
import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'

export default function MistakesScreen({
  items = [],
  accent = '#f2680c',
  onComplete,
}) {
  const [erased, setErased] = useState([])
  const completionCalled = useRef(false)

  const visibleItems = items.slice(0, 4)

  const completed =
    visibleItems.length === 0 ||
    erased.length === visibleItems.length

  const eraseMistake = (index) => {
    if (erased.includes(index)) return

    setErased((previous) => [...previous, index])

    confetti({
      particleCount: 28,
      spread: 65,
      startVelocity: 25,
      origin: { y: 0.65 },
      colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
    })
  }

  useEffect(() => {
    if (!completed || completionCalled.current) return

    completionCalled.current = true

    if (visibleItems.length > 0) {
      confetti({
        particleCount: 110,
        spread: 90,
        origin: { y: 0.65 },
        colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
      })
    }

    onComplete?.()
  }, [completed, accent, onComplete, visibleItems.length])

  const progress = visibleItems.length
    ? (erased.length / visibleItems.length) * 100
    : 100

  return (
    <div className="sorry-mistakes">
      <div className="mistakes-heading">
        <span className="mistakes-icon">🥺</span>

        <h2>Meri Galtiyan</h2>

        <p>
          Jo galtiyan hui hain, unhe ek-ek karke mita do.
        </p>
      </div>

      <div className="mistakes-progress">
        <div className="mistakes-progress-info">
          <span>Galtiyan maaf hui</span>

          <strong style={{ color: accent }}>
            {erased.length}/{visibleItems.length}
          </strong>
        </div>

        <div className="mistakes-progress-track">
          <div
            className="mistakes-progress-fill"
            style={{
              width: `${progress}%`,
              background: accent,
            }}
          />
        </div>
      </div>

      <div className="mistakes-list">
        {visibleItems.map((item, index) => {
          const isErased = erased.includes(index)

          return (
            <div
              key={`${index}-${item}`}
              className={`mistake-item ${
                isErased ? 'mistake-erased' : ''
              }`}
            >
              <span className="mistake-number">
                {isErased ? '✓' : '💔'}
              </span>

              <span className="mistake-text">
                {item}
              </span>

              <button
                type="button"
                onClick={() => eraseMistake(index)}
                disabled={isErased}
                className="mistake-action"
                style={{
                  background: isErased
                    ? '#e4f5e9'
                    : `${accent}18`,
                  color: isErased ? '#26945b' : accent,
                }}
              >
                {isErased
                  ? 'Mita diya ✔'
                  : 'Galti mita do ✏️'}
              </button>
            </div>
          )
        })}
      </div>

      <div
        className={`mistakes-completion ${
          completed ? 'is-complete' : ''
        }`}
      >
        <span className="completion-emoji">
          {completed ? '🥰' : '💗'}
        </span>

        <p>
          {completed
            ? 'Meri saari galtiyan mita di... Thank you ❤️'
            : `${erased.length}/${visibleItems.length} galtiyan maaf hui`}
        </p>

        <small>
          {completed
            ? 'Tumhara dil se shukriya! ❤️'
            : 'Har galti mitane ke liye button par click karo.'}
        </small>
      </div>

      <style>{`
        .sorry-mistakes {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 20px;
          font-family: 'Baloo 2', sans-serif;
        }

        .mistakes-heading {
          text-align: center;
        }

        .mistakes-icon {
          display: grid;
          place-items: center;
          width: 58px;
          height: 58px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: color-mix(in srgb, ${accent} 12%, white);
          font-size: 29px;
        }

        .mistakes-heading h2 {
          margin: 0;
          color: #4d3540;
          font-size: 25px;
          font-weight: 800;
        }

        .mistakes-heading p {
          margin: 5px 0 0;
          color: #8b747d;
          font-size: 14px;
        }

        .mistakes-progress {
          padding: 15px;
          border: 1px solid rgba(120,87,98,.1);
          border-radius: 17px;
          background: rgba(255,255,255,.75);
        }

        .mistakes-progress-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          color: #705b64;
          font-size: 13px;
          font-weight: 700;
        }

        .mistakes-progress-track {
          height: 9px;
          overflow: hidden;
          border-radius: 20px;
          background: #f1e9eb;
        }

        .mistakes-progress-fill {
          height: 100%;
          border-radius: inherit;
          transition: width .5s ease;
        }

        .mistakes-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .mistake-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          border: 1px solid rgba(120,87,98,.12);
          border-radius: 16px;
          background: rgba(255,255,255,.85);
          transition: .3s ease;
        }

        .mistake-item.mistake-erased {
          border-color: #bce7c9;
          background: #f0faf3;
        }

        .mistake-number {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          border-radius: 11px;
          background: #fff0f1;
          font-size: 17px;
        }

        .mistake-erased .mistake-number {
          background: #dff3e5;
          color: #26945b;
          font-weight: 800;
        }

        .mistake-text {
          flex: 1;
          min-width: 0;
          color: #634d57;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.5;
          transition: .3s;
        }

        .mistake-erased .mistake-text {
          color: #a18d94;
          text-decoration: line-through;
          text-decoration-color: #26945b;
          opacity: .7;
        }

        .mistake-action {
          flex-shrink: 0;
          padding: 7px 10px;
          border: 0;
          border-radius: 30px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .mistake-action:not(:disabled):hover {
          transform: translateY(-2px);
        }

        .mistake-action:disabled {
          cursor: default;
        }

        .mistakes-completion {
          padding: 17px 12px;
          border: 1px solid ${accent}30;
          border-radius: 17px;
          background: color-mix(in srgb, ${accent} 7%, white);
          text-align: center;
          transition: .3s;
        }

        .mistakes-completion.is-complete {
          border-color: #bce7c9;
          background: #effaf2;
        }

        .completion-emoji {
          display: block;
          margin-bottom: 5px;
          font-size: 29px;
        }

        .mistakes-completion p {
          margin: 0;
          color: #70545f;
          font-size: 14px;
          font-weight: 800;
        }

        .mistakes-completion small {
          display: block;
          margin-top: 4px;
          color: #927d85;
          font-size: 11px;
        }

        @media(max-width: 480px) {
          .mistake-item {
            gap: 7px;
            padding: 10px;
          }

          .mistake-action {
            padding: 7px 8px;
            font-size: 10px;
          }

          .mistake-text {
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  )
}
