package nunna.manideep.movies;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class MovieService {
    private final MovieRepository movies;
    private final MongoTemplate mongo;
    public MovieService(MovieRepository movies, MongoTemplate mongo) { this.movies = movies; this.mongo = mongo; }

    @Cacheable(cacheNames = "movie-pages", key = "#page + ':' + #size + ':' + #search + ':' + #genre + ':' + #sort + ':' + #direction")
    public Page<Movie> searchMovies(int page, int size, String search, String genre, String sort, String direction) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        String field = switch (sort == null ? "title" : sort) {
            case "releaseDate" -> "releaseDate";
            case "averageRating" -> "averageRating";
            default -> "title";
        };
        Sort.Direction order = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        List<Criteria> filters = new ArrayList<>();
        if (search != null && !search.isBlank()) filters.add(Criteria.where("title").regex(Pattern.quote(search.trim()), "i"));
        if (genre != null && !genre.isBlank() && !"All".equalsIgnoreCase(genre)) filters.add(Criteria.where("genres").is(genre.trim()));
        Criteria criteria = filters.isEmpty() ? new Criteria() : new Criteria().andOperator(filters.toArray(Criteria[]::new));
        Query base = Query.query(criteria);
        long total = mongo.count(base, Movie.class);
        PageRequest pageable = PageRequest.of(safePage, safeSize, Sort.by(order, field));
        Query window = Query.query(criteria).with(pageable);
        return new PageImpl<>(mongo.find(window, Movie.class), pageable, total);
    }

    @Cacheable(cacheNames = "movie-detail", key = "#imdbId")
    public Movie singleMovie(String imdbId) {
        return movies.findMovieByImdbId(imdbId)
            .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, "Movie not found"));
    }

    @Cacheable(cacheNames = "movie-genres")
    public List<String> genres() {
        return mongo.query(Movie.class).distinct("genres").as(String.class).all().stream().sorted().toList();
    }
}
