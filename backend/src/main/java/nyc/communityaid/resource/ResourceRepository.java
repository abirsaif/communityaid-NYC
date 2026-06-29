package nyc.communityaid.resource;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ResourceRepository extends JpaRepository<Resource, Long> {

    /**
     * Public browse query. Returns only resources in the given status
     * (APPROVED for the public site). Each filter is optional: pass null to
     * ignore it. Category and borough match exactly; zip matches exactly too.
     */
    @Query("""
            SELECT r FROM Resource r
            WHERE r.status = :status
              AND (:category IS NULL OR r.category = :category)
              AND (:borough  IS NULL OR r.borough  = :borough)
              AND (:zip      IS NULL OR r.zipCode  = :zip)
            ORDER BY r.name ASC
            """)
    List<Resource> search(@Param("status") Status status,
                          @Param("category") String category,
                          @Param("borough") String borough,
                          @Param("zip") String zip);

    /** Admin queue: everything awaiting moderation, newest first. */
    List<Resource> findByStatusOrderBySubmittedAtDesc(Status status);

    /** Distinct categories among approved resources, for filter dropdowns. */
    @Query("SELECT DISTINCT r.category FROM Resource r WHERE r.status = nyc.communityaid.resource.Status.APPROVED ORDER BY r.category")
    List<String> findDistinctApprovedCategories();
}
