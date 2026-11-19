
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const SCENES = [
    'The Opening',
    'Our Memories',
    'Memory Puzzle',
    'Our Timeline',
    'Birthday Wish',
    'A Letter',
    'Secret Surprise',
    'Grand Finale',
]

const captions = [
    'A moment worth remembering forever.',
    'The little things become beautiful memories.',
    'Some moments stay in the heart forever.',
    'This memory always brings a smile.',
]

export default function BirthdayMemoryBook({ gift: giftProp = {} }) {
    const location = useLocation()
    const { shareToken } = useParams()

    const [fetchedGift, setFetchedGift] = useState(null)
    const [loading, setLoading] = useState(Boolean(shareToken))
    const [error, setError] = useState('')

    const [scene, setScene] = useState(0)
    const [bookOpened, setBookOpened] = useState(false)
    const [openedPhotos, setOpenedPhotos] = useState([])
    const [flippedPhotos, setFlippedPhotos] = useState([])
    const [puzzlePieces, setPuzzlePieces] = useState([])
    const [timelineItems, setTimelineItems] = useState([])
    const [blownCandles, setBlownCandles] = useState([])
    const [cakeCut, setCakeCut] = useState(false)
    const [letterOpened, setLetterOpened] = useState(false)
    const [ribbonUntied, setRibbonUntied] = useState(false)
    const [giftOpened, setGiftOpened] = useState(false)
    const [celebrated, setCelebrated] = useState(false)

    useEffect(() => {
        if (!shareToken) {
            setLoading(false)
            return
        }

        let cancelled = false

        const fetchGift = async () => {
            try {
                setLoading(true)
                setError('')

                const { data } = await axios.get(
                    `${API_URL}/api/gifts/${shareToken}`
                )

                const receivedGift = data?.gift

                if (!receivedGift) {
                    throw new Error('Gift data not found.')
                }

                if (
                    receivedGift.templateId &&
                    receivedGift.templateId !== 'birthday-memory-03'
                ) {
                    throw new Error('This gift belongs to another template.')
                }

                if (!cancelled) setFetchedGift(receivedGift)
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        'Unable to load this gift.'
                    )
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        fetchGift()

        return () => {
            cancelled = true
        }
    }, [shareToken])

    const gift =
        fetchedGift ||
        (Object.keys(giftProp).length ? giftProp : null) ||
        location.state?.gift ||
        location.state ||
        {}

    const recipientName = gift.recipientName || 'Birthday Star'
    const senderName = gift.yourName || 'Someone Special'
    const message =
        gift.message ||
        'May your life always be filled with happiness, love and beautiful memories.'

    const photos = useMemo(() => {
        if (!Array.isArray(gift.photos)) return []

        return gift.photos
            .map((photo) => ({
                url: typeof photo === 'string' ? photo : photo?.url || '',
                caption: typeof photo === 'object' ? photo?.caption || '' : '',
            }))
            .filter((photo) => photo.url)
            .slice(0, 4)
    }, [gift.photos])

    const formattedDate = gift.birthdayDate
        ? new Date(gift.birthdayDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : ''

    const canContinue = [
        bookOpened,
        photos.length === 0 || openedPhotos.length === photos.length,
        puzzlePieces.length === 4,
        timelineItems.length === 3,
        blownCandles.length === 3 && cakeCut,
        letterOpened,
        giftOpened,
        celebrated,
    ][scene]

    const nextScene = () => {
        if (canContinue) setScene((current) => Math.min(current + 1, 7))
    }

    const previousScene = () => {
        setScene((current) => Math.max(current - 1, 0))
    }

    const burstConfetti = () => {
        const symbols = ['✦', '♡', '✧', '❀', '🎉']

        for (let i = 0; i < 30; i += 1) {
            const element = document.createElement('span')
            element.textContent = symbols[i % symbols.length]
            element.className = 'mb-confetti'
            element.style.left = `${Math.random() * 100}%`
            element.style.animationDelay = `${Math.random() * 0.5}s`
            document.body.appendChild(element)
            window.setTimeout(() => element.remove(), 2800)
        }
    }

    const restart = () => {
        setScene(0)
        setBookOpened(false)
        setOpenedPhotos([])
        setFlippedPhotos([])
        setPuzzlePieces([])
        setTimelineItems([])
        setBlownCandles([])
        setCakeCut(false)
        setLetterOpened(false)
        setRibbonUntied(false)
        setGiftOpened(false)
        setCelebrated(false)
    }

    if (loading) {
        return (
            <main className="mb-loading">
                <div className="mb-loading-heart">♡</div>
                <p>Preparing your memory book...</p>
            </main>
        )
    }

    if (error) {
        return (
            <main className="mb-loading">
                <h2>Gift Not Available</h2>
                <p>{error}</p>
            </main>
        )
    }

    return (
        <main className="memory-book-page">
            <style>{`
        .memory-book-page {
          --mb-pink:#d66b83;
          --mb-dark:#382b35;
          min-height:100vh;
          padding:30px 16px;
          color:var(--mb-dark);
          background:
            radial-gradient(circle at 10% 10%,#f8dce4,transparent 35%),
            radial-gradient(circle at 90% 80%,#f5d9ca,transparent 35%),
            #fffaf6;
          display:flex;
          align-items:center;
          justify-content:center;
          overflow:hidden;
          font-family:system-ui,sans-serif;
        }

        .mb-shell {
          width:100%;
          max-width:900px;
          background:rgba(255,255,255,.82);
          border:1px solid white;
          border-radius:28px;
          padding:24px;
          box-shadow:0 25px 80px #7d52651a;
          backdrop-filter:blur(18px);
        }

        .mb-top {
          display:flex;
          justify-content:space-between;
          gap:12px;
          align-items:center;
          margin-bottom:14px;
        }

        .mb-kicker {
          font:700 10px system-ui;
          letter-spacing:2.5px;
          text-transform:uppercase;
          color:#ad617b;
        }

        .mb-count {
          font:600 11px system-ui;
          color:#95677a;
        }

        .mb-progress {
          height:5px;
          background:#f1dce3;
          border-radius:20px;
          overflow:hidden;
          margin-bottom:22px;
        }

        .mb-progress div {
          height:100%;
          background:linear-gradient(90deg,#d66b83,#a95a79);
          transition:width .5s ease;
        }

        .mb-scene {
          min-height:470px;
          position:relative;
          overflow:hidden;
          border:1px solid #f0d9df;
          border-radius:22px;
          padding:28px 22px;
          background:
            radial-gradient(circle at 50% 0%,#fff,transparent 55%),
            linear-gradient(145deg,#fff5f3,#f8e3e8 55%,#f5e6da);
          animation:mbSceneIn .55s ease both;
        }

        @keyframes mbSceneIn {
          from {opacity:0;transform:translateY(14px) scale(.99)}
          to {opacity:1;transform:translateY(0) scale(1)}
        }

        .mb-title {
          font-family:Georgia,serif;
          font-size:clamp(28px,5vw,43px);
          line-height:1.12;
          color:#754258;
          margin:12px 0;
        }

        .mb-copy {
          color:#806572;
          font:14px/1.7 system-ui;
          max-width:560px;
          margin:0 auto;
          white-space:pre-wrap;
        }

        .mb-center {
          min-height:410px;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          text-align:center;
        }

        .mb-button {
          border:0;
          border-radius:30px;
          background:linear-gradient(120deg,#d66b83,#a74f70);
          color:white;
          padding:12px 21px;
          font:650 13px system-ui;
          box-shadow:0 8px 20px #a74f7033;
          transition:transform .2s;
          cursor:pointer;
        }

        .mb-button:hover {transform:translateY(-2px)}
        .mb-button:disabled {opacity:.35;cursor:not-allowed}

        .mb-secondary {
          border:1px solid #e5c4ce;
          border-radius:30px;
          background:#fffaf7;
          color:#90546d;
          padding:10px 17px;
          font:650 12px system-ui;
          cursor:pointer;
        }

        /* Book and written pages */

        .mb-book-wrap {
          width:min(100%,560px);
          margin:35px auto 24px;
          perspective:1800px;
        }

        .mb-book {
          width:100%;
          height:270px;
          position:relative;
          transform-style:preserve-3d;
          filter:drop-shadow(0 22px 20px #68425635);
        }

        .mb-book-pages {
          position:absolute;
          inset:0;
          display:grid;
          grid-template-columns:1fr 1fr;
          border:5px solid #d6a3b4;
          border-radius:8px;
          overflow:hidden;
          background:#fffdf7;
          opacity:0;
          transition:opacity .7s ease .45s;
        }

        .mb-book.open .mb-book-pages {opacity:1}

        .mb-written-page {
          position:relative;
          padding:22px 17px;
          text-align:center;
          background:
            repeating-linear-gradient(
              transparent 0 27px,
              #eadde0 28px
            ),
            #fffdf7;
          overflow:hidden;
        }

        .mb-written-page:first-child {
          border-right:1px solid #d9b9c2;
          box-shadow:inset -9px 0 13px #8b59601a;
        }

        .mb-written-page:last-child {
          box-shadow:inset 9px 0 13px #8b59601a;
        }

        .mb-page-heart {
          color:#d66b83;
          font-size:23px;
          margin-bottom:7px;
        }

        .mb-page-heading {
          font: bold clamp(13px,2.5vw,19px) Georgia,serif;
          color:#a65377;
          margin:7px 0 14px;
        }

        .mb-page-body {
          color:#765565;
          font:clamp(10px,1.7vw,13px)/1.8 Georgia,serif;
          white-space:pre-wrap;
          overflow-wrap:anywhere;
        }

        .mb-page-sign {
          margin-top:12px;
          color:#a65377;
          font:italic 12px Georgia,serif;
        }

        .mb-cover {
          position:absolute;
          inset:0 50% 0 0;
          z-index:3;
          transform-origin:left center;
          transform-style:preserve-3d;
          transition:transform 1.5s cubic-bezier(.2,.7,.2,1);
          background:linear-gradient(145deg,#f9e3e6,#e6b7c7);
          border:5px solid #d8a9b8;
          border-radius:8px 0 0 8px;
          display:flex;
          align-items:center;
          justify-content:center;
          text-align:center;
          backface-visibility:hidden;
          box-shadow:inset 0 0 30px #a6537720;
        }

        .mb-book.open .mb-cover {
          transform:rotateY(-165deg);
        }

        .mb-cover-content {
          padding:12px;
          color:#754258;
          font-family:Georgia,serif;
        }

        .mb-cover-heart {font-size:40px}
        .mb-cover-title {font-size:21px;margin:12px 0}
        .mb-cover-subtitle {
          font:700 9px system-ui;
          letter-spacing:2px;
          color:#ad617b;
        }

        .mb-book:not(.open) .mb-book-pages {visibility:hidden}
        .mb-book.open .mb-book-pages {visibility:visible}

        .mb-photo-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:18px;
          max-width:620px;
          margin:25px auto;
        }

        .mb-polaroid {
          padding:10px 10px 14px;
          background:#fffefa;
          border:1px solid #eee1d7;
          box-shadow:0 12px 25px #69475a24;
          transition:transform .35s;
          cursor:pointer;
          color:#805469;
        }

        .mb-polaroid:nth-child(odd) {transform:rotate(-3deg)}
        .mb-polaroid:nth-child(even) {transform:rotate(3deg)}
        .mb-polaroid:hover {transform:rotate(0) translateY(-5px)}

        .mb-polaroid img {
          width:100%;
          height:180px;
          object-fit:cover;
          background:#f3dce3;
        }

        .mb-caption {
          font:12px/1.5 Georgia,serif;
          padding-top:10px;
          min-height:34px;
        }

        .mb-letter {
          max-width:480px;
          margin:20px auto;
          padding:25px;
          text-align:left;
          background:#fffdf7;
          border:1px solid #e9d9ca;
          box-shadow:0 15px 35px #80566b24;
          animation:mbRise .8s ease both;
          border-radius:5px;
        }

        @keyframes mbRise {
          from {opacity:0;transform:translateY(28px)}
          to {opacity:1;transform:translateY(0)}
        }

        .mb-puzzle {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,125px));
          justify-content:center;
          gap:8px;
          margin:26px auto;
        }

        .mb-piece {
          height:115px;
          border:2px dashed #c78ba0;
          border-radius:12px;
          background:linear-gradient(145deg,#f7dce4,#fff4ed);
          color:#a25c78;
          font:700 12px system-ui;
          cursor:pointer;
        }

        .mb-piece.done {
          color:white;
          background:linear-gradient(145deg,#d66b83,#a95a79);
        }

        .mb-timeline {
          display:flex;
          flex-wrap:wrap;
          justify-content:center;
          gap:9px;
          margin:25px auto;
        }

        .mb-time {
          border:1px solid #dfbac8;
          border-radius:14px;
          background:#fffaf7;
          color:#87516a;
          padding:12px;
          cursor:pointer;
        }

        .mb-time.active {background:#9f5874;color:white}

        .mb-candles {
          display:flex;
          justify-content:center;
          gap:24px;
          margin:25px 0 0;
        }

        .mb-candle {
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:2px;
          border:0;
          background:none;
          cursor:pointer;
        }

        .mb-flame {
          font-size:25px;
          filter:drop-shadow(0 0 8px #ffb84d);
          animation:mbFlame .45s infinite alternate;
        }

        @keyframes mbFlame {
          to {transform:rotate(8deg) scale(1.12)}
        }

        .mb-wax {
          width:17px;
          height:53px;
          border-radius:5px;
          background:repeating-linear-gradient(45deg,#fff1e6 0 7px,#d58aa2 7px 13px);
        }

        .mb-cake {
          font-size:95px;
          margin-top:5px;
          display:inline-block;
          cursor:ew-resize;
          touch-action:pan-y;
          user-select:none;
          transition:transform .5s;
        }

        .mb-envelope {
          width:245px;
          height:155px;
          margin:32px auto;
          position:relative;
          background:#d99db1;
          border:1px solid #c98ba0;
          box-shadow:0 15px 28px #80566b33;
          cursor:pointer;
          display:grid;
          place-items:center;
          font-size:35px;
          color:white;
        }

        .mb-gift {
          font-size:100px;
          border:0;
          background:none;
          cursor:pointer;
          transition:transform .4s;
        }

        .mb-gift:hover {transform:translateY(-8px) rotate(-8deg)}

        .mb-navigation {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:10px;
          margin-top:18px;
        }

        .mb-loading {
          min-height:100vh;
          display:flex;
          flex-direction:column;
          justify-content:center;
          align-items:center;
          gap:12px;
          background:#fff5f6;
          color:#9d5272;
          font-family:system-ui;
        }

        .mb-loading-heart {
          font-size:55px;
          animation:mbPulse 1s infinite alternate;
        }

        @keyframes mbPulse {
          to {transform:scale(1.2)}
        }

        .mb-confetti {
          position:fixed;
          z-index:9999;
          top:-30px;
          font-size:23px;
          pointer-events:none;
          animation:mbFall 2.3s ease-in forwards;
        }

        @keyframes mbFall {
          to {transform:translateY(110vh) rotate(600deg);opacity:0}
        }

        @media(max-width:600px) {
          .mb-shell {padding:13px;border-radius:19px}
          .mb-scene {padding:22px 13px;min-height:450px}
          .mb-photo-grid {gap:10px}
          .mb-polaroid img {height:135px}
          .mb-navigation {font-size:11px}
          .mb-book {height:245px}
          .mb-written-page {padding:15px 8px}
        }

        @media(prefers-reduced-motion:reduce) {
          .memory-book-page *,
          .memory-book-page *:before {
            animation-duration:.01ms !important;
            transition-duration:.01ms !important;
          }
        }
      `}</style>

            <section className="mb-shell">
                <div className="mb-top">
                    <span className="mb-kicker">A story made with love</span>
                    <span className="mb-count">
                        Chapter {scene + 1} / 8 · {SCENES[scene]}
                    </span>
                </div>

                <div className="mb-progress">
                    <div style={{ width: `${((scene + 1) / 8) * 100}%` }} />
                </div>

                <div className="mb-scene" key={scene}>
                    {scene === 0 && (
                        <div className="mb-center">
                            <span className="mb-kicker">A little surprise awaits</span>
                            <h1 className="mb-title">Our Little<br />Memory Book</h1>
                            <p className="mb-copy">
                                {recipientName}, someone has collected beautiful words
                                and made a special story just for you.
                            </p>

                            {formattedDate && (
                                <p className="mb-copy" style={{ marginTop: 8 }}>
                                    Your special day · {formattedDate}
                                </p>
                            )}

                            <div className="mb-book-wrap">
                                <div className={`mb-book ${bookOpened ? 'open' : ''}`}>
                                    <div className="mb-book-pages">
                                        <div className="mb-written-page">
                                            <div className="mb-page-heart">♡</div>
                                            <h3 className="mb-page-heading">
                                                Dear {recipientName},
                                            </h3>
                                            <p className="mb-page-body">
                                                Today is all about you!

                                                A little book filled with love,
                                                smiles and beautiful memories.

                                                May your birthday be as special
                                                as you are.
                                            </p>
                                            <div className="mb-page-sign">A day made for you ♡</div>
                                        </div>

                                        <div className="mb-written-page">
                                            <div className="mb-page-heart">✿</div>
                                            <h3 className="mb-page-heading">A Note From My Heart</h3>
                                            <p className="mb-page-body">{message}</p>
                                            <div className="mb-page-sign">
                                                With lots of love,
                                                {'\n'}{senderName} ♡
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-cover">
                                        <div className="mb-cover-content">
                                            <div className="mb-cover-heart">♡</div>
                                            <div className="mb-cover-subtitle">A SPECIAL GIFT</div>
                                            <h2 className="mb-cover-title">
                                                For {recipientName}
                                            </h2>
                                            <div>✦ ✧ ✦</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <p className="mb-copy">
                                {bookOpened
                                    ? 'Your memory book is open. Enjoy every little page!'
                                    : 'A little book, a lot of love. Open your surprise.'}
                            </p>

                            <button
                                className="mb-button"
                                onClick={() => setBookOpened(true)}
                                disabled={bookOpened}
                            >
                                {bookOpened ? 'Book Opened ✓' : 'Open the Memory Book ✨'}
                            </button>
                        </div>
                    )}

                    {scene === 1 && (
                        <div className="text-center">
                            <span className="mb-kicker">Chapter 01 · Our memories</span>
                            <h2 className="mb-title">Little moments, forever.</h2>
                            <p className="mb-copy">
                                Tap every Polaroid to reveal the photo. Tap again to read its caption.
                            </p>

                            {photos.length ? (
                                <div className="mb-photo-grid">
                                    {photos.map((photo, index) => {
                                        const isOpen = openedPhotos.includes(index)
                                        const isFlipped = flippedPhotos.includes(index)

                                        return (
                                            <button
                                                key={`${photo.url}-${index}`}
                                                className="mb-polaroid"
                                                onClick={() => {
                                                    if (!isOpen) {
                                                        setOpenedPhotos((old) => [...old, index])
                                                    } else {
                                                        setFlippedPhotos((old) =>
                                                            old.includes(index)
                                                                ? old.filter((item) => item !== index)
                                                                : [...old, index]
                                                        )
                                                    }
                                                }}
                                            >
                                                {isOpen ? (
                                                    <>
                                                        <img src={photo.url} alt={`Memory ${index + 1}`} />
                                                        <div className="mb-caption">
                                                            {isFlipped
                                                                ? photo.caption || captions[index % 4]
                                                                : 'Tap to turn over ↻'}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div style={{
                                                            height: 180,
                                                            display: 'grid',
                                                            placeItems: 'center',
                                                            background: 'linear-gradient(145deg,#efd0db,#f8e9df)',
                                                            fontSize: 48,
                                                        }}>
                                                            💌
                                                        </div>
                                                        <div className="mb-caption">
                                                            Hidden memory #{index + 1}
                                                        </div>
                                                    </>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            ) : (
                                <div className="mb-letter" style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 48 }}>💗</div>
                                    <p className="mb-copy">
                                        This birthday is filled with special memories and love.
                                    </p>
                                </div>
                            )}

                            <p className="mb-copy">
                                {openedPhotos.length} / {photos.length} memories revealed
                            </p>
                        </div>
                    )}

                    {scene === 2 && (
                        <div className="text-center">
                            <span className="mb-kicker">Chapter 02 · Piece it together</span>
                            <h2 className="mb-title">A memory puzzle</h2>
                            <p className="mb-copy">Tap all four pieces to complete this little memory.</p>

                            <div className="mb-puzzle">
                                {[0, 1, 2, 3].map((index) => (
                                    <button
                                        key={index}
                                        className={`mb-piece ${puzzlePieces.includes(index) ? 'done' : ''}`}
                                        onClick={() => setPuzzlePieces((old) =>
                                            old.includes(index) ? old : [...old, index]
                                        )}
                                        disabled={puzzlePieces.includes(index)}
                                    >
                                        {puzzlePieces.includes(index)
                                            ? ['🌸', '♡', '✨', '🌷'][index]
                                            : `Piece ${index + 1} · Tap`}
                                    </button>
                                ))}
                            </div>

                            <p className="mb-copy">{puzzlePieces.length} / 4 pieces completed</p>

                            {puzzlePieces.length === 4 && (
                                <div className="mb-letter" style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 42 }}>💞</div>
                                    <h3 style={{ color: '#9d5272' }}>Memory restored!</h3>
                                    <p className="mb-copy">
                                        Every little piece makes the story complete.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {scene === 3 && (
                        <div className="text-center">
                            <span className="mb-kicker">Chapter 03 · Our story</span>
                            <h2 className="mb-title">Moments in time</h2>
                            <p className="mb-copy">Choose all three moments to discover the story.</p>

                            <div className="mb-timeline">
                                {['First hello', 'A special day', 'Forever'].map((label, index) => (
                                    <button
                                        key={label}
                                        className={`mb-time ${timelineItems.includes(index) ? 'active' : ''}`}
                                        onClick={() => setTimelineItems((old) =>
                                            old.includes(index) ? old : [...old, index]
                                        )}
                                        disabled={timelineItems.includes(index)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>

                            <div className="mb-letter" style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: 38 }}>
                                    {timelineItems.length
                                        ? ['🌷', '📸', '💗'][timelineItems[timelineItems.length - 1]]
                                        : '♡'}
                                </div>
                                <h3 style={{ color: '#9d5272', fontFamily: 'Georgia' }}>
                                    {timelineItems.length
                                        ? ['The first hello', 'A day to treasure', 'Always and forever'][timelineItems[timelineItems.length - 1]]
                                        : 'Choose a memory'}
                                </h3>
                                <p className="mb-copy">
                                    {timelineItems.length
                                        ? [
                                            'Every beautiful story starts with one little hello.',
                                            'A moment that deserves to be remembered again and again.',
                                            'The best part of every memory is sharing it with you.',
                                        ][timelineItems[timelineItems.length - 1]]
                                        : 'Tap one of the moments above.'}
                                </p>
                            </div>

                            <p className="mb-copy">{timelineItems.length} / 3 moments discovered</p>
                        </div>
                    )}

                    {scene === 4 && (
                        <div className="text-center">
                            <span className="mb-kicker">Chapter 04 · Make a wish</span>
                            <h2 className="mb-title">Make a birthday wish</h2>
                            <p className="mb-copy">
                                Tap each flame to blow it out. Then tap the cake to cut it.
                            </p>

                            <div className="mb-candles">
                                {[0, 1, 2].map((index) => (
                                    <button
                                        key={index}
                                        className="mb-candle"
                                        onClick={() => setBlownCandles((old) =>
                                            old.includes(index) ? old : [...old, index]
                                        )}
                                        disabled={blownCandles.includes(index)}
                                    >
                                        <span className="mb-flame">
                                            {blownCandles.includes(index) ? '💨' : '🔥'}
                                        </span>
                                        <span className="mb-wax" />
                                    </button>
                                ))}
                            </div>

                            <button
                                className="mb-cake"
                                onClick={() => {
                                    if (blownCandles.length === 3 && !cakeCut) {
                                        setCakeCut(true)
                                        burstConfetti()
                                    }
                                }}
                                disabled={blownCandles.length !== 3 || cakeCut}
                                aria-label="Cut birthday cake"
                            >
                                {cakeCut ? '🍰  🍰' : '🎂'}
                            </button>

                            <p className="mb-copy">{blownCandles.length} / 3 candles blown out</p>
                            {blownCandles.length === 3 && !cakeCut && (
                                <p className="mb-copy">Now tap the cake to cut it!</p>
                            )}
                            {cakeCut && (
                                <h3 style={{ color: '#a65377' }}>Your wish is on its way! ❤️</h3>
                            )}
                        </div>
                    )}

                    {scene === 5 && (
                        <div className="text-center">
                            <span className="mb-kicker">Chapter 05 · From the heart</span>
                            <h2 className="mb-title">A letter for you</h2>
                            <p className="mb-copy">
                                There's something special tucked inside this envelope.
                            </p>

                            {!letterOpened ? (
                                <>
                                    <button
                                        className="mb-envelope"
                                        onClick={() => setLetterOpened(true)}
                                        aria-label="Open your letter"
                                    >
                                        ♡
                                    </button>
                                    <button className="mb-button" onClick={() => setLetterOpened(true)}>
                                        Open your letter 💌
                                    </button>
                                </>
                            ) : (
                                <div className="mb-letter">
                                    <span className="mb-kicker">A message just for you</span>
                                    <h2 style={{ fontFamily: 'Georgia', color: '#9d5272' }}>
                                        Dear {recipientName},
                                    </h2>
                                    <p style={{
                                        whiteSpace: 'pre-wrap',
                                        color: '#59434e',
                                        lineHeight: 1.9,
                                    }}>
                                        {message}
                                    </p>
                                    <p style={{ color: '#9d5272', marginTop: 20 }}>
                                        With love, {senderName} ❤️
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {scene === 6 && (
                        <div className="mb-center">
                            <span className="mb-kicker">Chapter 06 · The secret surprise</span>
                            <h2 className="mb-title">Something is waiting...</h2>
                            <p className="mb-copy">
                                Untie the ribbon, then lift the lid to discover your surprise.
                            </p>

                            <button className="mb-gift" onClick={() => {
                                if (!ribbonUntied) setRibbonUntied(true)
                                else if (!giftOpened) {
                                    setGiftOpened(true)
                                    burstConfetti()
                                }
                            }}>
                                {giftOpened ? '🎊' : ribbonUntied ? '🎁' : '🎀'}
                            </button>

                            {!ribbonUntied && (
                                <button className="mb-button" onClick={() => setRibbonUntied(true)}>
                                    Untie the ribbon
                                </button>
                            )}

                            {ribbonUntied && !giftOpened && (
                                <button className="mb-button" onClick={() => {
                                    setGiftOpened(true)
                                    burstConfetti()
                                }}>
                                    Lift the lid ✨
                                </button>
                            )}

                            {giftOpened && (
                                <div className="mb-letter" style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 55 }}>💝</div>
                                    <h2 style={{ fontSize: 26 }}>
                                        You are loved, {recipientName}!
                                    </h2>
                                    <p className="mb-copy">
                                        The best gift is every beautiful moment still waiting to happen.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {scene === 7 && (
                        <div className="mb-center">
                            <span className="mb-kicker">The final chapter</span>
                            <div style={{ fontSize: 65, marginTop: 15 }}>🎂</div>
                            <h1 className="mb-title">
                                Happy Birthday,<br />{recipientName}!
                            </h1>
                            <p className="mb-copy">
                                May life give you a thousand reasons to smile, a million
                                moments to cherish and all the love your heart can hold.
                            </p>

                            <div className="mb-letter" style={{ textAlign: 'center' }}>
                                <p style={{
                                    fontFamily: 'Georgia',
                                    fontSize: 20,
                                    color: '#9d5272',
                                }}>
                                    Your story is my favourite. ♡
                                </p>
                                <p className="mb-copy">With love, {senderName}</p>
                            </div>

                            {!celebrated ? (
                                <button className="mb-button" onClick={() => {
                                    setCelebrated(true)
                                    burstConfetti()
                                }}>
                                    Celebrate together ✨
                                </button>
                            ) : (
                                <>
                                    <h3 style={{ color: '#a65377', margin: 15 }}>
                                        Here's to a beautiful new chapter! ❤️
                                    </h3>
                                    <button className="mb-secondary" onClick={restart}>
                                        Replay the experience ↻
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <div className="mb-navigation">
                    <button
                        className="mb-secondary"
                        onClick={previousScene}
                        disabled={scene === 0}
                    >
                        ← Back
                    </button>

                    <span className="mb-count">
                        {canContinue
                            ? 'Chapter completed ✓'
                            : 'Complete this chapter to continue'}
                    </span>

                    {scene < 7 && (
                        <button
                            className="mb-button"
                            onClick={nextScene}
                            disabled={!canContinue}
                        >
                            Next chapter →
                        </button>
                    )}
                </div>
            </section>
        </main>
    )
}
