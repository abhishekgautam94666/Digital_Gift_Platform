
import axios from 'axios'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'

const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:8000'

import AnniversaryEnvelope from './components/AnniversaryEnvelope'
import LoveLetter from './components/LoveLetter'
import PhotoMemories from './components/PhotoMemories'
import LoveTimeline from './components/LoveTimeline'
import PromiseSection from './components/PromiseSection'
import FinalSurprise from './components/FinalSurprise'

const sections = [
    AnniversaryEnvelope,
    LoveLetter,
    PhotoMemories,
    LoveTimeline,
    PromiseSection,
    FinalSurprise,
]

function AnniversarySurprise() {
    const [currentStep, setCurrentStep] = useState(0)
    const location = useLocation()
    const { shareToken } = useParams()

    const [fetchedGift, setFetchedGift] = useState(null)
    const [isGiftLoading, setIsGiftLoading] = useState(false)
    const [giftError, setGiftError] = useState('')
    const CurrentSection = sections[currentStep]

    useEffect(() => {
        if (!shareToken) return

        const fetchGift = async () => {
            try {
                setIsGiftLoading(true)
                setGiftError('')

                const response = await axios.get(
                    `${API_URL}/api/gifts/${shareToken}`
                )

                setFetchedGift(response.data.gift)
            } catch (error) {
                setGiftError(
                    error.response?.data?.message || 'Gift not found'
                )
            } finally {
                setIsGiftLoading(false)
            }
        }

        fetchGift()
    }, [shareToken])

    const gift = fetchedGift ?? location.state?.gift

    const yourName =
        gift?.yourName ?? location.state?.yourName ?? ''

    const recipientName =
        gift?.recipientName ?? location.state?.recipientName ?? ''

    const message =
        gift?.message ?? location.state?.message ?? ''

    const photos =
        gift?.photos?.map((photo) => photo.url) ?? []

    if (shareToken && isGiftLoading) {
        return <div>Loading your anniversary gift...</div>
    }

    if (shareToken && giftError) {
        return <div>{giftError}</div>
    }

    const handleNext = () => {
        setCurrentStep((prev) => Math.min(prev + 1, sections.length - 1))
    }

    const handleReplay = () => {
        setCurrentStep(0)
    }

    return (
        <div className="min-h-screen bg-[#1c1019] text-white">

            <CurrentSection
                onNext={handleNext}
                onReplay={handleReplay}
                yourName={yourName}
                recipientName={recipientName}
                message={message}
                photos={photos}
            />itna
        </div>
    )
}

export default AnniversarySurprise
