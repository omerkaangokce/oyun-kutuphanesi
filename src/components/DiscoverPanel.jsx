import { useEffect, useState } from 'react'
import CoverImage from './CoverImage'
import Icon from './Icon'
import { DISCOVER_TABS, loadDiscoverGames } from '../services/gameApi'

function scoreTone(score) {
  if (score >= 85) return 'great'
  if (score >= 70) return 'good'
  return 'meh'
}

function timeAgo(ts) {
  const minutes = Math.round((Date.now() - ts) / 60000)
  if (minutes < 1) return 'az önce'
  if (minutes < 60) return `${minutes} dk önce`
  return `${Math.round(minutes / 60)} saat önce`
}

export default function DiscoverPanel({ libraryTitles, onAdd }) {
  const [tab, setTab] = useState(DISCOVER_TABS[0].id)
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const reload = () => {
    setStatus('loading')
    setReloadKey((k) => k + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    loadDiscoverGames(tab, { force: reloadKey > 0, signal: controller.signal })
      .then((result) => {
        setData(result)
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message || 'Bilinmeyen hata')
        setStatus('error')
      })
    return () => controller.abort()
  }, [tab, reloadKey])

  const items = (data?.items ?? []).filter((g) =>
    g.title.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <section className="discover">
      <div className="discover__head">
        <div>
          <h2 className="section-title">Keşfet</h2>
          <p className="section-sub">
            Steam'in popüler ve en beğenilen oyunlarına göz at, ilgini çekenleri kütüphanene ekle.
          </p>
        </div>
        <div className="discover__controls">
          <div className="pills" role="tablist">
            {DISCOVER_TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={`pill ${tab === t.id ? 'is-active' : ''}`}
                onClick={() => {
                  if (t.id === tab) return
                  setStatus('loading')
                  setTab(t.id)
                  setReloadKey(0)
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="search search--sm">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Listede ara…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            className="btn btn--ghost"
            onClick={reload}
            disabled={status === 'loading'}
            title="Listeyi yenile"
          >
            <Icon name="refresh" className={status === 'loading' ? 'spin' : ''} />
            Yenile
          </button>
        </div>
      </div>

      {data && status === 'ready' && (
        <p className="discover__source">
          {data.stale && 'Bağlantı kurulamadı, son kaydedilen liste gösteriliyor · '}
          Son güncelleme: {timeAgo(data.savedAt)}
        </p>
      )}

      {status === 'error' && (
        <div className="notice notice--error">
          <Icon name="alert" />
          <div>
            <strong>Oyun listesi yüklenemedi.</strong> {error}
          </div>
          <button className="btn btn--ghost" onClick={reload}>
            Tekrar dene
          </button>
        </div>
      )}

      <div className="discover__grid">
        {status === 'loading' &&
          Array.from({ length: 8 }, (_, i) => <div key={i} className="d-card d-card--skeleton" />)}

        {status === 'ready' &&
          items.map((game) => {
            const inLibrary = libraryTitles.has(game.title.toLowerCase())
            return (
              <article key={game.apiId} className="d-card">
                <div className="d-card__cover">
                  <CoverImage src={game.cover} fallback={game.thumb} title={game.title} />
                  {game.metacritic && (
                    <span className={`score score--${scoreTone(game.metacritic)}`} title="Metacritic puanı">
                      {game.metacritic}
                    </span>
                  )}
                  {game.savings > 0 && <span className="chip chip--sale">-%{game.savings}</span>}
                </div>
                <div className="d-card__body">
                  <h3 className="d-card__title" title={game.title}>
                    {game.title}
                  </h3>
                  <div className="d-card__meta">
                    {game.year && <span>{game.year}</span>}
                    {game.steamRating && <span>{game.steamRating}</span>}
                  </div>
                  <div className="d-card__foot">
                    <div className="price">
                      {game.savings > 0 && <s>${game.normalPrice.toFixed(2)}</s>}
                      <strong>{game.price === 0 ? 'Ücretsiz' : `$${game.price.toFixed(2)}`}</strong>
                    </div>
                    {inLibrary ? (
                      <span className="d-card__owned">
                        <Icon name="check" size={15} />
                        Kütüphanede
                      </span>
                    ) : (
                      <button className="btn btn--sm btn--primary" onClick={() => onAdd(game)}>
                        <Icon name="plus" size={15} />
                        Ekle
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
      </div>

      {status === 'ready' && items.length === 0 && (
        <p className="discover__empty">“{query}” ile eşleşen oyun yok.</p>
      )}
    </section>
  )
}
