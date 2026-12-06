import { useEffect, useState } from 'react'
import CoverImage from './CoverImage'
import Icon from './Icon'
import Modal from './Modal'
import { fetchGameDetails, storeUrl } from '../services/gameApi'

function scoreTone(score) {
  if (score >= 85) return 'great'
  if (score >= 70) return 'good'
  return 'meh'
}

/** Keşfet'te bir oyuna tıklanınca açılan detay penceresi. */
export default function GameDetailModal({ game, inLibrary, onAdd, onClose }) {
  const [details, setDetails] = useState(null)
  const [status, setStatus] = useState(game.steamAppID ? 'loading' : 'none') // loading | ready | error | none

  useEffect(() => {
    if (!game.steamAppID) return
    const controller = new AbortController()
    fetchGameDetails(game.steamAppID, { signal: controller.signal })
      .then((d) => {
        setDetails(d)
        setStatus(d ? 'ready' : 'none')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error')
      })
    return () => controller.abort()
  }, [game.steamAppID])

  const genres = details?.genres ?? game.genres ?? []
  const link = storeUrl(game)
  const onSale = game.savings > 0

  return (
    <Modal title={game.title} onClose={onClose} size="lg">
      <div className="modal__body detail">
        <div className="detail__media">
          <CoverImage src={game.cover} fallback={game.thumb} title={game.title} />
          {game.metacritic && (
            <span className={`score score--${scoreTone(game.metacritic)}`} title="Metacritic puanı">
              {game.metacritic}
            </span>
          )}
        </div>

        <div className="detail__info">
          <dl className="detail__facts">
            {details?.developers?.length > 0 && (
              <div>
                <dt>Geliştirici</dt>
                <dd>{details.developers.join(', ')}</dd>
              </div>
            )}
            {(details?.releaseDate || game.year) && (
              <div>
                <dt>Çıkış tarihi</dt>
                <dd>{details?.releaseDate ?? game.year}</dd>
              </div>
            )}
            {game.steamRating && (
              <div className="detail__fact--wide">
                <dt>Steam değerlendirmesi</dt>
                <dd>
                  {game.steamRating}
                  {game.steamPercent && (
                    <span className="detail__muted"> · Oyuncuların %{game.steamPercent}'si olumlu</span>
                  )}
                </dd>
              </div>
            )}
          </dl>

          {genres.length > 0 && (
            <div className="detail__group">
              <span className="field__label">Tür</span>
              <div className="genre-list">
                {genres.map((g) => (
                  <span key={g} className="genre-tag">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          )}

          {details?.features?.length > 0 && (
            <div className="detail__group">
              <span className="field__label">Özellikler</span>
              <div className="genre-list">
                {details.features.map((f) => (
                  <span key={f} className="feature-tag">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {status === 'loading' && (
            <div className="detail__loading" aria-label="Detaylar yükleniyor">
              <span />
              <span />
              <span />
            </div>
          )}
          {status === 'error' && (
            <p className="detail__muted">Oyun detayları şu an alınamadı.</p>
          )}
        </div>

        {details?.description && <p className="detail__desc">{details.description}</p>}

        <div className="detail__price">
          <div>
            <span className="detail__price-label">Steam'deki güncel fiyat</span>
            <div className="price price--lg">
              <strong>{game.price === 0 ? 'Ücretsiz' : `$${game.price.toFixed(2)}`}</strong>
              {onSale && (
                <>
                  <s>${game.normalPrice.toFixed(2)}</s>
                  <span className="sale-badge">-%{game.savings}</span>
                </>
              )}
            </div>
            <span className="detail__muted detail__note">Fiyatlar Steam ABD mağazasından alınır (USD).</span>
          </div>
          {link && (
            <a className="btn btn--ghost" href={link} target="_blank" rel="noreferrer">
              Steam'de görüntüle
              <Icon name="external" size={16} />
            </a>
          )}
        </div>
      </div>

      <footer className="modal__foot">
        <button className="btn btn--ghost" onClick={onClose}>
          Kapat
        </button>
        {inLibrary ? (
          <span className="d-card__owned detail__owned">
            <Icon name="check" size={16} />
            Kütüphanende
          </span>
        ) : (
          <button className="btn btn--primary" onClick={() => onAdd({ ...game, genres })}>
            <Icon name="plus" />
            Kütüphaneye ekle
          </button>
        )}
      </footer>
    </Modal>
  )
}
