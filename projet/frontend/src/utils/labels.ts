import type { Role } from '../api/types'

export const roleLabel = (role: Role): string => (role === 'ADMIN' ? 'Administrateur' : 'Utilisateur')

export const roleOptions: { value: Role; label: string }[] = [
  { value: 'USER', label: roleLabel('USER') },
  { value: 'ADMIN', label: roleLabel('ADMIN') },
]
