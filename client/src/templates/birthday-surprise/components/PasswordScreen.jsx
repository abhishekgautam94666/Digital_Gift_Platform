import { useState } from 'react'
import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'
import PhotoSlot from './PhotoSlot.jsx'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '*', '9', '0', '#']

export default function PasswordScreen({ data, onNext }) {
  const [entered, setEntered] = useState('')
  const [shake, setShake] = useState(false)

  const press = (k) => {
    if (entered.length >= 4) return

    const next = entered + k
    setEntered(next)

    if (next.length === 4) {
      setTimeout(() => {
        if (next === data.pin) {
          onNext()
        } else {
          setShake(true)
          setEntered('')
          setTimeout(() => setShake(false), 450)
        }
      }, 220)
    }
  }

  return (
    <Screen bg="hs">
      <Sticker id="heart" style={{ left: 12, top: 10, width: 72 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="hf">
          <div className="hf2">
            <div className="hf3">
              <PhotoSlot id="couple" label="couple photo" />
            </div>
          </div>
        </div>

        <div className="teddy">🧸</div>
      </div>

      <div className={`pad ${shake ? 'shake' : ''}`}>
        <h3>{data.text.passwordTitle}</h3>

        <div className="dots">
          {[0, 1, 2, 3].map((i) => (
            <i key={i}>{i < entered.length ? '✱' : ''}</i>
          ))}
        </div>

        <div className="keys">
          {KEYS.map((k) => (
            <button key={k} onClick={() => press(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>
    </Screen>
  )
}
