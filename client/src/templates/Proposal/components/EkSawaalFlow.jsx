
import { useState, useEffect } from 'react'
import { EK_SAWAAL_THEMES } from '../data/defaultEkSawaalData'
import StoryScreen from './StoryScreen'
import SecretScreen from './SecretScreen'
import RoseScreen from './RoseScreen'
import LockScreen from "./LockScreen";
import PromisesScreen from './PromisesScreen'
import QuestionScreen from "./QuestionScreen";
const SCENES = [
  'Tohfa',
  'Kahani',
  'Raaz',
  'Gulaab',
  'Taala',
  'Vaade',
  'Sawaal',
]

const THEMES = [
  { name: 'Gulaabi Subah', bg: '#ffe9ef', accent: '#d6336c', text: '#5b1636' },
  { name: 'Lavender Sapne', bg: '#f4edff', accent: '#8b4fe0', text: '#3d2266' },
  { name: 'Laal Ishq', bg: '#2a0510', accent: '#ff5c7a', text: '#fff1f3' },
  { name: 'Sunset Glow', bg: '#ffcf8a', accent: '#b8003f', text: '#4a0b2a' },
  { name: 'Magenta Nights', bg: '#1a0629', accent: '#ff4fb8', text: '#fff0fb' },
  { name: 'Mor Pankh', bg: '#03222a', accent: '#ff6b9d', text: '#effffb' },
  { name: 'Shahi Raat', bg: '#120e2e', accent: '#ff7aa2', text: '#fbefe2' },
]

