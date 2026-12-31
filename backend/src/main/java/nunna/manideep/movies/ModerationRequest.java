package nunna.manideep.movies;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
public record ModerationRequest(@NotBlank @Pattern(regexp = "HIDE|DISMISS") String action) {}
