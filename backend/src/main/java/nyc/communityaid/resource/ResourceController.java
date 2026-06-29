package nyc.communityaid.resource;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Public, unauthenticated endpoints: browsing approved resources, viewing a
 * detail page, and submitting a new resource for moderation.
 */
@RestController
@RequestMapping("/api")
public class ResourceController {

    private final ResourceRepository repo;

    public ResourceController(ResourceRepository repo) {
        this.repo = repo;
    }

    /** Browse approved resources, with optional category / borough / zip filters. */
    @GetMapping("/resources")
    public List<Resource> list(@RequestParam(required = false) String category,
                               @RequestParam(required = false) String borough,
                               @RequestParam(required = false) String zip) {
        return repo.search(Status.APPROVED, blankToNull(category), blankToNull(borough), blankToNull(zip));
    }

    /** Detail page for a single approved resource. */
    @GetMapping("/resources/{id}")
    public Resource get(@PathVariable Long id) {
        Resource r = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
        if (r.getStatus() != Status.APPROVED) {
            // Pending/rejected resources are not visible to the public.
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found");
        }
        return r;
    }

    /** Categories present among approved resources, for the filter dropdown. */
    @GetMapping("/categories")
    public List<String> categories() {
        return repo.findDistinctApprovedCategories();
    }

    /** Submit a new resource. It is stored as PENDING and awaits admin approval. */
    @PostMapping("/resources")
    public ResponseEntity<Resource> submit(@Valid @RequestBody ResourceRequest request) {
        Resource saved = repo.save(request.toNewResource());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    private static String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
