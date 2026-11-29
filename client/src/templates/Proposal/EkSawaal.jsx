// File: client/src/templates/ek-sawaal/EkSawaal.jsx

import { useCallback, useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'

import api from '../../services/api'

import EkSawaalFlow from './components/EkSawaalFlow'
import { defaultEkSawaalData } from './data/defaultEkSawaalData'

import './EkSawaal.css'

export default function EkSawaal() {
    const { shareToken } = useParams()
    const location = useLocation()

    // Preview mode: checkout se customData aur photos receive karo
    const previewCustomData =
        location.state?.customData ||
        location.state?.gift?.customData ||
        {}

    const previewPhotos =
        location.state?.photos ||
        location.state?.gift?.photos ||
        previewCustomData.photos ||
        []

    const [data, setData] = useState(() => ({
        ...defaultEkSawaalData,
        ...previewCustomData,
        photos: previewPhotos,
    }))

    const [loading, setLoading] = useState(Boolean(shareToken))
    const [error, setError] = useState('')

    // Fetch the actual gift when someone opens the shared link.
    useEffect(() => {
        let isMounted = true

        const fetchGift = async () => {
            if (!shareToken) {
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                setError('')

                const response = await api.get(
                    `/api/gifts/${encodeURIComponent(shareToken)}`
                )

                const giftData =
                    response.data?.gift ||
                    response.data?.data?.gift ||
                    response.data?.data ||
                    response.data

                if (!giftData) {
                    throw new Error('Gift data is not available.')
                }

                // Prevent another template's gift from opening here.
                if (giftData.templateId !== 'proposal') {
                    throw new Error('This is not a valid Proposal gift.')
                }

                if (!giftData.customData) {
                    throw new Error('Proposal customization data is missing.')
                }

                // Gift customization ke saath uploaded photos bhi load karo
                if (isMounted) {
                    setData({
                        ...defaultEkSawaalData,
                        ...giftData.customData,
                        photos: giftData.photos || giftData.customData?.photos || [],
                    })
                }
            } catch (err) {
                console.error('Proposal Gift Fetch Error:', err)

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        'Unable to load this gift.'
                    )
                }
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchGift()

        return () => {
            isMounted = false
        }
    }, [shareToken])

    // Update the current experience data when customization is saved.
    const handleSave = useCallback((next) => {
        setData((previous) => ({
            ...previous,
            ...next,
        }))
    }, [])

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="mb-4 text-5xl animate-pulse">
                        💌
                    </div>

                    <h2 className="text-xl font-semibold">
                        Preparing your special surprise...
                    </h2>

                    <p className="mt-2 text-sm">
                        Please wait a moment ❤️
                    </p>
                </div>
            </div>
        )
    }

    // Error screen
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="max-w-md text-center">
                    <div className="mb-4 text-5xl">
                        🥺
                    </div>

                    <h2 className="text-xl font-semibold">
                        Proposal could not open
                    </h2>

                    <p className="mt-3 text-sm wrap-break-word">
                        {error}
                    </p>
                </div>
            </div>
        )
    }

    // Original Proposal experience
    return (
        <EkSawaalFlow
            data={data}
            onSave={handleSave}
        />
    )
}