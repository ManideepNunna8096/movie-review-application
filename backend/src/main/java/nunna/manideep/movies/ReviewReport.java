package nunna.manideep.movies;

import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "review_reports")
@Data
@NoArgsConstructor
public class ReviewReport {
    @Id
    @JsonSerialize(using = ToStringSerializer.class)
    private ObjectId id;

    @JsonSerialize(using = ToStringSerializer.class)
    private ObjectId reviewId;

    private String reporterEmail;
    private String reason;
    private String status = "OPEN";
    private Instant createdAt = Instant.now();

    public ReviewReport(ObjectId reviewId, String reporterEmail, String reason) {
        this.reviewId = reviewId;
        this.reporterEmail = reporterEmail;
        this.reason = reason;
    }
}