import type { InputHTMLAttributes } from 'react'
import styles from './CheckboxField.module.scss'

export type CheckboxFieldProps = { label: string; hint?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'style' | 'type'>

/** Case à cocher avec son libellé cliquable. */
export function CheckboxField({ label, hint, ...input }: CheckboxFieldProps) {
  return (
    <label className={styles.field}>
      <input {...input} type="checkbox" className={styles.control} />
      <span>
        {label}
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
    </label>
  )
}
