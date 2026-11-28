import Icon from './Icon'

export default function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          <Icon name={t.type === 'danger' ? 'trash' : 'check'} size={16} />
          {t.message}
        </div>
      ))}
    </div>
  )
}
