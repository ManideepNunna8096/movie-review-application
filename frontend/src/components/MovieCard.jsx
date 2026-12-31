import { Link } from 'react-router-dom'
import { safeHttpsUrl } from '../lib/safeUrl'

function MovieCard({ movie }) {
  const title = movie.title || 'Untitled movie'
  const genres = Array.isArray(movie.genres) ? movie.genres : []
  const posterUrl = safeHttpsUrl(movie.poster)
  const poster = posterUrl ? (
    <img
      src={posterUrl}
      alt={title}
      loading="lazy"
      decoding="async"
    />
  ) : (
    <div className="movie-card-poster-placeholder">
      Poster unavailable
    </div>
  )

  return (
    <div className="movie-card">
      {movie.imdbId ? (
        <Link to={`/movies/${movie.imdbId}`}>
          {poster}
        </Link>
      ) : (
        poster
      )}

      <h2>{title}</h2>

      <p>
        Release Date: {movie.releaseDate || 'Unavailable'}
      </p>

      <p>
        Genres: {genres.length > 0 ? genres.join(', ') : 'Unavailable'}
      </p>

      <p className="movie-rating">
        {movie.ratingCount > 0
          ? `★ ${Number(movie.averageRating).toFixed(1)} / 5 (${movie.ratingCount} reviews)`
          : 'No ratings yet'}
      </p>
    </div>
  )
}

export default MovieCard
