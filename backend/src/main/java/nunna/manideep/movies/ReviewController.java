package nunna.manideep.movies;

import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewController {
    private final ReviewService reviews;
    public ReviewController(ReviewService reviews) { this.reviews = reviews; }

    @GetMapping("/movie/{imdbId}")
    public ResponseEntity<PageResponse<ReviewResponse>> listForMovie(@PathVariable String imdbId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size, Authentication authentication) {
        var result = reviews.listForMovie(imdbId, PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 50))));
        String email = authentication == null ? "" : authentication.getName();
        return ResponseEntity.ok(new PageResponse<>(result.getContent().stream()
            .map(review -> ReviewResponse.from(review, email)).toList(), result.getNumber(), result.getSize(),
            result.getTotalElements(), result.getTotalPages()));
    }

    @PostMapping
    public ResponseEntity<ReviewResponse> create(@Valid @RequestBody CreateReviewRequest request, Authentication authentication) {
        Review saved = reviews.create(request.imdbId(), request.body(), request.rating(), authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ReviewResponse.from(saved, authentication.getName()));
    }

    @PostMapping("/{reviewId}/reports")
    public ResponseEntity<Void> report(@PathVariable String reviewId, @Valid @RequestBody ReportRequest request, Authentication authentication) {
        reviews.report(reviewId, request.reason(), authentication.getName());
        return ResponseEntity.accepted().build();
    }

    @PutMapping("/{reviewId}")
    public ResponseEntity<ReviewResponse> update(@PathVariable String reviewId,
        @Valid @RequestBody ReviewRequest request, Authentication authentication) {
        Review updated = reviews.update(reviewId, request.body(), request.rating(), authentication.getName());
        return ResponseEntity.ok(ReviewResponse.from(updated, authentication.getName()));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> delete(@PathVariable String reviewId, Authentication authentication) {
        reviews.delete(reviewId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}

