package nunna.manideep.movies;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserAccount {
    @Id private ObjectId id;
    @Indexed(unique = true) private String email;
    private String passwordHash;
    private String displayName;
    private String role = "USER";
}
