package nyc.communityaid.admin;

import jakarta.servlet.http.HttpServletRequest;
import nyc.communityaid.resource.Resource;
import nyc.communityaid.resource.ResourceRepository;
import nyc.communityaid.resource.Status;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

/**
 * Admin-only endpoints (HTTP Basic auth). Lets the moderator review the
 * pending queue and approve or reject submissions.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ResourceRepository repo;
    private final AdminAuth auth;

    public AdminController(ResourceRepository repo, AdminAuth auth) {
        this.repo = repo;
        this.auth = auth;
    }

    /** Lightweight credential check the frontend uses to validate the login form. */
    @GetMapping("/login")
    public void login(HttpServletRequest request) {
        auth.require(request);
    }

    /** The moderation queue: resources awaiting review, newest first. */
    @GetMapping("/resources/pending")
    public List<Resource> pending(HttpServletRequest request) {
        auth.require(request);
        return repo.findByStatusOrderBySubmittedAtDesc(Status.PENDING);
    }

    @PostMapping("/resources/{id}/approve")
    public Resource approve(@PathVariable Long id, HttpServletRequest request) {
        auth.require(request);
        Resource r = load(id);
        r.setStatus(Status.APPROVED);
        r.setApprovedAt(Instant.now());
        return repo.save(r);
    }

    @PostMapping("/resources/{id}/reject")
    public Resource reject(@PathVariable Long id, HttpServletRequest request) {
        auth.require(request);
        Resource r = load(id);
        r.setStatus(Status.REJECTED);
        r.setApprovedAt(null);
        return repo.save(r);
    }

    private Resource load(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
    }
}
