package nunna.manideep.movies;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "reviews")
@CompoundIndexes({
    @CompoundIndex(name = "review_movie_created_idx", def = "{ 'imdbId': 1, 'createdAt': -1 }"),
    @CompoundIndex(name = "review_rating_idx", def = "{ 'imdbId': 1, 'hidden': 1, 'rating': 1 }")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Review {
    @Id private ObjectId id;
    private String body;
    private String imdbId;
    private int rating;
    private boolean hidden;
    private String authorEmail;
    private String authorDisplayName;
    private Instant createdAt;

    public Review(String body, String imdbId, int rating, String authorEmail, String authorDisplayName) {
        this.body = body;
        this.imdbId = imdbId;
        this.rating = rating;
        this.authorEmail = authorEmail;
        this.authorDisplayName = authorDisplayName;
        this.createdAt = Instant.now();
    }
}
