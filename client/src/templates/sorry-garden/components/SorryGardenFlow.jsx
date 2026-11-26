
import { useState } from 'react'

import FlowerScreen from './FlowerScreen'
import ScratchScreen from './ScratchScreen'
import PromisesScreen from './PromisesScreen'
import HeartScreen from './HeartScreen'
import WheelScreen from './WheelScreen'
import BalloonScreen from './BalloonScreen'
import FinalScreen from './FinalScreen.jsx'

const SorryGardenFlow = ({ data, theme }) => {
    const [currentStage, setCurrentStage] = useState(0)
    const [replayKey, setReplayKey] = useState(0)

    const stages = [
        {
            id: 'flower',
            component: FlowerScreen,
        },
        {
            id: 'scratch',
            component: ScratchScreen,
        },
        {
            id: 'promises',
            component: PromisesScreen,
        },
        {
            id: 'heart',
            component: HeartScreen,
        },
        {
            id: 'wheel',
            component: WheelScreen,
        },
        {
            id: 'balloons',
            component: BalloonScreen,
        },
        {
            id: 'final',
            component: FinalScreen,
        },
    ]

    const CurrentScreen = stages[currentStage].component

    const handleComplete = () => {
        setCurrentStage((previous) =>
            Math.min(previous + 1, stages.length - 1)
        )
    }

    // Replay: saari activities aur unka progress reset karo
    const handleReplay = () => {
        setCurrentStage(0)
        setReplayKey((previous) => previous + 1)
    }

    return (
        <main
            className="sorry-garden-root flex min-h-screen w-full items-center justify-center px-4 py-8"
            style={{
                background: theme?.background || '#ffe9a8',
                color: '#3b2411',
                fontFamily: "'Baloo 2', sans-serif",
            }}
        >
            <div
                className="w-full rounded-[28px] px-4 py-8 shadow-xl sm:px-8"
                style={{
                    maxWidth: 520,
                    background: 'rgba(255,255,255,.72)',
                    border: '2px solid rgba(255,255,255,.8)',
                }}
            >
                {/* Progress */}
                <div className="mb-8">
                    <div className="mb-2 flex items-center justify-between text-sm font-bold">
                        <span>Sorry Garden 🌸</span>

                        <span>
                            {currentStage + 1} / {stages.length}
                        </span>
                    </div>

                    <div
                        className="h-2.5 overflow-hidden rounded-full"
                        style={{ background: '#ead9bd' }}
                    >
                        <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${((currentStage + 1) / stages.length) * 100}%`,
                                background: theme?.accent || '#f2680c',
                            }}
                        />
                    </div>
                </div>

                {/* Current activity */}
                <CurrentScreen
                    key={`${replayKey}-${stages[currentStage].id}`}
                    data={data}
                    theme={theme}
                    onComplete={handleComplete}
                    onReplay={handleReplay}
                />

                {/* Previous Step */}
                {currentStage > 0 &&
                    currentStage < stages.length - 1 && (
                        <button
                            type="button"
                            onClick={() =>
                                setCurrentStage((previous) => previous - 1)
                            }
                            className="mt-8 w-full text-sm font-semibold underline"
                            style={{
                                color: theme?.accent || '#f2680c',
                            }}
                        >
                            Previous step
                        </button>
                    )}
            </div>
        </main>
    )
}

export default SorryGardenFlow
