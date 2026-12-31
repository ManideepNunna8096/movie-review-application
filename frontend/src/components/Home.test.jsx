import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Home from './Home'
import { apiFetch } from '../lib/api'

vi.mock('../lib/api', () => ({
  apiFetch: vi.fn(),
  readApiError: vi.fn(async () => 'Request failed'),
}))

const movies = [
  { imdbId: 'tt-one', title: 'The Quiet Sea', releaseDate: '2024-01-01', genres: ['Drama'], ratingCount: 2, averageRating: 4.5 },
]

function pageResponse(content = movies, totalPages = 1) {
  return { ok: true, json: async () => ({ content, totalPages }) }
}

describe('Home', () => {
  beforeEach(() => {
    apiFetch.mockImplementation(async (path) => path === '/api/v1/movies/genres'
      ? { ok: true, json: async () => ['Drama'] }
      : pageResponse())
  })

  it('renders movies returned by the paginated API', async () => {
    render(<MemoryRouter><Home /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'The Quiet Sea' })).toBeInTheDocument()
    expect(screen.getByText(/4.5 \/ 5/)).toBeInTheDocument()
  })

  it('sends the search and genre filters to the API', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Home /></MemoryRouter>)
    await screen.findByRole('heading', { name: 'The Quiet Sea' })
    await user.type(screen.getByRole('searchbox'), 'quiet')
    await user.selectOptions(screen.getByLabelText('Filter by Genre:'), 'Drama')
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith(expect.stringContaining('search=quiet'), expect.anything())
      expect(apiFetch).toHaveBeenCalledWith(expect.stringContaining('genre=Drama'), expect.anything())
    })
  })

  it('requests the next page when the visitor selects Next', async () => {
    const user = userEvent.setup()
    apiFetch.mockImplementation(async (path) => path === '/api/v1/movies/genres'
      ? { ok: true, json: async () => [] }
      : pageResponse(movies, 2))
    render(<MemoryRouter><Home /></MemoryRouter>)
    await screen.findByRole('heading', { name: 'The Quiet Sea' })
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(apiFetch).toHaveBeenCalledWith(expect.stringContaining('page=1'), expect.anything()))
  })
})
