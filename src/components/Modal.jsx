import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export function Modal({ title, variant, close, children }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    el.querySelector('[data-initial]')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className={variant}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="modal-body">
        <div className="modal-bar">
          <strong>{title}</strong>
          <button type="button" onClick={close} aria-label="Close" className="icon-btn">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
