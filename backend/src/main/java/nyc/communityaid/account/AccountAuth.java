package nyc.communityaid.account;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * HTTP Basic auth gate for public user accounts. Mirrors {@code AdminAuth}, but
 * verifies credentials against the {@code app_user} table using BCrypt instead
 * of a single hardcoded account. On success, returns the authenticated User.
 */
@Component
public class AccountAuth {

    private final UserRepository users;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AccountAuth(UserRepository users) {
        this.users = users;
    }

    /** BCrypt-hash a raw password for storage. */
    public String hash(String rawPassword) {
        return encoder.encode(rawPassword);
    }

    /**
     * Resolve the signed-in user from the request's Basic-auth header, or throw
     * 401 if the header is missing/malformed or the credentials don't match.
     */
    public User require(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Basic ")) {
            throw unauthorized();
        }
        String decoded;
        try {
            byte[] bytes = Base64.getDecoder().decode(header.substring("Basic ".length()).trim());
            decoded = new String(bytes, StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            throw unauthorized();
        }
        int sep = decoded.indexOf(':');
        if (sep < 0) {
            throw unauthorized();
        }
        String username = decoded.substring(0, sep);
        String password = decoded.substring(sep + 1);

        User user = users.findByUsername(username).orElseThrow(AccountAuth::unauthorized);
        if (!encoder.matches(password, user.getPasswordHash())) {
            throw unauthorized();
        }
        return user;
    }

    private static ResponseStatusException unauthorized() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
    }
}
