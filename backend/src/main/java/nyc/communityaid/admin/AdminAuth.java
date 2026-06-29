package nyc.communityaid.admin;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * Tiny HTTP Basic auth gate for the single hardcoded admin account.
 * Kept deliberately small (no Spring Security) so it is easy to explain:
 * the admin endpoints call {@link #require} which reads the standard
 * "Authorization: Basic ..." header and compares it to the configured
 * username/password from application.properties.
 */
@Component
public class AdminAuth {

    private final String username;
    private final String password;

    public AdminAuth(@Value("${app.admin.username}") String username,
                     @Value("${app.admin.password}") String password) {
        this.username = username;
        this.password = password;
    }

    /** Throws 401 unless the request carries valid admin Basic-auth credentials. */
    public void require(HttpServletRequest request) {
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
        String user = decoded.substring(0, sep);
        String pass = decoded.substring(sep + 1);
        if (!username.equals(user) || !password.equals(pass)) {
            throw unauthorized();
        }
    }

    private static ResponseStatusException unauthorized() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin credentials required");
    }
}
