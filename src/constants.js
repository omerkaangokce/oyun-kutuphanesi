// Uygulama genelinde kullanılan sabit listeler

export const STORAGE_KEY = 'oyun-kutuphanesi:oyunlar'

export const STATUSES = [
  { id: 'backlog', label: 'Oynanacak', hint: 'Sırada bekleyenler' },
  { id: 'playing', label: 'Oynanıyor', hint: 'Şu an aktif olanlar' },
  { id: 'done', label: 'Bitti', hint: 'Tamamlananlar' },
]

export const PLATFORMS = [
  { id: 'pc', label: 'PC', short: 'PC' },
  { id: 'ps5', label: 'PlayStation 5', short: 'PS5' },
  { id: 'ps4', label: 'PlayStation 4', short: 'PS4' },
  { id: 'xbox', label: 'Xbox Series X|S', short: 'XBOX' },
  { id: 'switch', label: 'Nintendo Switch', short: 'SWITCH' },
  { id: 'mobile', label: 'Mobil', short: 'MOBİL' },
]

export const SORT_OPTIONS = [
  { id: 'updated', label: 'Son güncellenen' },
  { id: 'title', label: 'İsim (A-Z)' },
  { id: 'rating', label: 'En yüksek puan' },
  { id: 'hours', label: 'En çok oynanan' },
]

export const statusById = (id) => STATUSES.find((s) => s.id === id)
export const platformById = (id) => PLATFORMS.find((p) => p.id === id)
