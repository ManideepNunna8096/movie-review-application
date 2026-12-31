package nunna.manideep.movies;

import tools.jackson.databind.ObjectMapper;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.Arrays;

@Component
@ConditionalOnProperty(name = "app.movies.import-sample-data", havingValue = "true")
public class SampleMovieImporter implements ApplicationRunner {
    private final MovieRepository movies;
    private final ObjectMapper mapper;
    public SampleMovieImporter(MovieRepository movies, ObjectMapper mapper) {
        this.movies = movies; this.mapper = mapper;
    }
    @Override
    public void run(ApplicationArguments args) throws Exception {
        try (InputStream stream = new ClassPathResource("movies.json").getInputStream()) {
            for (Movie movie : Arrays.asList(mapper.readValue(stream, Movie[].class))) {
                if (movie.getImdbId() != null && !movies.existsByImdbId(movie.getImdbId())) movies.save(movie);
            }
        }
    }
}

