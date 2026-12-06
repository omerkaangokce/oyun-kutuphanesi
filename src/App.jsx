import { useCallback, useEffect, useMemo, useState } from 'react'
import Board from './components/Board'
import ConfirmDialog from './components/ConfirmDialog'
import DiscoverPanel from './components/DiscoverPanel'
import EmptyLibrary from './components/EmptyLibrary'
import GameFormModal from './components/GameFormModal'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import Toasts from './components/Toasts'
import Toolbar from './components/Toolbar'
import { STORAGE_KEY, statusById } from './constants'
import { useLocalStorage } from './hooks/useLocalStorage'
import { prefetchDiscover } from './services/gameApi'

const SORTERS = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  title: (a, b) => a.title.localeCompare(b.title, 'tr'),
  rating: (a, b) => b.rating - a.rating,
  hours: (a, b) => b.hours - a.hours,
}

export default function App() {
  const [games, setGames] = useLocalStorage(STORAGE_KEY, [])
  const [view, setView] = useState('library')
  const [formInitial, setFormInitial] = useState(null) // null = form kapalı
  const [pendingDelete, setPendingDelete] = useState(null)
  const [toasts, setToasts] = useState([])
  const [filters, setFilters] = useState({
    query: '',
    platform: 'all',
    genre: 'all',
    sort: 'updated',
  })

  // Keşfet listesini arka planda hazırla: sekmeye geçildiğinde beklemeden açılsın
  useEffect(() => {
    prefetchDiscover()
  }, [])

  const notify = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  const closeForm = useCallback(() => setFormInitial(null), [])
  const closeConfirm = useCallback(() => setPendingDelete(null), [])

  // CREATE + UPDATE
  const saveGame = (data) => {
    const now = new Date().toISOString()
    if (data.id) {
      setGames((list) =>
        list.map((g) =>
          g.id === data.id
            ? {
                ...g,
                ...data,
                updatedAt: now,
                finishedAt: data.status === 'done' ? (g.finishedAt ?? now) : null,
              }
            : g,
        ),
      )
      notify(`"${data.title}" güncellendi`)
    } else {
      const game = {
        ...data,
        id: crypto.randomUUID(),
        addedAt: now,
        updatedAt: now,
        finishedAt: data.status === 'done' ? now : null,
      }
      setGames((list) => [game, ...list])
      notify(`"${data.title}" kütüphaneye eklendi`)
      setView('library')
    }
    setFormInitial(null)
  }

  // UPDATE (sadece durum)
  const moveGame = (id, status) => {
    const game = games.find((g) => g.id === id)
    if (!game || game.status === status) return
    const now = new Date().toISOString()
    setGames((list) =>
      list.map((g) =>
        g.id === id
          ? { ...g, status, updatedAt: now, finishedAt: status === 'done' ? now : null }
          : g,
      ),
    )
    notify(`"${game.title}" → ${statusById(status).label}`, 'info')
  }

  // DELETE
  const confirmDelete = () => {
    setGames((list) => list.filter((g) => g.id !== pendingDelete.id))
    notify(`"${pendingDelete.title}" silindi`, 'danger')
    setPendingDelete(null)
  }

  // READ (filtre + sıralama)
  const visibleGames = useMemo(() => {
    const q = filters.query.trim().toLocaleLowerCase('tr')
    return games
      .filter((g) => filters.platform === 'all' || g.platform === filters.platform)
      .filter((g) => filters.genre === 'all' || g.genres?.includes(filters.genre))
      .filter(
        (g) =>
          !q ||
          g.title.toLocaleLowerCase('tr').includes(q) ||
          g.note?.toLocaleLowerCase('tr').includes(q) ||
          g.notes?.toLocaleLowerCase('tr').includes(q),
      )
      .sort(SORTERS[filters.sort])
  }, [games, filters])

  // Kütüphanedeki oyunlarda geçen türler (filtre listesi için)
  const genreOptions = useMemo(
    () => [...new Set(games.flatMap((g) => g.genres ?? []))].sort((a, b) => a.localeCompare(b, 'tr')),
    [games],
  )

  const libraryTitles = useMemo(() => new Set(games.map((g) => g.title.toLowerCase())), [games])

  return (
    <div className="app">
      <Header
        view={view}
        onViewChange={setView}
        libraryCount={games.length}
        onAdd={() => setFormInitial({})}
      />

      <main className="main">
        {view === 'library' ? (
          games.length === 0 ? (
            <EmptyLibrary onAdd={() => setFormInitial({})} onDiscover={() => setView('discover')} />
          ) : (
            <>
              <StatsBar games={games} />
              <Toolbar
                filters={filters}
                onChange={setFilters}
                genreOptions={genreOptions}
                shownCount={visibleGames.length}
                totalCount={games.length}
              />
              <Board
                games={visibleGames}
                onEdit={(game) => setFormInitial(game)}
                onDelete={setPendingDelete}
                onMove={moveGame}
              />
            </>
          )
        ) : (
          <DiscoverPanel
            libraryTitles={libraryTitles}
            onAdd={(game) =>
              setFormInitial({
                title: game.title,
                cover: game.cover,
                thumb: game.thumb,
                steamAppID: game.steamAppID,
                apiId: game.apiId,
                genres: game.genres ?? [],
              })
            }
          />
        )}
      </main>

      <footer className="footer">
        React + Vite ile geliştirildi · Veriler tarayıcında (LocalStorage) saklanır · Oyun verisi:{' '}
        <a href="https://www.cheapshark.com" target="_blank" rel="noreferrer">
          CheapShark API
        </a>
      </footer>

      {formInitial && (
        <GameFormModal
          initial={formInitial}
          existingGames={games}
          onSave={saveGame}
          onClose={closeForm}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog game={pendingDelete} onCancel={closeConfirm} onConfirm={confirmDelete} />
      )}

      <Toasts toasts={toasts} />
    </div>
  )
}
