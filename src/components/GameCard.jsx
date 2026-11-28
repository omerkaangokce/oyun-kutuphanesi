import CoverImage from './CoverImage'
import Icon from './Icon'
import StarRating from './StarRating'
import { STATUSES, platformById } from '../constants'

export default function GameCard({ game, onEdit, onDelete, onMove }) {
  const index = STATUSES.findIndex((s) => s.id === game.status)
  const prev = STATUSES[index - 1]
  const next = STATUSES[index + 1]
  const platform = platformById(game.platform)

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', game.id)
    e.dataTransfer.effectAllowed = 'move'
    e.currentTarget.classList.add('is-dragging')
  }

  return (
    <article
      className="game-card"
      draggable
      onDragStart={handleDragStart}
      onDragEnd={(e) => e.currentTarget.classList.remove('is-dragging')}
    >
      <div className="game-card__cover">
        <CoverImage src={game.cover} fallback={game.thumb} title={game.title} />
        {platform && <span className="chip chip--platform">{platform.short}</span>}
      </div>

      <div className="game-card__body">
        <h3 className="game-card__title" title={game.title}>
          {game.title}
        </h3>

        <div className="game-card__meta">
          {game.genres?.length > 0 && <span>{game.genres.slice(0, 2).join(' · ')}</span>}
          {game.notes && (
            <span className="game-card__hours" title={game.notes}>
              <Icon name="note" size={13} />
              Not
            </span>
          )}
          {Number(game.hours) > 0 && (
            <span className="game-card__hours">
              <Icon name="clock" size={13} />
              {game.hours} saat
            </span>
          )}
        </div>

        {game.rating > 0 && <StarRating value={game.rating} readOnly size={14} />}

        {game.note && <p className="game-card__note">“{game.note}”</p>}
      </div>

      <footer className="game-card__actions">
        <div className="game-card__move">
          <button
            className="icon-btn"
            disabled={!prev}
            onClick={() => onMove(game.id, prev.id)}
            title={prev ? `"${prev.label}" sütununa taşı` : undefined}
            aria-label={prev ? `${prev.label} sütununa taşı` : 'Taşınamaz'}
          >
            <Icon name="left" size={16} />
          </button>
          <button
            className="icon-btn"
            disabled={!next}
            onClick={() => onMove(game.id, next.id)}
            title={next ? `"${next.label}" sütununa taşı` : undefined}
            aria-label={next ? `${next.label} sütununa taşı` : 'Taşınamaz'}
          >
            <Icon name="right" size={16} />
          </button>
        </div>
        <div className="game-card__edit">
          <button className="icon-btn" onClick={() => onEdit(game)} title="Düzenle" aria-label="Düzenle">
            <Icon name="edit" size={15} />
          </button>
          <button
            className="icon-btn icon-btn--danger"
            onClick={() => onDelete(game)}
            title="Sil"
            aria-label="Sil"
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
      </footer>
    </article>
  )
}
