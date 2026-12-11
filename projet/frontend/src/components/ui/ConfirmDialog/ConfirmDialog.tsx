import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '../Button/Button'
import styles from './ConfirmDialog.module.scss'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  /** Libellé du bouton de confirmation : un verbe d'action (« Supprimer »), pas « OK ». */
  confirmLabel: string
  /** `danger` pour une action destructrice. */
  tone?: 'default' | 'danger'
  /** Désactive les boutons pendant l'exécution de l'action. */
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
  children: ReactNode
}

/**
 * Fenêtre de confirmation modale, basée sur l'élément natif `<dialog>` :
 * focus piégé, fermeture à Échap, arrière-plan inerte, annoncée aux lecteurs d'écran.
 */
export function ConfirmDialog({ open, title, confirmLabel, tone = 'default', busy = false, onConfirm, onCancel, children }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onCancel()
      }}
    >
      <h2 id="confirm-dialog-title" className={styles.title}>
        {title}
      </h2>
      <div className={styles.body}>{children}</div>
      <div className={styles.actions}>
        <Button variant="ghost" disabled={busy} onClick={onCancel}>
          Annuler
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
