package nunna.manideep.movies;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/movies")
public class MovieController {
    private final MovieService movieService;
    public MovieController(MovieService movieService) { this.movieService = movieService; }

    @GetMapping
    public ResponseEntity<PageResponse<Movie>> getMovies(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String genre,
        @RequestParam(defaultValue = "title") String sort,
        @RequestParam(defaultValue = "asc") String direction) {
        Page<Movie> result = movieService.searchMovies(page, size, search, genre, sort, direction);
        return ResponseEntity.ok(PageResponse.from(result));
    }

    @GetMapping("/genres")
    public ResponseEntity<java.util.List<String>> genres() { return ResponseEntity.ok(movieService.genres()); }

    @GetMapping("/{imdbId}")
    public ResponseEntity<Movie> getSingleMovie(@PathVariable String imdbId) {
        return ResponseEntity.ok(movieService.singleMovie(imdbId));
    }
}
