import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'
import Polaroid from './Polaroid.jsx'

const ROT = [-4, 3, -2, 5, -5]

export default function FinalScreen({ data, yourName, onReplay }) {
  const t = data.text

  return (
    <Screen bg="vs">
      <Sticker id="bow" style={{ left: 10, top: 10, width: 90 }} />
      <Sticker id="flower" style={{ right: 12, top: 10, width: 110 }} />

      {ROT.map((r, i) => (
        <Polaroid key={i} id={`f${i + 1}`} label="photo" rotate={r} />
      ))}

      <div className="finalbox">
        <div
          className="big flat"
          style={{ fontSize: '2.4rem', marginBottom: 12 }}
        >
          {t.finalTitle}
        </div>

        {yourName && (
          <p className="final-signature">
            With Love, {yourName} ❤️
          </p>
        )}

        <button className="pill small" onClick={onReplay}>
          {t.replay}
        </button>
      </div>
    </Screen>
  )
}