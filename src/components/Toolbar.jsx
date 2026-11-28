import Icon from './Icon'
import { PLATFORMS, SORT_OPTIONS } from '../constants'

export default function Toolbar({ filters, onChange, genreOptions, shownCount, totalCount }) {
  const update = (patch) => onChange({ ...filters, ...patch })
  const isFiltered = filters.query || filters.platform !== 'all' || filters.genre !== 'all'

  return (
    <div className="toolbar">
      <label className="search">
        <Icon name="search" />
        <input
          type="search"
          placeholder="Ad, görüş veya notlarda ara…"
          value={filters.query}
          onChange={(e) => update({ query: e.target.value })}
        />
      </label>

      <select
        className="select"
        value={filters.platform}
        onChange={(e) => update({ platform: e.target.value })}
        aria-label="Platforma göre filtrele"
      >
        <option value="all">Tüm platformlar</option>
        {PLATFORMS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>

      {genreOptions.length > 0 && (
        <select
          className="select"
          value={filters.genre}
          onChange={(e) => update({ genre: e.target.value })}
          aria-label="Türe göre filtrele"
        >
          <option value="all">Tüm türler</option>
          {genreOptions.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      )}

      <select
        className="select"
        value={filters.sort}
        onChange={(e) => update({ sort: e.target.value })}
        aria-label="Sıralama"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>

      <div className="toolbar__meta">
        {isFiltered ? (
          <>
            {totalCount} oyundan {shownCount} tanesi gösteriliyor
            <button
              className="link-btn"
              onClick={() => update({ query: '', platform: 'all', genre: 'all' })}
            >
              Temizle
            </button>
          </>
        ) : (
          <>İpucu: kartları sürükleyip sütunlar arasında taşıyabilirsin</>
        )}
      </div>
    </div>
  )
}
