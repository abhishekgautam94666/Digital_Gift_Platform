import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'
import PhotoSlot from './PhotoSlot.jsx'

export default function SurpriseScreen({ data, onYes, onNo }) {
  const t = data.text

  return (
    <Screen bg="pl">
      <Sticker id="flower" style={{ left: 6, top: 6, width: 120 }} />
      <Sticker id="bow" style={{ left: 10, top: '44%', width: 110 }} />
      <Sticker id="lips" style={{ left: '44%', top: 12, width: 130 }} />
      <Sticker
        id="heart"
        style={{ right: 14, bottom: 70, width: 110, opacity: 0.55 }}
      />

      <div style={{ position: 'relative', marginTop: 40 }}>
        <span
          className="tag"
          style={{ position: 'absolute', top: -58, left: 34 }}
        >
          {t.favorite}
        </span>

        <div className="camera">
          <PhotoSlot id="her" label="her photo" />
        </div>

        <Sticker
          id="tulips"
          style={{
            right: -34,
            bottom: -40,
            width: 110,
            transform: 'rotate(8deg)',
          }}
        />
      </div>

      <div className="askbox">
        <p className="big">
          {t.surprise.map((l, i) => (
            <span key={i}>
              {l}
              <br />
            </span>
          ))}
        </p>

        <div className="btnrow">
          <button className="pill" onClick={onYes}>
            {t.yes}
          </button>

          <button className="pill" onClick={onNo}>
            {t.no}
          </button>
        </div>
      </div>
    </Screen>
  )
}