import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'

export default function NoScreen({ data, onBack }) {
  const t = data.text

  return (
    <Screen bg="pl">
      <Sticker
        id="star"
        style={{ left: '6%', top: '8%', width: 60, opacity: 0.6 }}
      />
      <Sticker
        id="star"
        style={{ right: '10%', top: '10%', width: 60, opacity: 0.6 }}
      />

      <div className="angry">😾</div>

      <div style={{ textAlign: 'center', zIndex: 3 }}>
        <p className="big flat">
          {t.noTitle.map((l, i) => (
            <span key={i}>
              {l}
              <br />
            </span>
          ))}
        </p>

        <div className="btnrow center" style={{ marginTop: 26 }}>
          <Sticker id="heart" absolute={false} style={{ width: 64 }} />

          <button className="pill small" onClick={onBack}>
            {t.back}
          </button>

          <Sticker id="heart" absolute={false} style={{ width: 64 }} />
        </div>
      </div>
    </Screen>
  )
}