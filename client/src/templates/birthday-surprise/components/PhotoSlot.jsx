// File: client/src/templates/birthday-surprise/components/PhotoSlot.jsx
// Supports both string photo URLs and { url, publicId } photo objects

import { useContext, useState } from 'react'
import BirthdayContext from './BirthdayContext.js'

export default function PhotoSlot({ id, label = 'photo' }) {
  const { photos } = useContext(BirthdayContext)
  const [local, setLocal] = useState('')

  const savedPhoto = photos?.[id]

  const savedPhotoUrl =
    typeof savedPhoto === 'string'
      ? savedPhoto
      : savedPhoto?.url || ''

  const src = local || savedPhotoUrl

  const pick = (e) => {
    const file = e.target.files?.[0]

    if (file) {
      setLocal(URL.createObjectURL(file))
    }
  }

  return (
    <label
      className="ph"
      style={
        src
          ? { backgroundImage: `url("${src}")` }
          : undefined
      }
    >
      {!src && `+ ${label}`}

      <input
        type="file"
        accept="image/*"
        hidden
        onChange={pick}
      />
    </label>
  )
}