export default function EkSawaalFlow({ data = {}, onSave }) {
  const [scene, setScene] = useState(0)
  const [showCustomize, setShowCustomize] = useState(false)
  const [formData, setFormData] = useState(data)
  useEffect(() => {
    setFormData(data)
  }, [data])
  // Tohfa: exactly 3 ribbon taps
  const [giftTaps, setGiftTaps] = useState(0)
  const [openedGift, setOpenedGift] = useState(false)

  // Other scene states
  const [revealedSecret, setRevealedSecret] = useState(false)
  const [roseCount, setRoseCount] = useState(0)
  const [digits, setDigits] = useState([])
  const [litPromises, setLitPromises] = useState([])
  const [openedBox, setOpenedBox] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [giftShake, setGiftShake] = useState(false)
  const [promisesReady, setPromisesReady] = useState(false);

  // const theme =
  //   EK_SAWAAL_THEMES[Number(data.th) || 0] || EK_SAWAAL_THEMES[0]

  // Customize panel open ho to selected theme preview karo
  const selectedThemeIndex = Number(
    showCustomize ? formData.th ?? data.th ?? 0 : data.th ?? 0
  )

  const theme =
    EK_SAWAAL_THEMES[selectedThemeIndex] || EK_SAWAAL_THEMES[0]

  const memories = String(data.mem || '').split('\n').filter(Boolean)
  const reasons = String(data.rsn || '').split('\n').filter(Boolean)
  const promises = String(data.prom || '').split('\n').filter(Boolean)

  const updateField = (key, value) => {
    setFormData(previous => ({
      ...previous,
      [key]: value,
    }))
  }

  const saveCustomization = () => {
    onSave?.(formData)
    setShowCustomize(false)
    setScene(0)
  }

  // Har tap par gift shake, aur third tap par gift open
  const handleGiftTap = () => {
    if (openedGift) return

    const nextTap = giftTaps + 1
    setGiftTaps(nextTap)

    setGiftShake(true)
    window.setTimeout(() => setGiftShake(false), 380)

    if (nextTap === 3) {
      setOpenedGift(true)
    }
  }

  const next = () => setScene(value => Math.min(6, value + 1))
  const previous = () => setScene(value => Math.max(0, value - 1))

  const code = String(data.code || '143')
  const checkCode = digits.length > 0 && digits.join('') === code

  return (
    <main
      className="eks"
      style={{
        '--bg1': theme.bg1,
        '--bg2': theme.bg2,
        '--bg3': theme.bg3,
        '--ink': theme.ink,
        '--acc': theme.acc,
        '--gold': theme.gold,
        '--card': theme.card,
        '--ln': theme.ln,
        '--btxt': theme.btxt,
        '--paper': theme.paper || '#fffdf8',
       
      }}
    >
      {/* Seven scene progress indicators */}
      <div className="eks-dots">
        {SCENES.map((item, index) => (
          <button
            key={item}
            type="button"
            className={scene === index ? 'active' : ''}
            onClick={() => setScene(index)}
            aria-label={`Open ${item}`}
            aria-current={scene === index ? 'step' : undefined}
          />
        ))}
      </div>

      {/* Customize button */}
      <button
        type="button"
        className="eks-gear"
        onClick={() => {
          setFormData(data)
          setShowCustomize(true)
        }}
      >
        ✎ Apna banao
      </button>

      {/* Main scene */}
      <section className="eks-stage" key={scene}>
        <p className="eks-label">
          {scene + 1} / 7 · {SCENES[scene]}
        </p>

        {/* 1. TOHFA */}
        {scene === 0 && (
          <>
            <h1>Tumhare liye ek tohfa</h1>

            <p>
              {openedGift
                ? 'Tumhare liye ek chhota sa surprise ❤️'
                : `Ribbon par ${3 - giftTaps} baar tap karo`}
            </p>

            {/* Animated gift box */}
            <button
              type="button"
              className={`eks-gift ${giftShake ? 'shake' : ''} ${openedGift ? 'opened' : `tap-${giftTaps}`
                }`}
              onClick={handleGiftTap}
              disabled={openedGift}
              aria-label="Gift ribbon par tap karo"
            >
              <span className="gift-teddy">🧸</span>

              <span className="gift-base">
                <span className="gift-base-ribbon" />
              </span>

              <span className="gift-lid">
                <span className="gift-lid-ribbon" />
                <span className="gift-bow">
                  <i />
                  <b />
                </span>
              </span>

              <span className="gift-glow" />
            </button>

            {openedGift ? (
              <div className="eks-note">
                {data.name || 'My Love'}, ye ek chhota sa safar hai,
                sirf tumhare liye. ❤️
              </div>
            ) : (
              <p>
                {giftTaps} / 3 taps completed
              </p>
            )}
          </>
        )}

        {/* 2. KAHANI */}
        {scene === 1 && (
          <StoryScreen
            data={data}
            onDone={() => { }}
          />
        )}

        {/* 3. RAAZ */}
        {/* 3. RAAZ */}
        {scene === 2 && (
          <SecretScreen
            data={data}
            onDone={() => setRevealedSecret(true)}
          />
        )}

        {/* 4. GULAAB */}
        {scene === 3 && (
          <RoseScreen
            data={data}
            onDone={() => { }}
          />
        )}

        {/* 5. TAALA */}
        {scene === 4 && (
          <LockScreen
            data={data}
            onDone={() => setScene(5)}
          />
        )}
        {/* 6. VAADE */}

        {scene === 5 && (
          <PromisesScreen
            data={data}
            onDone={() => setPromisesReady(true)}
          />
        )}

        {/* 7. SAWAAL */}
        {scene === 6 && (
          <QuestionScreen
            data={data}
            onBack={() => setScene(5)}
          />
        )}
      </section>

      {/* Navigation */}
      <nav className="eks-nav">
        {scene > 0 && (
          <button
            type="button"
            onClick={previous}
          >
            ← Peeche
          </button>
        )}

        <button
          type="button"
          onClick={next}
          disabled={scene === 6 || (scene === 5 && !promisesReady)}
        >
          Aage →
        </button>
      </nav>

      {/* Customize panel */}
      {showCustomize && (
        <div className="eks-panel">
          <h2>Apna proposal banao</h2>

          {[
            ['name', 'Unka naam'],
            ['me', 'Tumhara naam'],
            ['mem', 'Hamari kahani'],
            ['sec', 'Chhupa raaz'],
            ['rsn', 'Gulaab ki wajah'],
            ['code', 'Taale ka code'],
            ['hint', 'Code ka hint'],
            ['prom', 'Vaade'],
            ['q', 'Sawaal'],
            ['fin', 'Haan ke baad ka message'],
          ].map(([key, label]) => (
            <label key={key}>
              {label}

              {['mem', 'rsn', 'prom', 'fin'].includes(key) ? (
                <textarea
                  rows={3}
                  value={formData[key] || ''}
                  onChange={event => updateField(key, event.target.value)}
                />
              ) : (
                <input
                  value={formData[key] || ''}
                  onChange={event => updateField(key, event.target.value)}
                />
              )}
            </label>
          ))}

          <h3>Theme</h3>

          <div className="eks-themes">
            {EK_SAWAAL_THEMES.map((item, index) => (
              <button
                type="button"
                key={item.n}
                style={{
                  background: `linear-gradient(135deg, ${item.bg1}, ${item.bg2}, ${item.bg3})`,
                  color: item.ink,
                  border: Number(formData.th || 0) === index
                    ? `2px solid ${item.acc}`
                    : '2px solid transparent',
                }}
                onClick={() => {
                  updateField('th', index)
                }}
              >
                {item.n}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowCustomize(false)}
          >
            Band karo
          </button>

          <button
            type="button"
            onClick={saveCustomization}
          >
            Save aur dekho
          </button>
        </div>
      )}
    </main>
  )
}
