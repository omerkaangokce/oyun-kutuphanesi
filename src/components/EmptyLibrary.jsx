import Icon from './Icon'

export default function EmptyLibrary({ onAdd, onDiscover }) {
  return (
    <div className="empty">
      <div className="empty__art">
        <Icon name="gamepad" size={44} />
      </div>
      <h2>Kütüphanen henüz boş</h2>
      <p>
        Keşfet sekmesinden popüler oyunları tek tıkla ekleyebilir ya da oyun adıyla arayıp
        kütüphanene ekleyebilirsin. Eklediğin her şey tarayıcında saklanır.
      </p>
      <div className="empty__actions">
        <button className="btn btn--primary" onClick={onDiscover}>
          <Icon name="compass" />
          Oyun keşfet
        </button>
        <button className="btn btn--ghost" onClick={onAdd}>
          <Icon name="search" />
          Oyun ara
        </button>
      </div>
    </div>
  )
}
