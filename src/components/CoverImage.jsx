import { useState } from 'react'
import Icon from './Icon'

/**
 * Kapak görseli: önce büyük Steam görselini dener, yüklenemezse küçük görsele,
 * o da yoksa oyunun baş harfleriyle renkli bir yer tutucuya düşer.
 */
export default function CoverImage({ src, fallback, title, className = '' }) {
  const [failed, setFailed] = useState([])
  const current = [src, fallback].filter(Boolean).find((s) => !failed.includes(s))

  if (!current) {
    const initials = title
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('')
    const hue = [...title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 360
    return (
      <div
        className={`cover cover--placeholder ${className}`}
        style={{ '--hue': hue }}
        aria-label={title || 'Kapak görseli yok'}
      >
        {initials ? <span>{initials}</span> : <Icon name="gamepad" size={40} />}
      </div>
    )
  }

  return (
    <img
      className={`cover ${className}`}
      src={current}
      alt={title}
      loading="lazy"
      onError={() => setFailed((f) => [...f, current])}
    />
  )
}
