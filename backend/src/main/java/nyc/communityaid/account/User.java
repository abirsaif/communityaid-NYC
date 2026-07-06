package nyc.communityaid.account;

import jakarta.persistence.*;

import java.util.HashSet;
import java.util.Set;

/**
 * A registered member of the public who can save (bookmark) resources.
 * Passwords are stored only as a BCrypt hash — never in plain text.
 * Bookmarks are kept as a simple set of resource IDs in a side table.
 */
@Entity
@Table(name = "app_user")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String username;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_bookmark", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "resource_id")
    private Set<Long> bookmarks = new HashSet<>();

    public User() {
    }

    public User(String username, String passwordHash) {
        this.username = username;
        this.passwordHash = passwordHash;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public Set<Long> getBookmarks() {
        return bookmarks;
    }

    public void setBookmarks(Set<Long> bookmarks) {
        this.bookmarks = bookmarks;
    }
}
