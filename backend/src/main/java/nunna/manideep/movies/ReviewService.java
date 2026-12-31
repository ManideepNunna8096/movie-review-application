package nunna.manideep.movies;

import org.bson.Document;
import org.bson.types.ObjectId;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.group;
import static org.springframework.data.mongodb.core.aggregation.Aggregation.match;

@Service
public class ReviewService {
    private final ReviewRepository reviews;
    private final MovieRepository movies;
    private final MongoTemplate mongo;
    private final UserRepository users;
    private final ReviewReportRepository reports;

    public ReviewService(ReviewRepository reviews, MovieRepository movies, MongoTemplate mongo,
                         UserRepository users, ReviewReportRepository reports) {
        this.reviews = reviews;
        this.movies = movies;
        this.mongo = mongo;
        this.users = users;
        this.reports = reports;
    }

    @Transactional
    @CacheEvict(cacheNames = {"movie-pages", "movie-detail", "movie-genres"}, allEntries = true)
    public Review create(String imdbId, String body, int rating, String email) {
        Movie movie = movies.findMovieByImdbId(imdbId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found"));
        UserAccount author = users.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found"));
        Review review = reviews.insert(new Review(body.trim(), imdbId, rating, email, author.getDisplayName()));
        var result = mongo.updateFirst(Query.query(Criteria.where("_id").is(movie.getId())),
            new Update().push("reviewIds").value(review.getId()), Movie.class);
        if (result.getMatchedCount() != 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Movie changed while saving review");
        }
        updateRatingSummary(imdbId);
        return review;
    }

    @Transactional
    @CacheEvict(cacheNames = {"movie-pages", "movie-detail", "movie-genres"}, allEntries = true)
    public Review update(String reviewId, String body, int rating, String email) {
        Review review = ownedReview(reviewId, email);
        review.setBody(body.trim());
        review.setRating(rating);
        reviews.save(review);
        updateRatingSummary(review.getImdbId());
        return review;
    }

    @Transactional
    @CacheEvict(cacheNames = {"movie-pages", "movie-detail", "movie-genres"}, allEntries = true)
    public void delete(String reviewId, String email) {
        Review review = ownedReview(reviewId, email);
        reviews.delete(review);
        mongo.updateFirst(Query.query(Criteria.where("imdbId").is(review.getImdbId())),
            new Update().pull("reviewIds", review.getId()), Movie.class);
        updateRatingSummary(review.getImdbId());
    }

    public Page<Review> listForMovie(String imdbId, Pageable pageable) {
        if (!movies.existsByImdbId(imdbId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found");
        }
        Query query = Query.query(new Criteria().andOperator(Criteria.where("imdbId").is(imdbId), Criteria.where("hidden").ne(true)));
        long total = mongo.count(Query.query(new Criteria().andOperator(Criteria.where("imdbId").is(imdbId), Criteria.where("hidden").ne(true))), Review.class);
        return new org.springframework.data.domain.PageImpl<>(mongo.find(query.with(pageable), Review.class), pageable, total);
    }

    @Transactional
    public ReviewReport report(String reviewId, String reason, String email) {
        ObjectId id = parseId(reviewId);
        if (!reviews.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found");
        return reports.insert(new ReviewReport(id, email, reason.trim()));
    }

    @Transactional
    @CacheEvict(cacheNames = {"movie-pages", "movie-detail", "movie-genres"}, allEntries = true)
    public ReviewReport moderate(String reportId, String action) {
        ReviewReport report = reports.findById(parseId(reportId))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found"));
        if ("HIDE".equals(action)) {
            Review review = reviews.findById(report.getReviewId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found"));
            review.setHidden(true);
            reviews.save(review);
            updateRatingSummary(review.getImdbId());
            report.setStatus("HIDDEN");
        } else {
            report.setStatus("DISMISSED");
        }
        return reports.save(report);
    }

    private Review ownedReview(String reviewId, String email) {
        ObjectId id = parseId(reviewId);
        return reviews.findByIdAndAuthorEmail(id, email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found"));
    }

    private ObjectId parseId(String id) {
        try { return new ObjectId(id); }
        catch (IllegalArgumentException invalidId) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid ID");
        }
    }

    private void updateRatingSummary(String imdbId) {
        var aggregation = Aggregation.newAggregation(
            match(new Criteria().andOperator(Criteria.where("imdbId").is(imdbId),
                Criteria.where("rating").gt(0), Criteria.where("hidden").ne(true))),
            group("imdbId").avg("rating").as("averageRating").count().as("ratingCount"));
        Document summary = mongo.aggregate(aggregation, Review.class, Document.class).getUniqueMappedResult();
        double average = summary == null ? 0 : ((Number) summary.get("averageRating")).doubleValue();
        long count = summary == null ? 0 : ((Number) summary.get("ratingCount")).longValue();
        average = Math.round(average * 100.0) / 100.0;
        mongo.updateFirst(Query.query(Criteria.where("imdbId").is(imdbId)),
            new Update().set("averageRating", average).set("ratingCount", count), Movie.class);
    }
}
