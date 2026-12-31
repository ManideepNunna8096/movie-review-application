import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import Reviews from './Reviews'
import { apiFetch, readApiError } from '../lib/api'
import { safeHttpsUrl } from '../lib/safeUrl'

function MovieDetails() {
  const { imdbId } = useParams()
  const [movie, setMovie] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [error, setError] = useState('')
  const [refreshSequence, setRefreshSequence] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch(`/api/v1/movies/${encodeURIComponent(imdbId)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response, 'Failed to fetch movie.'))
        return response.json()
      })
      .then((data) => {
        if (!data || typeof data !== 'object') throw new Error('Movie not found.')
        setMovie(data)
        setError('')
        setLoadedId(imdbId)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message)
          setLoadedId(imdbId)
        }
      })
    return () => controller.abort()
  }, [imdbId, refreshSequence])

  const loading = loadedId !== imdbId
  const currentMovie = loadedId === imdbId ? movie : null
  const title = currentMovie?.title || 'Untitled movie'
  const genres = Array.isArray(currentMovie?.genres) ? currentMovie.genres : []
  const backdrops = Array.isArray(currentMovie?.backdrops)
    ? currentMovie.backdrops.map(safeHttpsUrl).filter(Boolean)
    : []
  const posterUrl = safeHttpsUrl(currentMovie?.poster)
  const trailerUrl = safeHttpsUrl(currentMovie?.trailerLink)

  return (
    <main>
      {loading && <p role="status">Loading movie...</p>}
      {!loading && error && <p role="alert">{error}</p>}
      {currentMovie && (
        <>
          {backdrops.length > 0 && <div className="movie-backdrop"><img src={backdrops[0]} alt={title} /></div>}
          <div className="movie-details">
            <div className="movie-details-poster">
              {posterUrl ? <img src={posterUrl} alt={title} loading="lazy" decoding="async" /> :
                <div className="movie-details-poster-placeholder">Poster unavailable</div>}
            </div>
            <div className="movie-details-info">
              <h1>{title}</h1>
              <p><strong>Release Date:</strong> {currentMovie.releaseDate || 'Unavailable'}</p>
              <p><strong>Genres:</strong> {genres.length ? genres.join(', ') : 'Unavailable'}</p>
              <p className="movie-rating"><strong>Rating:</strong> {currentMovie.ratingCount > 0
                ? `★ ${Number(currentMovie.averageRating).toFixed(1)} / 5 from ${currentMovie.ratingCount} reviews`
                : 'No ratings yet'}</p>
              {trailerUrl ? (
                <a className="trailer-button" href={trailerUrl} target="_blank" rel="noopener noreferrer">▶ Watch Trailer</a>
              ) : <p>Trailer unavailable.</p>}
            </div>
          </div>
          {backdrops.length > 0 && (
            <div className="backdrop-gallery">
              <h2>Scenes</h2>
              <div className="backdrop-grid">
                {backdrops.map((backdrop, index) => <img key={backdrop} src={backdrop} alt={`${title} scene ${index + 1}`} loading="lazy" decoding="async" />)}
              </div>
            </div>
          )}
          <Reviews key={imdbId} imdbId={imdbId} onChanged={() => setRefreshSequence((current) => current + 1)} />
        </>
      )}
    </main>
  )
}

export default MovieDetails
