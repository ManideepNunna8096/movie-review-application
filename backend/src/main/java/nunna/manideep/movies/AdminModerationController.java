package nunna.manideep.movies;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/reports")
public class AdminModerationController {
    private final ReviewReportRepository reports;
    private final ReviewService reviews;
    public AdminModerationController(ReviewReportRepository reports, ReviewService reviews) {
        this.reports = reports; this.reviews = reviews;
    }
    @GetMapping
    public ResponseEntity<?> openReports() { return ResponseEntity.ok(reports.findByStatusOrderByCreatedAtAsc("OPEN")); }
    @PutMapping("/{reportId}")
    public ResponseEntity<ReviewReport> moderate(@PathVariable String reportId, @Valid @RequestBody ModerationRequest request) {
        return ResponseEntity.ok(reviews.moderate(reportId, request.action()));
    }
}
