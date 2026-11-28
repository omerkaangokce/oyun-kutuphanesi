import { useState } from 'react'
import Icon from './Icon'

/** 1-5 arası yıldız puanı. readOnly verilirse sadece gösterir. */
export default function StarRating({ value = 0, onChange, readOnly = false, size = 22 }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value

  if (readOnly) {
    return (
      <div className="stars stars--readonly" aria-label={`${value} / 5 puan`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Icon key={n} name="star" size={size} filled={n <= value} className={n <= value ? 'on' : ''} />
        ))}
      </div>
    )
  }

  return (
    <div className="stars" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Puan">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} yıldız`}
          className={n <= shown ? 'on' : ''}
          onMouseEnter={() => setHover(n)}
          // Aynı yıldıza tekrar tıklanırsa puan sıfırlanır
          onClick={() => onChange(value === n ? 0 : n)}
        >
          <Icon name="star" size={size} filled={n <= shown} />
        </button>
      ))}
      <span className="stars__label">{value ? `${value}/5` : 'Puan yok'}</span>
    </div>
  )
}
