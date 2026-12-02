import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'
import Polaroid from './Polaroid.jsx'

const BG = ['#f9e04b', '#cfd8ff', '#e7b3f0', '#3a5bd9', '#fff', '#f4a6c4', '#ffd0a0', '#e8e8e8', '#a8d8f0', '#f08f8f']
const FG = ['#c0306a', '#333', '#555', '#fff', '#c07', '#444', '#333', '#a05', '#337', '#fff']

export default function CollageScreen({ data, onNext }) {
  const t = data.text

  return (
    <Screen bg="hs">
      <Sticker id="heart" style={{ left: 6, top: 6, width: 90 }} />
      <Sticker id="star" style={{ left: 10, top: '34%', width: 70 }} />

      <div className="corner" style={{ left: 30, top: 110, fontSize: '5rem' }}>📷</div>
      <div className="corner" style={{ left: 10, top: 0, fontSize: '5rem' }}>🍓</div>
      <div className="corner" style={{ right: 16, top: 10, fontSize: '4.5rem' }}>🪩</div>

      <div className="type big-q">
        {t.allMine.map((l, i) => <span key={i}>{l}<br /></span>)}
      </div>

      <Polaroid id="b1" label="photo 1" rotate={2} />

      <div className="note paper-note">{t.dream}</div>

      <Polaroid id="b2" label="photo 2" rotate={-4} />

      <div className="type">{t.sunMoon}</div>

      <div style={{ zIndex: 1, textAlign: 'center' }}>
        <div className="note" style={{ margin: '0 auto 14px', transform: 'rotate(-2deg)' }}>
          {t.memories}
        </div>

        <div className="rag">
          {t.birthday.split('').map((c, i) =>
            c === ' ' ? <br key={i} /> : (
              <span
                key={i}
                style={{
                  background: BG[i % 10],
                  color: FG[i % 10],
                  transform: `rotate(${((i % 5) - 2) * 3}deg)`
                }}
              >
                {c}
              </span>
            )
          )}
        </div>
      </div>

      <button className="nx" onClick={onNext}>{t.next}</button>
    </Screen>
  )
}