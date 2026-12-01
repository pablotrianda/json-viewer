import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useWorkspace } from '../../stores/workspace.store'
import { resetWorkspace } from '../../test/workspace'
import { WelcomeDialog } from './WelcomeDialog'

beforeEach(() => {
  resetWorkspace()
})

describe('WelcomeDialog', () => {
  it('shows the pitch and the basic instructions', () => {
    render(<WelcomeDialog />)

    expect(screen.getByText(/sin salir del navegador/i)).toBeInTheDocument()
    expect(screen.getByText(/Pegá o escribí tu JSON/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ptrianda\.com/i })).toHaveAttribute('href', 'https://ptrianda.com')
  })

  it('starts without persisting the dismissal', async () => {
    const user = userEvent.setup()
    render(<WelcomeDialog />)

    await user.click(screen.getByRole('button', { name: 'Empezar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useWorkspace.getState().welcomeDismissed).toBe(false)
  })

  it('persists the dismissal when choosing not to see it again', async () => {
    const user = userEvent.setup()
    render(<WelcomeDialog />)

    await user.click(screen.getByRole('button', { name: 'No volver a mostrar' }))

    expect(useWorkspace.getState().welcomeDismissed).toBe(true)
  })
})
