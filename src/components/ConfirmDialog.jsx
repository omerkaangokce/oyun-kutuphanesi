import Modal from './Modal'

export default function ConfirmDialog({ game, onCancel, onConfirm }) {
  return (
    <Modal title="Oyunu sil" onClose={onCancel} size="sm">
      <div className="modal__body">
        <p className="confirm__text">
          <strong>{game.title}</strong> kütüphanenden kalıcı olarak silinecek. Bu işlem geri alınamaz.
        </p>
      </div>
      <footer className="modal__foot">
        <button className="btn btn--ghost" onClick={onCancel} autoFocus>
          Vazgeç
        </button>
        <button className="btn btn--danger" onClick={onConfirm}>
          Evet, sil
        </button>
      </footer>
    </Modal>
  )
}
