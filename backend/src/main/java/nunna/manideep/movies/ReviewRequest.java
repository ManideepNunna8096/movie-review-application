package nunna.manideep.movies;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReviewRequest(
    @NotBlank @Size(max = 500) String body,
    @Min(1) @Max(5) int rating
) {}
