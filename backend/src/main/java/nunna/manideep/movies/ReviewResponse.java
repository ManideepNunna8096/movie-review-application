package nunna.manideep.movies;

import java.time.Instant;

public record ReviewResponse(String id, String body, String imdbId, int rating,
    String authorDisplayName, Instant createdAt, boolean ownedByCurrentUser) {
    static ReviewResponse from(Review review, String email) {
        return new ReviewResponse(review.getId().toHexString(), review.getBody(), review.getImdbId(),
            review.getRating(), review.getAuthorDisplayName(), review.getCreatedAt(),
            review.getAuthorEmail() != null && review.getAuthorEmail().equalsIgnoreCase(email));
    }
}
