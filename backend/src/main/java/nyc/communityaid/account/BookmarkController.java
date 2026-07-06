package nyc.communityaid.account;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import nyc.communityaid.resource.Resource;
import nyc.communityaid.resource.ResourceRepository;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Per-user saved resources ("bookmarks"). Every endpoint requires a valid user
 * login; a user can only ever see or change their own bookmarks.
 */
@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final UserRepository users;
    private final ResourceRepository resources;
    private final AccountAuth auth;

    public BookmarkController(UserRepository users, ResourceRepository resources, AccountAuth auth) {
        this.users = users;
        this.resources = resources;
        this.auth = auth;
    }

    /** IDs of the current user's bookmarked resources. */
    @GetMapping
    public Set<Long> list(HttpServletRequest request) {
        return auth.require(request).getBookmarks();
    }

    /** Full resource objects for the current user's bookmarks (for the Saved page). */
    @GetMapping("/resources")
    public List<Resource> saved(HttpServletRequest request) {
        User user = auth.require(request);
        return resources.findAllById(new ArrayList<>(user.getBookmarks()));
    }

    /** Add a bookmark. Idempotent; returns the updated ID set. */
    @PutMapping("/{resourceId}")
    @Transactional
    public Set<Long> add(HttpServletRequest request, @PathVariable Long resourceId) {
        User user = auth.require(request);
        if (resources.existsById(resourceId)) {
            user.getBookmarks().add(resourceId);
            users.save(user);
        }
        return user.getBookmarks();
    }

    /** Remove a bookmark. Idempotent; returns the updated ID set. */
    @DeleteMapping("/{resourceId}")
    @Transactional
    public Set<Long> remove(HttpServletRequest request, @PathVariable Long resourceId) {
        User user = auth.require(request);
        user.getBookmarks().remove(resourceId);
        users.save(user);
        return user.getBookmarks();
    }
}
