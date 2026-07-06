package nyc.communityaid.account;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Public sign-up and sign-in for member accounts. Uses HTTP Basic auth for
 * login (consistent with the admin flow); the browser keeps the credentials
 * and sends them on each request.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final AccountAuth auth;

    public AuthController(UserRepository users, AccountAuth auth) {
        this.users = users;
        this.auth = auth;
    }

    /** Create an account. Returns 409 if the username is taken, 400 if invalid. */
    @PostMapping("/signup")
    public ResponseEntity<Map<String, String>> signup(@RequestBody Credentials body) {
        String username = body.username == null ? "" : body.username.trim();
        String password = body.password == null ? "" : body.password;

        if (username.length() < 3 || username.length() > 60 || password.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Username must be 3-60 chars and password at least 6 chars");
        }
        if (users.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already taken");
        }

        users.save(new User(username, auth.hash(password)));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("username", username));
    }

    /** Verify credentials. 200 with the username on success, 401 otherwise. */
    @GetMapping("/login")
    public Map<String, String> login(HttpServletRequest request) {
        User user = auth.require(request);
        return Map.of("username", user.getUsername());
    }

    /** Simple request body for signup. */
    public static class Credentials {
        public String username;
        public String password;
    }
}
