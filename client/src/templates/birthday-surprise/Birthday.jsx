import { useEffect, useMemo, useState } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import api from '../../services/api'

import defaultBirthdayData from './data/defaultBirthdayData.js'
import BirthdayContext from './components/BirthdayContext.js'
import Sprite from './components/Sprite.jsx'
import BirthdayFlow from './components/BirthdayFlow.jsx'
import './Birthday.css'

export default function BirthdaySurprise({ data: previewData }) {
  const { shareToken } = useParams()
  const location = useLocation()

  const locationPreviewData =
    location.state?.customData?.birthdaySurprise

  const [fetchedGift, setFetchedGift] = useState(null)
  const [isGiftLoading, setIsGiftLoading] = useState(false)
  const [giftError, setGiftError] = useState('')

  // Fetch paid Birthday Surprise gift using shareToken
  useEffect(() => {
    if (!shareToken) return

    let isActive = true

    const fetchGift = async () => {
      try {
        setIsGiftLoading(true)
        setGiftError('')

        const response = await api.get(`/api/gifts/${shareToken}`)

        if (isActive) {
          setFetchedGift(response.data.gift)
        }
      } catch (error) {
        if (isActive) {
          setGiftError(
            error.response?.data?.message || 'Gift not found'
          )
        }
      } finally {
        if (isActive) {
          setIsGiftLoading(false)
        }
      }
    }

    fetchGift()

    return () => {
      isActive = false
    }
  }, [shareToken])

  // Select saved customization data
  const savedData = shareToken
    ? fetchedGift?.customData?.birthdaySurprise
    : previewData || locationPreviewData

  // Get sender and recipient names from preview state or saved paid gift
  const yourName = shareToken
    ? fetchedGift?.yourName || ''
    : location.state?.yourName || ''

  const recipientName = shareToken
    ? fetchedGift?.recipientName || ''
    : location.state?.recipientName || ''

  const birthdayData = useMemo(() => {
    const saved = savedData || {}



    return {
      ...defaultBirthdayData,
      ...saved,
      text: {
        ...defaultBirthdayData.text,
        ...(saved.text || {}),
      },
      photos: {
        ...defaultBirthdayData.photos,
        ...(saved.photos || {}),
      },
    }
  }, [savedData])

  if (shareToken && isGiftLoading) {
    return <div className="bd-root">Loading your birthday surprise...</div>
  }

  if (shareToken && giftError) {
    return <div className="bd-root">{giftError}</div>
  }

  if (shareToken && !fetchedGift) {
    return <div className="bd-root">Gift not found.</div>
  }

  if (
    shareToken &&
    fetchedGift?.templateId &&
    fetchedGift.templateId !== 'birthday-surprise'
  ) {
    return <div className="bd-root">Invalid gift template.</div>
  }

  return (
    <div className="bd-root">
      <Sprite />

      <BirthdayContext.Provider value={birthdayData}>
        <BirthdayFlow
          data={birthdayData}
          yourName={yourName}
          recipientName={recipientName}
        />
      </BirthdayContext.Provider>
    </div>
  )
}