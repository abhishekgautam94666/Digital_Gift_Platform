
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react"

import LetterScreen from "./LetterScreen"
import DistanceScreen from "./DistanceScreen"
import LanternScreen from "./LanternScreen"
import CallScreen from "./CallScreen"
import StarsScreen from "./StarsScreen"
import MeterScreen from "./MeterScreen"
import FinalScreen from "./FinalScreen"

import { SkyCanvas, BurstCanvas } from "./MissYouEffects"

const SCREENS = [
    {
        Component: LetterScreen,
        label: "Chitthi",
        glow: [50, 0],
    },
    {
        Component: DistanceScreen,
        label: "Doori",
        glow: [15, 10],
    },
    {
        Component: LanternScreen,
        label: "Yaadein",
        glow: [85, 5],
    },
    {
        Component: CallScreen,
        label: "Call",
        glow: [50, 100],
    },
    {
        Component: StarsScreen,
        label: "Taare",
        glow: [50, 20],
    },
    {
        Component: MeterScreen,
        label: "Meter",
        glow: [20, 90],
    },
    {
        Component: FinalScreen,
        label: "Milan",
        glow: [80, 0],
    },
]

export default function MissYouFlow({ data, theme }) {
    const [index, setIndex] = useState(0)
    const [done, setDone] = useState(false)

    const fxRef = useRef(null)

    const currentScreen = SCREENS[index]
    const ActiveScreen = currentScreen.Component

    const go = useCallback((nextIndex) => {
        setIndex((previous) => {
            const next = Math.max(
                0,
                Math.min(nextIndex, SCREENS.length - 1)
            )

            return next
        })

        setDone(false)
    }, [])

    const next = useCallback(() => {
        go(index + 1)
    }, [go, index])

    const previous = useCallback(() => {
        go(index - 1)
    }, [go, index])

    const complete = useCallback(() => {
        setDone(true)
    }, [])

    // Keyboard navigation
    // Avoid navigation while user is typing
    useEffect(() => {
        const handleKeyDown = (event) => {
            const target = event.target

            const isTyping =
                target instanceof HTMLElement &&
                (
                    target.isContentEditable ||
                    ["INPUT", "TEXTAREA", "SELECT"].includes(
                        target.tagName
                    )
                )

            if (
                isTyping ||
                event.altKey ||
                event.ctrlKey ||
                event.metaKey
            ) {
                return
            }

            if (event.key === "ArrowRight") {
                event.preventDefault()
                next()
            }

            if (event.key === "ArrowLeft") {
                event.preventDefault()
                previous()
            }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
            window.removeEventListener("keydown", handleKeyDown)
        }
    }, [next, previous])

    const [glowX, glowY] = currentScreen.glow

    return (
        <div
            className="my-app"
            style={{
                "--my-gx": `${glowX}%`,
                "--my-gy": `${glowY}%`,
            }}
        >
            <SkyCanvas color={theme.vars.star} />

            <div className="my-aurora" aria-hidden="true">
                <i />
                <i />
                <i />
            </div>

            <div className="my-moon" aria-hidden="true" />

            <BurstCanvas
                ref={fxRef}
                colors={[
                    theme.vars.acc,
                    theme.vars.acc2,
                    theme.vars.star,
                    "#ffffff",
                ]}
            />

            {/* Screen progress indicators */}
            <div
                className="my-dots"
                aria-label="Gift progress"
            >
                {SCREENS.map((screen, screenIndex) => (
                    <button
                        key={screen.label}
                        type="button"
                        aria-label={`Go to ${screen.label}`}
                        aria-current={
                            index === screenIndex ? "step" : undefined
                        }
                        className={[
                            index === screenIndex ? "is-on" : "",
                            index > screenIndex ? "is-done" : "",
                        ]
                            .filter(Boolean)
                            .join(" ")}
                        onClick={() => go(screenIndex)}
                    />
                ))}
            </div>

            {/* Active screen - centered stage wrapper */}
            <div className="my-stage">
                <ActiveScreen
                    key={index}
                    data={data}
                    onComplete={complete}
                    burstRef={fxRef}
                    stepLabel={currentScreen.label}
                />
            </div>

            {/* Previous / Next navigation */}
            <div className="my-nav">
                <button
                    type="button"
                    className="my-nav-btn"
                    onClick={previous}
                    disabled={index === 0}
                >
                    ← Back
                </button>

                <button
                    type="button"
                    className={`my-nav-btn my-nav-next ${
                        done ? "is-ready" : ""
                    }`}
                    onClick={next}
                    disabled={index === SCREENS.length - 1}
                >
                    {index === SCREENS.length - 1
                        ? "Completed ❤️"
                        : "Next →"}
                </button>
            </div>
        </div>
    )
}
