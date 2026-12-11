import type { Meta, StoryObj } from '@storybook/react-vite'
import { CheckboxField } from './CheckboxField'

const meta = {
  title: 'UI/CheckboxField',
  component: CheckboxField,
  args: { label: 'Compte actif' },
} satisfies Meta<typeof CheckboxField>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const WithHint: Story = { args: { hint: 'Un compte désactivé ne peut plus se connecter', defaultChecked: true } }
export const Disabled: Story = { args: { disabled: true } }
