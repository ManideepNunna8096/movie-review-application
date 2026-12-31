package nunna.manideep.movies;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;

@SpringBootTest(properties = "spring.data.mongodb.auto-index-creation=false")
class MoviesApplicationTests {
    @Autowired private ObjectMapper objectMapper;

    @Test
    void contextLoads() {
    }

    @Test
    void movieJsonDoesNotExposeReviewReferenceList() throws Exception {
        Movie movie = new Movie();
        movie.setImdbId("tt1234567");
        movie.setTitle("Example");
        movie.setReviewIds(List.of(new Review("Text", "tt1234567", 4, "hidden@example.com", "Viewer")));
        String json = objectMapper.writeValueAsString(movie);
        assertFalse(json.contains("reviewIds"));
    }
}
