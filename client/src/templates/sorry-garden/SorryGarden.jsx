
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import api from '../../services/api'

import SorryGardenFlow from './components/SorryGardenFlow'
import {
    defaultGardenData,
    gardenThemes,
} from './data/defaultGardenData'

import './SorryGarden.css'

const SorryGarden = () => {
    const { shareToken } = useParams()
    const location = useLocation()

    const [gift, setGift] = useState(null)
    const [loading, setLoading] = useState(Boolean(shareToken))
    const [error, setError] = useState('')

    // Preview mode gets customized data from navigation state.
    const previewCustomData =
        location.state?.customData ||
        location.state?.gift?.customData ||
        {}

    // Fetch the actual gift when opening a shared link.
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

                // Fetch gift using the project's configured Axios instance
                const response = await api.get(
                    `/api/gifts/${encodeURIComponent(shareToken)}`
                )

                const giftData =
                    response.data?.gift ||
                    response.data?.data?.gift ||
                    response.data?.data ||
                    response.data

                if (!giftData || !giftData.customData) {
                    throw new Error('Gift data is not available.')
                }

                if (isMounted) {
                    setGift(giftData)
                }
            } catch (err) {
                console.error('Sorry Garden Gift Fetch Error:', err)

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

    // Merge defaults with the customer's saved customization.
    const data = useMemo(() => {
        const savedCustomData =
            gift?.customData || previewCustomData

        const gender = Number(savedCustomData?.g ?? 0)

        return {
            ...defaultGardenData(gender),
            ...savedCustomData,
        }
    }, [gift, previewCustomData])

    // Select the customer's chosen garden theme.
    const themeIndex = Number(data?.th ?? 0)

    const selectedTheme =
        gardenThemes[themeIndex] || gardenThemes[0]

    // Loading screen
    if (loading) {
        return (
            <div
                className="flex min-h-screen items-center justify-center px-4"
                style={{
                    background: '#ffe9a8',
                    color: '#3b2411',
                    fontFamily: "'Baloo 2', sans-serif",
                }}
            >
                <div className="text-center">
                    <div className="mb-4 animate-bounce text-6xl">
                        🌸
                    </div>

                    <h2 className="text-2xl font-bold">
                        Opening your Sorry Garden...
                    </h2>

                    <p className="mt-2">
                        Please wait a moment ❤️
                    </p>
                </div>
            </div>
        )
    }

    // Error screen
    if (error) {
        return (
            <div
                className="flex min-h-screen items-center justify-center px-4"
                style={{
                    background: '#ffe9a8',
                    color: '#3b2411',
                    fontFamily: "'Baloo 2', sans-serif",
                }}
            >
                <div className="max-w-md rounded-3xl bg-white/80 p-8 text-center shadow-xl">
                    <div className="mb-4 text-6xl">🥺</div>

                    <h2 className="text-2xl font-bold">
                        Sorry Garden could not open
                    </h2>

                    <p className="mt-3 wrap-break-word text-sm">
                        {error}
                    </p>
                </div>
            </div>
        )
    }

    // Gift flow
    return (
        <SorryGardenFlow
            data={data}
            theme={selectedTheme}
        />
    )
}

export default SorryGarden
