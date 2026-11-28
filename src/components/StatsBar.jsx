import Icon from './Icon'

export default function StatsBar({ games }) {
  const total = games.length
  const playing = games.filter((g) => g.status === 'playing').length
  const done = games.filter((g) => g.status === 'done').length
  const hours = games.reduce((sum, g) => sum + (Number(g.hours) || 0), 0)
  const rated = games.filter((g) => g.rating > 0)
  const avgRating = rated.length
    ? (rated.reduce((sum, g) => sum + g.rating, 0) / rated.length).toFixed(1)
    : '–'
  const completion = total ? Math.round((done / total) * 100) : 0

  const stats = [
    { label: 'Toplam Oyun', value: total, icon: 'layers' },
    { label: 'Oynanıyor', value: playing, icon: 'play', tone: 'playing' },
    { label: 'Bitirilen', value: done, icon: 'trophy', tone: 'done' },
    { label: 'Toplam Süre', value: `${hours.toLocaleString('tr-TR')} sa`, icon: 'clock' },
    { label: 'Ortalama Puan', value: avgRating, icon: 'star' },
  ]

  return (
    <section className="stats" aria-label="İstatistikler">
      <div className="stats__grid">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.tone ? `stat--${s.tone}` : ''}`}>
            <div className="stat__icon">
              <Icon name={s.icon} size={18} />
            </div>
            <div>
              <div className="stat__value">{s.value}</div>
              <div className="stat__label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="progress" aria-label={`Tamamlama oranı yüzde ${completion}`}>
        <div className="progress__head">
          <span>Tamamlama oranı</span>
          <strong>%{completion}</strong>
        </div>
        <div className="progress__track">
          <div className="progress__fill" style={{ width: `${completion}%` }} />
        </div>
      </div>
    </section>
  )
}
