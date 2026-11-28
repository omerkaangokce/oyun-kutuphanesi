// CheapShark API: ücretsiz, API anahtarı gerektirmez.
// Dokümantasyon: https://apidocs.cheapshark.com/

const API_BASE = 'https://www.cheapshark.com/api/1.0'
const CACHE_PREFIX = 'oyun-kutuphanesi:kesfet:'
const CACHE_TTL_MS = 6 * 60 * 60 * 1000 // 6 saat

export const DISCOVER_TABS = [
  {
    id: 'deals',
    label: 'Popüler Fırsatlar',
    query: 'storeID=1&onSale=1&sortBy=Deal%20Rating&pageSize=30',
  },
  {
    id: 'top',
    label: 'En Yüksek Puanlılar',
    query: 'storeID=1&sortBy=Metacritic&pageSize=30',
  },
]

/** Steam uygulama kimliğinden yüksek çözünürlüklü kapak görseli üretir. */
export function steamCover(steamAppID) {
  if (!steamAppID) return null
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${steamAppID}/header.jpg`
}

// Steam değerlendirme metinlerinin Türkçe karşılıkları
const STEAM_RATINGS_TR = {
  'Overwhelmingly Positive': 'Son Derece Olumlu',
  'Very Positive': 'Çok Olumlu',
  Positive: 'Olumlu',
  'Mostly Positive': 'Çoğunlukla Olumlu',
  Mixed: 'Karışık',
  'Mostly Negative': 'Çoğunlukla Olumsuz',
  Negative: 'Olumsuz',
  'Very Negative': 'Çok Olumsuz',
  'Overwhelmingly Negative': 'Son Derece Olumsuz',
}

function toNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

// Bazı başlıklarda çift boşluk olabiliyor: temizle
const cleanTitle = (t) => String(t ?? '').replace(/\s+/g, ' ').trim()

function mapDeal(deal) {
  return {
    apiId: deal.gameID,
    title: cleanTitle(deal.title),
    steamAppID: deal.steamAppID || null,
    cover: steamCover(deal.steamAppID) || deal.thumb,
    thumb: deal.thumb,
    metacritic: toNumber(deal.metacriticScore),
    steamRating: STEAM_RATINGS_TR[deal.steamRatingText] ?? deal.steamRatingText ?? null,
    steamPercent: toNumber(deal.steamRatingPercent),
    price: Number(deal.salePrice),
    normalPrice: Number(deal.normalPrice),
    savings: Math.round(Number(deal.savings) || 0),
    year: deal.releaseDate ? new Date(deal.releaseDate * 1000).getFullYear() : null,
  }
}

function readCache(tabId) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + tabId)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeCache(tabId, items) {
  const entry = { savedAt: Date.now(), items }
  try {
    localStorage.setItem(CACHE_PREFIX + tabId, JSON.stringify(entry))
  } catch {
    // önbelleğe yazılamazsa sorun değil
  }
  return entry
}

/**
 * Keşfet listesini getirir.
 * Önce LocalStorage önbelleğine bakar; süresi dolmuşsa veya force=true ise API'den çeker
 * ve sonucu tekrar LocalStorage'a kaydeder.
 */
export async function loadDiscoverGames(tabId, { force = false, signal } = {}) {
  const cached = readCache(tabId)
  if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
    return { ...cached, fromCache: true }
  }

  const tab = DISCOVER_TABS.find((t) => t.id === tabId) ?? DISCOVER_TABS[0]

  try {
    const res = await fetch(`${API_BASE}/deals?${tab.query}`, { signal })
    if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`)
    const data = await res.json()

    // Aynı oyun farklı fırsatlarla birden fazla gelebilir: başlığa göre tekilleştir
    const seen = new Set()
    const items = data.map(mapDeal).filter((g) => {
      const key = g.title.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })

    return { ...writeCache(tabId, items), fromCache: false }
  } catch (err) {
    // İnternet yoksa eski önbellek varsa onu göster
    if (err.name !== 'AbortError' && cached) {
      return { ...cached, fromCache: true, stale: true }
    }
    throw err
  }
}

/** Oyun adına göre arama (form içindeki otomatik tamamlama için). */
export async function searchGames(title, { signal } = {}) {
  const res = await fetch(
    `${API_BASE}/games?title=${encodeURIComponent(title)}&limit=8`,
    { signal },
  )
  if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`)
  const data = await res.json()
  return data.map((g) => ({
    apiId: g.gameID,
    title: cleanTitle(g.external),
    steamAppID: g.steamAppID || null,
    cover: steamCover(g.steamAppID) || g.thumb,
    thumb: g.thumb,
  }))
}

// ---------- Oyun türleri (Steam mağaza API'si) ----------
// Steam, tarayıcıdan doğrudan isteğe izin vermediği (CORS) için istek kendi sitemizin
// /api/steam adresine gider; geliştirmede Vite, yayında Netlify bunu Steam'e iletir.
const GENRE_CACHE_KEY = 'oyun-kutuphanesi:turler'

// Steam'in Türkçe kısaltmalarını daha tanıdık hale getir
const GENRE_ALIASES = { RYO: 'RPG', 'Devasa Çok Oyunculu': 'MMO' }

function readGenreCache() {
  try {
    return JSON.parse(localStorage.getItem(GENRE_CACHE_KEY)) ?? {}
  } catch {
    return {}
  }
}

/** Steam uygulama kimliğine göre oyunun türlerini getirir, örn. ["Aksiyon", "RPG"]. */
export async function fetchGenres(steamAppID, { signal } = {}) {
  if (!steamAppID) return []
  const cache = readGenreCache()
  if (cache[steamAppID]) return cache[steamAppID]

  const res = await fetch(
    `/api/steam/appdetails?appids=${steamAppID}&l=turkish&filters=genres`,
    { signal },
  )
  if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`)
  const data = await res.json()
  const genres = (data?.[steamAppID]?.data?.genres ?? []).map(
    (g) => GENRE_ALIASES[g.description] ?? g.description,
  )

  try {
    localStorage.setItem(GENRE_CACHE_KEY, JSON.stringify({ ...cache, [steamAppID]: genres }))
  } catch {
    // önbelleğe yazılamazsa sorun değil
  }
  return genres
}
