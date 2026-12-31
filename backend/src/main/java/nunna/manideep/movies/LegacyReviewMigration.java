package nunna.manideep.movies;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.movies.migrate-legacy-reviews", havingValue = "true")
public class LegacyReviewMigration implements ApplicationRunner {
    private final MovieRepository movies;
    private final ReviewRepository reviews;
    public LegacyReviewMigration(MovieRepository movies, ReviewRepository reviews) {
        this.movies = movies; this.reviews = reviews;
    }
    @Override
    public void run(ApplicationArguments args) {
        for (Movie movie : movies.findAll()) {
            if (movie.getReviewIds() == null) continue;
            for (Review review : movie.getReviewIds()) {
                if (review.getImdbId() == null) {
                    review.setImdbId(movie.getImdbId());
                    review.setRating(0);
                    review.setAuthorDisplayName("Previous reviewer");
                    review.setCreatedAt(java.time.Instant.now());
                    reviews.save(review);
                }
            }
        }
    }
}
