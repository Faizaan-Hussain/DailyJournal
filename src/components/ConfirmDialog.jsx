import Modal from './Modal'

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm, onClose, danger = true }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-7 flex justify-end gap-3">
        <button onClick={onClose} className="btn-ghost">Cancel</button>
        <button onClick={() => { onConfirm(); onClose() }} className={danger ? 'btn-danger' : 'btn-primary'}>{confirmLabel}</button>
      </div>
    </Modal>
  )
}
