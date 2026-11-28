import Icon from './Icon'

export default function Header({ view, onViewChange, libraryCount, onAdd }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="brand">
          <div className="brand__logo">
            <Icon name="gamepad" size={22} />
          </div>
          <div>
            <h1 className="brand__title">Oyun Kütüphanem</h1>
            <p className="brand__subtitle">Oynanacaklar, oynananlar, bitirilenler</p>
          </div>
        </div>

        <button className="btn btn--primary header__add" onClick={onAdd}>
          <Icon name="plus" />
          <span>Oyun Ekle</span>
        </button>

        <nav className="tabs" aria-label="Sayfalar">
          <button
            className={`tabs__item ${view === 'discover' ? 'is-active' : ''}`}
            onClick={() => onViewChange('discover')}
          >
            <Icon name="compass" />
            Keşfet
          </button>
          <button
            className={`tabs__item ${view === 'library' ? 'is-active' : ''}`}
            onClick={() => onViewChange('library')}
          >
            <Icon name="library" />
            Kütüphanem
            <span className="tabs__count">{libraryCount}</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
