import { btnPrimary } from '../ui'
import { Modal } from './Modal'

export function SuccessModal({ open, title, text, onClose, returnFocus }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="success-title" describedBy="success-text" returnFocus={returnFocus} maxWidth="max-w-[400px]">
      <div className="p-6 sm:p-8 text-center">
        <div className="relative mx-auto grid size-24 place-items-center">
          <span aria-hidden className="check-halo absolute inset-0 rounded-full bg-success/15" />
          <svg aria-hidden viewBox="0 0 96 96" className="relative size-24 text-success" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <circle className="check-ring" cx="48" cy="48" r="44" transform="rotate(-90 48 48)" />
            <path className="check-mark" d="M30 50 l14 14 l24 -28" />
          </svg>
        </div>
        <h2 id="success-title" className="mt-6 text-3xl">{title}</h2>
        <p id="success-text" className="mt-2 text-base text-muted">
          {text}
        </p>
        <button type="button" onClick={onClose} data-autofocus className={`${btnPrimary} mt-8 w-full`}>
          Cerrar
        </button>
      </div>
    </Modal>
  )
}
