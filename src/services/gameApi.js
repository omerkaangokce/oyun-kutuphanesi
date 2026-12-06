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
    dealID: deal.dealID ?? null,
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

const REQUEST_TIMEOUT_MS = 20000 // CheapShark bazen yavaş cevap veriyor
const inFlight = new Map() // aynı liste için aynı anda tek istek

/** API'den listeyi çeker, LocalStorage'a kaydeder. Aynı anda gelen istekler tek isteği paylaşır. */
function fetchDiscover(tabId) {
  if (inFlight.has(tabId)) return inFlight.get(tabId)

  const tab = DISCOVER_TABS.find((t) => t.id === tabId) ?? DISCOVER_TABS[0]
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  const request = fetch(`${API_BASE}/deals?${tab.query}`, { signal: controller.signal })
    .then((res) => {
      if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`)
      return res.json()
    })
    .then((data) => {
      // Aynı oyun farklı fırsatlarla birden fazla gelebilir: başlığa göre tekilleştir
      const seen = new Set()
      const items = data.map(mapDeal).filter((g) => {
        const key = g.title.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      return writeCache(tabId, items)
    })
    .catch((err) => {
      if (err.name === 'AbortError') throw new Error('Sunucu zamanında yanıt vermedi.')
      throw err
    })
    .finally(() => {
      clearTimeout(timer)
      inFlight.delete(tabId)
    })

  inFlight.set(tabId, request)
  return request
}

/** Bileşen kapanırsa beklemeyi bırak (paylaşılan isteği iptal etmeden). */
function withSignal(promise, signal) {
  if (!signal) return promise
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException('İptal edildi', 'AbortError'))
    if (signal.aborted) return onAbort()
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(resolve, reject)
  })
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

  try {
    const entry = await withSignal(fetchDiscover(tabId), signal)
    return { ...entry, fromCache: false }
  } catch (err) {
    // İnternet yoksa veya sunucu yanıt vermezse, eski önbellek varsa onu göster
    if (err.name !== 'AbortError' && cached) {
      return { ...cached, fromCache: true, stale: true }
    }
    throw err
  }
}

/** Site açılınca Keşfet listelerini arka planda hazırlar. */
export function prefetchDiscover() {
  DISCOVER_TABS.forEach((t) => loadDiscoverGames(t.id).catch(() => {}))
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
    // Aynı anda başka istekler de yazmış olabilir: önbelleğin güncel halini okuyup üstüne ekle
    localStorage.setItem(
      GENRE_CACHE_KEY,
      JSON.stringify({ ...readGenreCache(), [steamAppID]: genres }),
    )
  } catch {
    // önbelleğe yazılamazsa sorun değil
  }
  return genres
}

/** Önbellekte varsa türleri hemen döndürür (yoksa undefined). */
export function getCachedGenres(steamAppID) {
  return steamAppID ? readGenreCache()[steamAppID] : undefined
}

/**
 * Birden fazla oyunun türünü, Steam'i yormamak için aynı anda en fazla 4 istekle getirir.
 * Her sonuç geldikçe onResult(appId, genres) çağrılır.
 */
export async function loadGenresFor(appIds, onResult, { signal } = {}) {
  const queue = [...new Set(appIds.filter(Boolean))]
  const worker = async () => {
    while (queue.length && !signal?.aborted) {
      const id = queue.shift()
      try {
        onResult(id, await fetchGenres(id, { signal }))
      } catch (err) {
        if (err.name === 'AbortError') return
        onResult(id, [])
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
}

// Detay penceresinde öne çıkarılacak Steam kategorileri (öncelik sırasıyla)
const FEATURED_CATEGORIES = [
  'Tek Oyunculu',
  'Çok Oyunculu',
  'Çevrimiçi Çok Oyunculu',
  'Eşli',
  'Çevrimiçi Eşli',
  'Çevrimiçi PvP',
  'Tam kontrolcü desteği',
  'Steam Başarımları',
  'Steam Cloud',
]
const detailsCache = new Map()

/** Detay penceresi için Steam'den açıklama, geliştirici, kategori ve türleri getirir. */
export async function fetchGameDetails(steamAppID, { signal } = {}) {
  if (!steamAppID) return null
  if (detailsCache.has(steamAppID)) return detailsCache.get(steamAppID)

  const res = await fetch(
    `/api/steam/appdetails?appids=${steamAppID}&l=turkish&filters=basic,genres,categories,developers,release_date`,
    { signal },
  )
  if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`)
  const data = (await res.json())?.[steamAppID]?.data
  if (!data) return null

  const categories = [...new Set((data.categories ?? []).map((c) => c.description))]
  const details = {
    description: (data.short_description ?? '').replace(/<[^>]+>/g, '').trim(),
    developers: data.developers ?? [],
    releaseDate: data.release_date?.date ?? null,
    genres: (data.genres ?? []).map((g) => GENRE_ALIASES[g.description] ?? g.description),
    features: FEATURED_CATEGORIES.filter((c) => categories.includes(c)).slice(0, 6),
  }
  detailsCache.set(steamAppID, details)
  return details
}

/** Oyunun mağaza sayfası: Steam varsa Steam, yoksa CheapShark yönlendirmesi. */
export function storeUrl(game) {
  if (game.steamAppID) return `https://store.steampowered.com/app/${game.steamAppID}/`
  if (game.dealID) return `https://www.cheapshark.com/redirect?dealID=${game.dealID}`
  return null
}
