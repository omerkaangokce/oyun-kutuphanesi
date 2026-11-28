import { useState } from 'react'
import GameCard from './GameCard'
import Icon from './Icon'
import { STATUSES } from '../constants'

const COLUMN_ICONS = { backlog: 'layers', playing: 'play', done: 'trophy' }

export default function Board({ games, onEdit, onDelete, onMove }) {
  const [dragOver, setDragOver] = useState(null)

  const handleDrop = (e, statusId) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    setDragOver(null)
    if (id) onMove(id, statusId)
  }

  return (
    <div className="board">
      {STATUSES.map((status) => {
        const items = games.filter((g) => g.status === status.id)
        return (
          <section
            key={status.id}
            className={`column column--${status.id} ${dragOver === status.id ? 'is-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              e.dataTransfer.dropEffect = 'move'
              if (dragOver !== status.id) setDragOver(status.id)
            }}
            onDragLeave={(e) => {
              // Sadece sütunun dışına çıkıldığında vurguyu kaldır
              if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(null)
            }}
            onDrop={(e) => handleDrop(e, status.id)}
          >
            <header className="column__head">
              <div className="column__title">
                <span className="column__icon">
                  <Icon name={COLUMN_ICONS[status.id]} size={15} />
                </span>
                <h2>{status.label}</h2>
                <span className="column__count">{items.length}</span>
              </div>
              <p className="column__hint">{status.hint}</p>
            </header>

            <div className="column__list">
              {items.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onMove={onMove}
                />
              ))}
              {items.length === 0 && (
                <div className="column__empty">Buraya oyun sürükle</div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
