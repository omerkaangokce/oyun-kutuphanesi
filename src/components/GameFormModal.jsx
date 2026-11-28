import { useEffect, useState } from 'react'
import CoverImage from './CoverImage'
import Icon from './Icon'
import Modal from './Modal'
import StarRating from './StarRating'
import { PLATFORMS, STATUSES } from '../constants'
import { fetchGenres, searchGames } from '../services/gameApi'

const EMPTY_FORM = {
  title: '',
  platform: 'pc',
  status: 'backlog',
  rating: 0,
  hours: '',
  note: '',
  notes: '',
  genres: [],
  cover: null,
  thumb: null,
  steamAppID: null,
  apiId: null,
}

export default function GameFormModal({ initial, existingGames, onSave, onClose }) {
  const isEdit = Boolean(initial?.id)
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initial })
  const [errors, setErrors] = useState({})

  // API araması: yalnızca kullanıcı yazdığında tetiklenir
  const [searchTerm, setSearchTerm] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    const term = searchTerm.trim()
    if (term.length < 3) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const found = await searchGames(term, { signal: controller.signal })
        setResults(found)
        setShowResults(true)
      } catch (err) {
        if (err.name !== 'AbortError') setResults([])
      } finally {
        if (!controller.signal.aborted) setSearching(false)
      }
    }, 400) // her tuşta değil, yazmayı bırakınca ara (debounce)

    return () => {
      clearTimeout(timer)
      controller.abort()
      setSearching(false)
    }
  }, [searchTerm])

  // 3 harften kısa aramalarda eski sonuçları gösterme
  const visibleResults = searchTerm.trim().length >= 3 ? results : []

  // Tür bilgisi: kullanıcı seçmez, Steam'den otomatik gelir
  const [genreStatus, setGenreStatus] = useState('idle') // idle | loading | error
  const needsGenres = Boolean(form.steamAppID) && form.genres.length === 0

  useEffect(() => {
    if (!needsGenres) return
    const controller = new AbortController()
    const appId = form.steamAppID
    fetchGenres(appId, { signal: controller.signal })
      .then((genres) => {
        // Bu arada başka oyun seçildiyse sonucu yok say
        setForm((f) => (f.steamAppID === appId ? { ...f, genres } : f))
        setGenreStatus('idle')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setGenreStatus('error')
      })
    return () => controller.abort()
  }, [needsGenres, form.steamAppID])

  const update = (patch) => {
    setForm((f) => ({ ...f, ...patch }))
    setErrors((e) => {
      const next = { ...e }
      Object.keys(patch).forEach((k) => delete next[k])
      return next
    })
  }

  const pickResult = (game) => {
    if (game.steamAppID) setGenreStatus('loading')
    update({
      genres: [],
      title: game.title,
      cover: game.cover,
      thumb: game.thumb,
      steamAppID: game.steamAppID,
      apiId: game.apiId,
    })
    setSearchTerm('')
    setShowResults(false)
  }

  const validate = () => {
    const next = {}
    const title = form.title.trim()
    if (!title) next.title = 'Oyun adı zorunlu.'
    else if (title.length > 80) next.title = 'Oyun adı en fazla 80 karakter olabilir.'
    else if (
      existingGames.some(
        (g) => g.id !== form.id && g.title.toLowerCase() === title.toLowerCase(),
      )
    ) {
      next.title = 'Bu oyun zaten kütüphanende var.'
    }

    if (form.hours !== '' && (Number(form.hours) < 0 || Number(form.hours) > 99999)) {
      next.hours = '0 ile 99999 arasında bir değer gir.'
    }
    if (form.note.length > 300) next.note = 'Bu alan en fazla 300 karakter olabilir.'
    if (form.notes.length > 500) next.notes = 'Bu alan en fazla 500 karakter olabilir.'
    return next
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const found = validate()
    if (Object.keys(found).length) {
      setErrors(found)
      return
    }
    onSave({
      ...form,
      title: form.title.trim(),
      note: form.note.trim(),
      notes: form.notes.trim(),
      hours: form.hours === '' ? 0 : Math.round(Number(form.hours) * 10) / 10,
    })
  }

  return (
    <Modal title={isEdit ? 'Oyunu düzenle' : 'Kütüphaneye oyun ekle'} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal__body form">
          <div className="form__side">
            <CoverImage
              key={form.cover || form.title}
              src={form.cover}
              fallback={form.thumb}
              title={form.title}
            />
            <div className="field">
              <span className="field__label">Tür</span>
              {form.genres.length > 0 ? (
                <div className="genre-list">
                  {form.genres.map((g) => (
                    <span key={g} className="genre-tag">
                      {g}
                    </span>
                  ))}
                </div>
              ) : genreStatus === 'error' ? (
                <p className="genre-box__hint">Tür bilgisi şu an alınamadı.</p>
              ) : genreStatus === 'loading' || needsGenres ? (
                <p className="genre-box__hint">Tür bilgisi getiriliyor…</p>
              ) : (
                <p className="genre-box__hint">
                  Oyun adını yazıp listeden seçtiğinde tür Steam'den otomatik eklenir.
                </p>
              )}
            </div>

            <div className="field">
              <span className="field__label">Durum</span>
              <div className="segmented" role="radiogroup" aria-label="Durum">
                {STATUSES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={form.status === s.id}
                    className={`segmented__item segmented__item--${s.id} ${form.status === s.id ? 'is-active' : ''}`}
                    onClick={() => update({ status: s.id })}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span className="field__label">Puanın</span>
              <StarRating value={form.rating} onChange={(rating) => update({ rating })} />
            </div>
          </div>

          <div className="form__fields">
            <div className={`field ${errors.title ? 'has-error' : ''}`}>
              <label htmlFor="title">Oyun adı *</label>
              <div className="autocomplete">
                <input
                  id="title"
                  autoComplete="off"
                  placeholder="Örn. Elden Ring (yazınca öneriler gelir)"
                  value={form.title}
                  onChange={(e) => {
                    // Yeni oyun eklerken ad elle değiştirilirse, seçilen Steam oyunuyla bağı kopar
                    const unlink =
                      !isEdit && form.apiId
                        ? { apiId: null, steamAppID: null, cover: null, thumb: null, genres: [] }
                        : {}
                    update({ title: e.target.value, ...unlink })
                    setSearchTerm(e.target.value)
                  }}
                  onFocus={() => visibleResults.length > 0 && setShowResults(true)}
                  onBlur={() => setShowResults(false)}
                  autoFocus={!isEdit}
                />
                {searching && <span className="autocomplete__spinner" aria-label="Aranıyor" />}
                {showResults && visibleResults.length > 0 && (
                  <ul className="autocomplete__list">
                    {visibleResults.map((r) => (
                      <li key={r.apiId}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => pickResult(r)}
                        >
                          <img src={r.thumb} alt="" loading="lazy" />
                          <span>{r.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {errors.title && <p className="field__error">{errors.title}</p>}
            </div>

            <div className="form__row">
              <div className="field">
                <label htmlFor="platform">Platform</label>
                <select
                  id="platform"
                  className="select"
                  value={form.platform}
                  onChange={(e) => update({ platform: e.target.value })}
                >
                  {PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className={`field ${errors.hours ? 'has-error' : ''}`}>
                <label htmlFor="hours">Oynama süresi (saat)</label>
                <input
                  id="hours"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="0"
                  value={form.hours}
                  onChange={(e) => update({ hours: e.target.value })}
                />
                {errors.hours && <p className="field__error">{errors.hours}</p>}
              </div>
            </div>

            <div className={`field ${errors.note ? 'has-error' : ''}`}>
              <label htmlFor="note">
                Görüşlerin <span className="field__counter">{form.note.length}/300</span>
              </label>
              <textarea
                id="note"
                rows="3"
                placeholder="Oyun hakkındaki görüşlerini paylaşabilirsin…"
                value={form.note}
                onChange={(e) => update({ note: e.target.value })}
              />
              {errors.note && <p className="field__error">{errors.note}</p>}
            </div>

            <div className={`field ${errors.notes ? 'has-error' : ''}`}>
              <label htmlFor="notes">
                Notların <span className="field__counter">{form.notes.length}/500</span>
              </label>
              <textarea
                id="notes"
                rows="3"
                placeholder="Kendine notlar: nerede kaldın, sıradaki görev, ipuçları…"
                value={form.notes}
                onChange={(e) => update({ notes: e.target.value })}
              />
              {errors.notes && <p className="field__error">{errors.notes}</p>}
            </div>
          </div>
        </div>

        <footer className="modal__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Vazgeç
          </button>
          <button type="submit" className="btn btn--primary">
            <Icon name={isEdit ? 'check' : 'plus'} />
            {isEdit ? 'Değişiklikleri kaydet' : 'Kütüphaneye ekle'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
