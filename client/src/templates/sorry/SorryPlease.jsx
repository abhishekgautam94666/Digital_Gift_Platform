
import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { useLocation, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'

import { defaultSorryData, sorryThemes } from './data/defaultSorryData'
import SorryBear from './components/SorryBear'
import MistakesScreen from './components/MistakesScreen'
import PromisesScreen from './components/PromisesScreen'
import HeartScreen from './components/HeartScreen'
import FinalQuestionScreen from './components/FinalQuestionScreen'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const screenMeta = [
    { eyebrow: 'A little message for you', icon: '🧸' },
    { eyebrow: 'I know I made mistakes', icon: '🥺' },
    { eyebrow: 'A promise from my heart', icon: '🤞' },
    { eyebrow: 'Dil se, only for you', icon: '💗' },
    { eyebrow: 'Let me make it up to you', icon: '🎁' },
    { eyebrow: 'One last question', icon: '💌' },
]

function SorryPlease({ customData = {} }) {
    const { shareToken } = useParams()
    const location = useLocation()

    const [fetchedGift, setFetchedGift] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [giftError, setGiftError] = useState('')

    const [screen, setScreen] = useState(0)
    const [selectedOption, setSelectedOption] = useState(null)
    const [forgiven, setForgiven] = useState(false)

    // Har screen ka completion status
    const [introCount, setIntroCount] = useState(0)
    const [mistakesDone, setMistakesDone] = useState(false)
    const [promisesDone, setPromisesDone] = useState(false)
    const [heartDone, setHeartDone] = useState(false)

    // Gift data fetch
    useEffect(() => {
        if (!shareToken) return

        const controller = new AbortController()

        const fetchGift = async () => {
            try {
                setIsLoading(true)
                setGiftError('')

                const response = await axios.get(
                    `${API_URL}/api/gifts/${shareToken}`,
                    { signal: controller.signal }
                )

                setFetchedGift(response.data.gift)
            } catch (error) {
                if (error.code === 'ERR_CANCELED') return

                setGiftError(
                    error.response?.data?.message || 'Gift not found'
                )
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        fetchGift()

        return () => controller.abort()
    }, [shareToken])

    const gift = fetchedGift ?? location.state?.gift

    // Customization data merge
    const data = useMemo(() => {
        const savedData = {
            ...location.state?.customData,
            ...gift?.customData,
            ...customData,
        }

        const merged = {
            ...defaultSorryData,
            ...savedData,
            name:
                savedData.name ??
                gift?.recipientName ??
                location.state?.recipientName ??
                defaultSorryData.name,
            me:
                savedData.me ??
                gift?.yourName ??
                location.state?.yourName ??
                defaultSorryData.me,
        }

        const toList = (value, fallback) => {
            if (Array.isArray(value)) return value

            if (typeof value === 'string' && value.trim()) {
                return value
                    .split('\n')
                    .map((item) => item.trim())
                    .filter(Boolean)
            }

            return fallback
        }

        merged.msgs = toList(merged.msgs, defaultSorryData.msgs)
        merged.mis = toList(merged.mis, defaultSorryData.mis).slice(0, 4)
        merged.pro = toList(merged.pro, defaultSorryData.pro).slice(0, 6)

        if (typeof merged.opt === 'string') {
            merged.opt = merged.opt
                .split('\n')
                .filter(Boolean)
                .map((line) => {
                    const [emoji, name, message] = line.split('|')

                    return {
                        emoji: emoji?.trim() || '❤️',
                        name: name?.trim() || 'Surprise',
                        message: message?.trim() || '',
                    }
                })
        }

        if (!Array.isArray(merged.opt) || merged.opt.length === 0) {
            merged.opt = defaultSorryData.opt
        }

        merged.opt = merged.opt.slice(0, 3)

        return merged
    }, [location.state, gift, customData])

    const theme = sorryThemes[data.th] || sorryThemes[0]
    const accent = theme.primary
    const currentMeta = screenMeta[screen]

    // Current screen complete hone par hi Continue enable hoga
    const canContinue =
        screen === 0
            ? introCount >= 3
            : screen === 1
                ? mistakesDone
                : screen === 2
                    ? promisesDone
                    : screen === 3
                        ? heartDone
                        : screen === 4
                            ? selectedOption !== null
                            : false

    const next = () => {
        if (!canContinue) return

        setScreen((previous) => Math.min(previous + 1, 5))
    }

    const previous = () => {
        setScreen((previous) => Math.max(previous - 1, 0))
    }

    // Intro teddy interaction
    const handleIntroComfort = () => {
        if (introCount >= 3) return

        setIntroCount((previous) => {
            const nextCount = Math.min(previous + 1, 3)

            if (nextCount === 3) {
                confetti({
                    particleCount: 70,
                    spread: 75,
                    origin: { y: 0.65 },
                    colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
                })
            }

            return nextCount
        })
    }

    const introMessage =
        data.msgs[introCount % Math.max(data.msgs.length, 1)] ||
        'Please mujhe maaf kar do ❤️'

    const handleForgive = () => {
        setForgiven(true)

        confetti({
            particleCount: 130,
            spread: 90,
            origin: { y: 0.65 },
            colors: [accent, '#ffd166', '#ff8fab', '#ffffff'],
        })
    }

    const restart = () => {
        setScreen(0)
        setSelectedOption(null)
        setForgiven(false)
        setIntroCount(0)
        setMistakesDone(false)
        setPromisesDone(false)
        setHeartDone(false)
    }

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'ArrowRight') {
                next()
            }

            if (event.key === 'ArrowLeft') {
                previous()
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [screen, canContinue])

    if (shareToken && isLoading) {
        return (
            <div className="sorry-state">
                <span className="sorry-state-heart">💗</span>
                <p>Preparing something special...</p>
            </div>
        )
    }

    if (shareToken && giftError) {
        return (
            <div className="sorry-state">
                <span className="sorry-state-heart">🥺</span>
                <p>{giftError}</p>
            </div>
        )
    }

    if (shareToken && !gift) {
        return (
            <div className="sorry-state">
                <span className="sorry-state-heart">💌</span>
                <p>Gift not found</p>
            </div>
        )
    }

    const screens = [
        {
            title: `Hey ${data.name} 🥺`,
            description: 'Mujhse ek galti ho gayi...',
        },
        {
            title: 'Mujhe maaf kar do',
            description: 'Mujhe pata hai maine galti ki hai.',
        },
        {
            title: 'I Promise ❤️',
            description: 'Main tumse kuch promises karna chahta hoon.',
        },
        {
            title: 'Dil se Sorry',
            description: data.msgs.join(' '),
        },
        {
            title: 'Tumhare liye kya karun?',
            description: 'Please ek option choose kar lo.',
        },
        {
            title: data.q,
            description: 'Ek baar dil se soch lo...',
        },
    ]

    const active = screens[screen]

    return (
        <main
            className="sorry-experience"
            style={{
                '--sorry-accent': accent,
                '--sorry-bg': theme.bg,
                '--sorry-card': theme.card,
            }}
        >
            <div className="sorry-bg-orb sorry-bg-orb-one" />
            <div className="sorry-bg-orb sorry-bg-orb-two" />

            <div className="sorry-sparkles" aria-hidden="true">
                {Array.from({ length: 14 }, (_, index) => (
                    <span
                        key={index}
                        style={{ '--spark-index': index }}
                    >
                        ✦
                    </span>
                ))}
            </div>

            <div className="sorry-shell">
                <header className="sorry-topbar">
                    <div className="sorry-brand">
                        <span className="sorry-brand-icon">♡</span>
                        <span>just for you</span>
                    </div>

                    <div className="sorry-top-actions">
                        <span className="sorry-step-label">
                            {String(screen + 1).padStart(2, '0')}
                            <i>/</i> 06
                        </span>

                        <button
                            type="button"
                            className="sorry-restart"
                            onClick={restart}
                            aria-label="Restart this gift"
                            title="Start again"
                        >
                            ↻
                        </button>
                    </div>
                </header>

                <nav className="sorry-progress" aria-label="Gift progress">
                    {screens.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            className={`sorry-progress-step ${
                                index <= screen ? 'is-active' : ''
                            } ${index === screen ? 'is-current' : ''}`}
                            onClick={() => {
                                if (index <= screen) setScreen(index)
                            }}
                            disabled={index > screen}
                            aria-label={`Go to screen ${index + 1}`}
                            aria-current={index === screen ? 'step' : undefined}
                        >
                            <span />
                        </button>
                    ))}
                </nav>

                <AnimatePresence mode="wait">
                    <motion.section
                        key={screen}
                        className={`sorry-stage sorry-stage-${screen}`}
                        initial={{ opacity: 0, y: 24, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -18, scale: 0.99 }}
                        transition={{
                            duration: 0.38,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <div className="sorry-stage-heading">
                            <span className="sorry-eyebrow">
                                <span>{currentMeta.icon}</span>
                                {currentMeta.eyebrow}
                            </span>

                            <h1>{active.title}</h1>

                            {screen !== 3 && (
                                <p className="sorry-description">
                                    {active.description}
                                </p>
                            )}
                        </div>

                        {/* SCREEN 1: INTRO */}
                        {screen === 0 && (
                            <div className="sorry-intro-content">
                                <div className="sorry-bear-scene">
                                    <div className="sorry-scene-glow" />
                                    <div className="sorry-floating-heart heart-one">♡</div>
                                    <div className="sorry-floating-heart heart-two">♡</div>

                                    <SorryBear
                                        accent={accent}
                                        mood={introCount >= 3 ? 'happy' : 'crying'}
                                    />
                                </div>

                                <div className="sorry-note-card">
                                    <span className="sorry-note-pin">✦</span>

                                    <p>{introMessage}</p>

                                    <span className="sorry-note-sign">
                                        — {data.me}
                                    </span>
                                </div>

                                <div className="sorry-intro-action">
                                    <button
                                        type="button"
                                        onClick={handleIntroComfort}
                                        disabled={introCount >= 3}
                                    >
                                        {introCount >= 3
                                            ? 'Bear ab khush hai ❤️'
                                            : 'Bear ko tasalli do 🧸'}
                                    </button>

                                    <p>
                                        {introCount}/3 interactions complete
                                    </p>
                                </div>

                                <span className="sorry-soft-hint">
                                    I made this little thing just for you <span>♡</span>
                                </span>
                            </div>
                        )}

                        {/* SCREEN 2: MISTAKES */}
                        {screen === 1 && (
                            <div className="sorry-inner-panel">
                                <MistakesScreen
                                    items={data.mis}
                                    accent={accent}
                                    onComplete={() => setMistakesDone(true)}
                                />
                            </div>
                        )}

                        {/* SCREEN 3: PROMISES */}
                        {screen === 2 && (
                            <div className="sorry-inner-panel">
                                <PromisesScreen
                                    items={data.pro}
                                    accent={accent}
                                    onComplete={() => setPromisesDone(true)}
                                />
                            </div>
                        )}

                        {/* SCREEN 4: HEART */}
                        {screen === 3 && (
                            <div className="sorry-inner-panel sorry-heart-panel">
                                <HeartScreen
                                    accent={accent}
                                    onComplete={() => setHeartDone(true)}
                                />
                            </div>
                        )}

                        {/* SCREEN 5: CHOICES */}
                        {screen === 4 && (
                            <div className="sorry-choice-grid">
                                {data.opt.map((option, index) => (
                                    <motion.button
                                        key={`${option.name}-${index}`}
                                        type="button"
                                        whileHover={{ y: -5, scale: 1.015 }}
                                        whileTap={{ scale: 0.97 }}
                                        className={`sorry-choice-card ${
                                            selectedOption === option
                                                ? 'is-selected'
                                                : ''
                                        }`}
                                        onClick={() => setSelectedOption(option)}
                                        style={{
                                            '--choice-delay': `${index * 80}ms`,
                                        }}
                                    >
                                        <span className="sorry-choice-emoji">
                                            {option.emoji}
                                        </span>

                                        <span className="sorry-choice-name">
                                            {option.name}
                                        </span>

                                        <span className="sorry-choice-check">
                                            {selectedOption === option ? '✓' : '+'}
                                        </span>
                                    </motion.button>
                                ))}

                                <AnimatePresence>
                                    {selectedOption && (
                                        <motion.div
                                            className="sorry-choice-response"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 8 }}
                                        >
                                            <span>Yay! 🥰</span>
                                            <p>{selectedOption.message}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {/* SCREEN 6: FINAL QUESTION */}
                        {screen === 5 && (
                            <div className="sorry-final-panel">
                                <div className="sorry-final-envelope">💌</div>

                                <FinalQuestionScreen
                                    question={data.q}
                                    thankYou={data.ty}
                                    forgiven={forgiven}
                                    onForgive={handleForgive}
                                    accent={accent}
                                />

                                <p className="sorry-final-signature">
                                    With all my love,{' '}
                                    <strong>{data.me}</strong> ♡
                                </p>
                            </div>
                        )}
                    </motion.section>
                </AnimatePresence>

                <footer className="sorry-footer">
                    <button
                        type="button"
                        className="sorry-nav-btn sorry-back-btn"
                        onClick={previous}
                        disabled={screen === 0}
                    >
                        <span>←</span> Back
                    </button>

                    <span className="sorry-footer-caption">
                        made with <b>♥</b> for {data.name}
                    </span>

                    {screen < 5 ? (
                        <button
                            type="button"
                            className="sorry-nav-btn sorry-next-btn"
                            onClick={next}
                            disabled={!canContinue}
                        >
                            Continue <span>→</span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="sorry-nav-btn sorry-next-btn"
                            onClick={restart}
                        >
                            Replay <span>↻</span>
                        </button>
                    )}
                </footer>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Caveat:wght@500;600;700&display=swap');

                .sorry-experience{min-height:100svh;position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:28px 18px 22px;background:radial-gradient(circle at 15% 15%,rgba(255,255,255,.95),transparent 28%),radial-gradient(circle at 85% 80%,rgba(255,255,255,.7),transparent 30%),var(--sorry-bg);color:#49333a;font-family:'Baloo 2',sans-serif}
                .sorry-experience *{box-sizing:border-box}
                .sorry-bg-orb{position:absolute;z-index:-1;border-radius:50%;filter:blur(2px);pointer-events:none}
                .sorry-bg-orb-one{width:360px;height:360px;top:-180px;right:-100px;background:rgba(255,255,255,.48)}
                .sorry-bg-orb-two{width:300px;height:300px;bottom:-170px;left:-90px;background:color-mix(in srgb,var(--sorry-accent) 10%,transparent)}
                .sorry-sparkles{position:absolute;inset:0;overflow:hidden;pointer-events:none;color:var(--sorry-accent)}
                .sorry-sparkles span{position:absolute;left:calc((var(--spark-index)*7.7%) + 2%);top:calc((var(--spark-index)*19%) - 8%);font-size:12px;opacity:.28;animation:sorry-twinkle 3s ease-in-out infinite;animation-delay:calc(var(--spark-index)*-.31s)}
                .sorry-shell{width:min(100%,760px);position:relative;display:flex;flex-direction:column;min-height:min(900px,calc(100svh - 50px))}
                .sorry-topbar{display:flex;align-items:center;justify-content:space-between;padding:0 4px 18px}
                .sorry-brand{display:flex;align-items:center;gap:9px;color:#886e77;font-size:14px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
                .sorry-brand-icon{width:29px;height:29px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.75);color:var(--sorry-accent);font-size:22px;box-shadow:0 4px 14px rgba(92,55,66,.07)}
                .sorry-top-actions{display:flex;align-items:center;gap:12px}
                .sorry-step-label{font-size:12px;font-weight:800;letter-spacing:.13em;color:#a18b92}
                .sorry-step-label i{font-style:normal;opacity:.5;margin:0 4px}
                .sorry-restart{border:1px solid rgba(111,75,88,.12);background:rgba(255,255,255,.7);color:#876d77;width:36px;height:36px;border-radius:50%;font-size:22px;cursor:pointer;transition:.2s}
                .sorry-restart:hover{transform:rotate(-35deg);background:#fff;color:var(--sorry-accent)}
                .sorry-progress{display:flex;gap:8px;margin:0 4px 22px}
                .sorry-progress-step{height:7px;flex:1;padding:0;border:0;border-radius:20px;background:rgba(117,86,96,.13);overflow:hidden;cursor:pointer;transition:background .25s}
                .sorry-progress-step:disabled{cursor:not-allowed}
                .sorry-progress-step span{display:block;width:0;height:100%;border-radius:inherit;background:var(--sorry-accent);transition:width .35s ease}
                .sorry-progress-step.is-active span{width:100%}
                .sorry-progress-step.is-current{box-shadow:0 0 0 3px color-mix(in srgb,var(--sorry-accent) 15%,transparent)}
                .sorry-stage{position:relative;flex:1;min-height:570px;padding:clamp(24px,5vw,48px);border:1px solid rgba(255,255,255,.88);border-radius:34px;background:rgba(255,255,255,.67);backdrop-filter:blur(18px);box-shadow:0 24px 70px rgba(104,66,79,.11),inset 0 1px 0 rgba(255,255,255,.9);text-align:center;overflow:hidden}
                .sorry-stage:before{content:'';position:absolute;inset:10px;border:1px solid rgba(255,255,255,.58);border-radius:26px;pointer-events:none}
                .sorry-stage-heading{position:relative;z-index:1;margin:0 auto 18px;max-width:560px}
                .sorry-eyebrow{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:30px;background:color-mix(in srgb,var(--sorry-accent) 10%,white);color:var(--sorry-accent);font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
                .sorry-eyebrow span{font-size:16px;letter-spacing:0}
                .sorry-stage-heading h1{margin:13px 0 4px;color:#4d3540;font-size:clamp(30px,5vw,45px);line-height:1.13;font-weight:800;letter-spacing:-.035em}
                .sorry-description{margin:8px auto 0;color:#8b747d;font-size:16px;line-height:1.6;max-width:480px}
                .sorry-intro-content{position:relative;max-width:490px;margin:0 auto}
                .sorry-bear-scene{position:relative;width:min(100%,340px);margin:0 auto -3px;padding:2px 25px 0}
                .sorry-scene-glow{position:absolute;width:230px;height:190px;left:50%;top:45%;transform:translate(-50%,-50%);border-radius:50%;background:color-mix(in srgb,var(--sorry-accent) 12%,white);filter:blur(27px)}
                .sorry-floating-heart{position:absolute;z-index:2;color:var(--sorry-accent);font-family:serif;font-size:36px;opacity:.65;animation:sorry-float 3s ease-in-out infinite}
                .heart-one{left:3%;top:24%}
                .heart-two{right:2%;top:42%;font-size:25px;animation-delay:-1.2s}
                .sorry-bear-wrap{position:relative;z-index:1;width:min(280px,100%);margin:0 auto 5px}
                .sorry-note-card{position:relative;max-width:440px;margin:-2px auto 0;padding:20px 24px 17px;border:1px solid rgba(255,255,255,.9);border-radius:20px;background:rgba(255,255,255,.8);box-shadow:0 12px 32px rgba(100,65,76,.08);transform:rotate(-.7deg)}
                .sorry-note-pin{position:absolute;top:-12px;left:50%;transform:translateX(-50%);width:25px;height:25px;border-radius:50%;display:grid;place-items:center;background:var(--sorry-accent);color:#fff;font-size:12px;box-shadow:0 3px 9px color-mix(in srgb,var(--sorry-accent) 35%,transparent)}
                .sorry-note-card p{margin:0;color:#735d66;font-size:16px;line-height:1.55;font-weight:600}
                .sorry-note-sign{display:block;margin-top:7px;text-align:right;color:var(--sorry-accent);font:700 22px 'Caveat',cursive}
                .sorry-intro-action{margin:18px auto 0}
                .sorry-intro-action button{border:0;border-radius:30px;padding:12px 25px;background:var(--sorry-accent);color:white;font:800 14px 'Baloo 2',sans-serif;cursor:pointer;box-shadow:0 8px 20px color-mix(in srgb,var(--sorry-accent) 28%,transparent);transition:.2s}
                .sorry-intro-action button:hover:not(:disabled){transform:translateY(-2px)}
                .sorry-intro-action button:disabled{opacity:.75;cursor:default}
                .sorry-intro-action p{margin:7px 0 0;color:#a18b92;font-size:12px}
                .sorry-soft-hint{display:block;margin:16px 0 0;color:#a38f96;font-size:12px;letter-spacing:.04em}
                .sorry-soft-hint span{color:var(--sorry-accent);font-size:16px}
                .sorry-inner-panel{position:relative;z-index:1;max-width:510px;margin:26px auto 0;padding:24px;border:1px solid rgba(255,255,255,.9);border-radius:24px;background:rgba(255,255,255,.72);box-shadow:0 12px 35px rgba(100,65,76,.06);text-align:left}
                .sorry-heart-panel{display:flex;justify-content:center;align-items:center;min-height:280px;text-align:center}
                .sorry-choice-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;max-width:560px;margin:34px auto 0}
                .sorry-choice-card{position:relative;min-height:150px;padding:20px 12px;border:1.5px solid rgba(120,87,98,.13);border-radius:22px;background:rgba(255,255,255,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#5e4650;cursor:pointer;box-shadow:0 8px 22px rgba(100,65,76,.05);transition:border-color .2s,background .2s,box-shadow .2s}
                .sorry-choice-card:hover,.sorry-choice-card.is-selected{border-color:var(--sorry-accent);background:#fff;box-shadow:0 12px 28px color-mix(in srgb,var(--sorry-accent) 15%,transparent)}
                .sorry-choice-emoji{font-size:39px;line-height:1.2}
                .sorry-choice-name{font-size:15px;font-weight:800}
                .sorry-choice-check{position:absolute;top:9px;right:11px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--sorry-accent) 10%,white);color:var(--sorry-accent);font-size:14px;font-weight:800}
                .sorry-choice-response{grid-column:1/-1;padding:15px 20px;border-radius:17px;background:color-mix(in srgb,var(--sorry-accent) 9%,white);color:#70545f}
                .sorry-choice-response span{font-size:13px;font-weight:800;color:var(--sorry-accent);text-transform:uppercase;letter-spacing:.1em}
                .sorry-choice-response p{margin:4px 0 0;font-size:17px;font-weight:700}
                .sorry-final-panel{position:relative;z-index:1;max-width:510px;margin:15px auto 0;padding:20px 22px 12px;border:1px solid rgba(255,255,255,.9);border-radius:25px;background:rgba(255,255,255,.76)}
                .sorry-final-envelope{font-size:45px;margin-bottom:5px;animation:sorry-float 2.8s ease-in-out infinite}
                .sorry-final-signature{margin:15px 0 0;color:#a18a93;font-size:13px}
                .sorry-final-signature strong{color:var(--sorry-accent)}
                .sorry-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 4px 0}
                .sorry-nav-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-width:116px;padding:12px 19px;border-radius:30px;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s}
                .sorry-nav-btn span{font-size:18px;line-height:1}
                .sorry-back-btn{border:1px solid rgba(117,86,96,.17);background:rgba(255,255,255,.6);color:#8a747d}
                .sorry-back-btn:hover:not(:disabled){background:#fff;transform:translateX(-2px)}
                .sorry-back-btn:disabled{opacity:.35;cursor:not-allowed}
                .sorry-next-btn{border:1px solid var(--sorry-accent);background:var(--sorry-accent);color:#fff;box-shadow:0 8px 20px color-mix(in srgb,var(--sorry-accent) 28%,transparent)}
                .sorry-next-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 12px 25px color-mix(in srgb,var(--sorry-accent) 34%,transparent)}
                .sorry-next-btn:disabled{opacity:.4;cursor:not-allowed;box-shadow:none}
                .sorry-footer-caption{color:#a28e96;font-size:12px;text-align:center}
                .sorry-footer-caption b{color:var(--sorry-accent)}
                .sorry-state{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff7f5;color:#806a73;font-family:'Baloo 2',sans-serif;font-weight:700}
                .sorry-state-heart{font-size:48px;animation:sorry-float 1.8s ease-in-out infinite}
                .sorry-state p{margin:12px}
                @keyframes sorry-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
                @keyframes sorry-twinkle{0%,100%{opacity:.12;transform:scale(.8) rotate(0)}50%{opacity:.55;transform:scale(1.25) rotate(35deg)}}
                @media(max-width:600px){
                    .sorry-experience{padding:15px 12px 13px;align-items:flex-start}
                    .sorry-shell{min-height:calc(100svh - 28px)}
                    .sorry-topbar{padding-bottom:13px}
                    .sorry-brand{font-size:11px}
                    .sorry-progress{gap:5px;margin-bottom:13px}
                    .sorry-stage{min-height:0;padding:25px 17px 22px;border-radius:27px}
                    .sorry-stage:before{inset:7px;border-radius:20px}
                    .sorry-stage-heading{margin-bottom:12px}
                    .sorry-stage-heading h1{font-size:clamp(28px,8vw,36px)}
                    .sorry-description{font-size:14px}
                    .sorry-bear-scene{width:min(100%,300px);padding:0 22px}
                    .sorry-bear-wrap{width:min(250px,100%)}
                    .sorry-note-card{padding:17px 17px 14px}
                    .sorry-note-card p{font-size:14px}
                    .sorry-inner-panel{margin-top:18px;padding:17px 14px}
                    .sorry-choice-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:22px}
                    .sorry-choice-card{min-height:120px;padding:14px 8px}
                    .sorry-choice-emoji{font-size:32px}
                    .sorry-choice-name{font-size:13px}
                    .sorry-final-panel{padding:15px 12px 10px}
                    .sorry-footer{padding-top:13px;gap:6px}
                    .sorry-nav-btn{min-width:94px;padding:10px 13px;font-size:12px}
                    .sorry-footer-caption{font-size:10px}
                    .sorry-step-label{font-size:10px}
                }
                @media(max-height:760px) and (min-width:601px){
                    .sorry-shell{min-height:0}
                    .sorry-stage{min-height:510px;padding-top:28px;padding-bottom:25px}
                    .sorry-bear-scene{width:280px}
                    .sorry-bear-wrap{width:235px}
                    .sorry-note-card{padding:14px 20px}
                }
                @media(prefers-reduced-motion:reduce){
                    .sorry-experience *,.sorry-experience *:before,.sorry-experience *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}
                }
            `}</style>
        </main>
    )
}

export default SorryPlease
