import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ConfirmDialog } from './ConfirmDialog'

const meta = {
  title: 'UI/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: 'Supprimer l’utilisateur ?',
    confirmLabel: 'Supprimer',
    tone: 'danger',
    onConfirm: fn(),
    onCancel: fn(),
    children: 'Alice Martin ne pourra plus se connecter. Cette action est définitive.',
  },
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Danger: Story = {}
export const Default: Story = { args: { title: 'Publier le trajet ?', confirmLabel: 'Publier', tone: 'default', children: 'Il sera visible de tous vos collègues.' } }
export const Busy: Story = { args: { busy: true } }
export const Closed: Story = { args: { open: false } }
