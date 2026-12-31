import { useEffect, useState } from 'react'
import MovieCard from './MovieCard'
import { apiFetch, readApiError } from '../lib/api'

function Home() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [sortOption, setSortOption] = useState('title:asc')
  const [genres, setGenres] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      const params = new URLSearchParams({ page: String(page), size: '12' })
      if (searchTerm.trim()) params.set('search', searchTerm.trim())
      if (selectedGenre !== 'All') params.set('genre', selectedGenre)
      const [sort, direction] = sortOption.split(':')
      params.set('sort', sort)
      params.set('direction', direction)
      try {
        const response = await apiFetch(`/api/v1/movies?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error(await readApiError(response, 'Could not load movies.'))
        const data = await response.json()
        if (!Array.isArray(data.content)) throw new Error('Invalid movie page received.')
        setMovies(data.content)
        setTotalPages(data.totalPages || 0)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 250)
    return () => { clearTimeout(timer); controller.abort() }
  }, [searchTerm, selectedGenre, sortOption, page])

  useEffect(() => {
    const controller = new AbortController()
    apiFetch('/api/v1/movies/genres', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => { if (Array.isArray(data)) setGenres(data) })
      .catch((requestError) => { if (requestError.name !== 'AbortError') setGenres([]) })
    return () => controller.abort()
  }, [])

  return (
    <main>
      <h1>Movie Review Application</h1>
      <p>Discover movies, compare ratings, and share your reviews.</p>

      <div className="movie-search">
        <label className="visually-hidden" htmlFor="movie-search">Search movies by title</label>
        <input id="movie-search" type="search" placeholder="Search movies by title..."
          value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setPage(0) }} />
      </div>

      <div className="movie-controls">
        <div className="movie-filter">
          <label htmlFor="genre">Filter by Genre:</label>
          <select id="genre" value={selectedGenre}
            onChange={(event) => { setSelectedGenre(event.target.value); setPage(0) }}>
            <option value="All">All Genres</option>
            {genres.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
          </select>
        </div>
        <div className="movie-sort">
          <label htmlFor="sort">Sort by:</label>
          <select id="sort" value={sortOption}
            onChange={(event) => { setSortOption(event.target.value); setPage(0) }}>
            <option value="title:asc">Title: A to Z</option>
            <option value="title:desc">Title: Z to A</option>
            <option value="releaseDate:desc">Release Date: Newest First</option>
            <option value="releaseDate:asc">Release Date: Oldest First</option>
            <option value="averageRating:desc">Top rated</option>
          </select>
        </div>
      </div>

      {loading && <p role="status">Loading movies...</p>}
      {error && <p role="alert">{error}</p>}
      <div className="movie-grid">
        {movies.length > 0 ? movies.map((movie, index) => (
          <MovieCard key={movie.imdbId || movie.id || `movie-${index}`} movie={movie} />
        )) : (!loading && !error && <p>No movies found.</p>)}
      </div>
      {totalPages > 1 && (
        <div className="pagination" aria-label="Movie pages">
          <button type="button" disabled={page === 0 || loading} onClick={() => setPage((current) => current - 1)}>Previous</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button type="button" disabled={page + 1 >= totalPages || loading} onClick={() => setPage((current) => current + 1)}>Next</button>
        </div>
      )}
    </main>
  )
}

export default Home
