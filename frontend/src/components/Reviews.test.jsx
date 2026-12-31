import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Reviews from './Reviews'
import { apiFetch } from '../lib/api'

vi.mock('../lib/api', () => ({
  apiFetch: vi.fn(),
  readApiError: vi.fn(async () => 'Request failed'),
}))
vi.mock('../context/useAuth', () => ({
  useAuth: () => ({ user: { email: 'viewer@example.com', displayName: 'Viewer' }, credentials: { email: 'viewer@example.com', password: 'long-secure-password' } }),
}))

describe('Reviews', () => {
  beforeEach(() => {
    apiFetch.mockImplementation(async (path, options) => {
      if (options?.method === 'POST') return { ok: true, json: async () => ({ id: 'review-1', body: 'A thoughtful film', rating: 4, authorDisplayName: 'Viewer', ownedByCurrentUser: true }) }
      return { ok: true, json: async () => ({ content: [], totalPages: 0 }) }
    })
  })

  it('sends a validated review and rating, then updates the screen', async () => {
    const user = userEvent.setup()
    const onChanged = vi.fn()
    render(<Reviews imdbId="tt-one" onChanged={onChanged} />)
    await screen.findByText('No reviews yet.')
    await user.type(screen.getByLabelText('Your review'), 'A thoughtful film')
    await user.selectOptions(screen.getByLabelText('Your rating'), '4')
    await user.click(screen.getByRole('button', { name: 'Submit review' }))
    expect(await screen.findByText('A thoughtful film')).toBeInTheDocument()
    await waitFor(() => expect(onChanged).toHaveBeenCalledOnce())
    const post = apiFetch.mock.calls.find(([, options]) => options?.method === 'POST')
    expect(JSON.parse(post[1].body)).toEqual({ imdbId: 'tt-one', body: 'A thoughtful film', rating: 4 })
  })
})
