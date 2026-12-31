package nunna.manideep.movies;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;

class ReviewRequestValidationTests {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void acceptsReviewWithRatingInRange() {
        assertTrue(validator.validate(new ReviewRequest("Good film", 4)).isEmpty());
    }

    @Test
    void rejectsBlankReviewAndOutOfRangeRating() {
        assertFalse(validator.validate(new ReviewRequest("  ", 6)).isEmpty());
    }

    @Test
    void rejectsReviewLongerThanFiveHundredCharacters() {
        assertFalse(validator.validate(new ReviewRequest("x".repeat(501), 3)).isEmpty());
    }
}
