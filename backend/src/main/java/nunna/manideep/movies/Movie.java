package nunna.manideep.movies;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.util.List;

@Document(collection = "movies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Movie {
    @Id private ObjectId id;
    @Indexed(unique = true) private String imdbId;
    private String title;
    @Indexed private String releaseDate;
    private String trailerLink;
    private String poster;
    @Indexed private List<String> genres;
    private List<String> backdrops;
    @JsonIgnore @DocumentReference private List<Review> reviewIds;
    @Indexed private double averageRating;
    private long ratingCount;
}
