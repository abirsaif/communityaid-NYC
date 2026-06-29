package nyc.communityaid.resource;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Fields a member of the public may submit. Deliberately excludes status,
 * timestamps, and id so a submitter can never self-approve a resource.
 */
public class ResourceRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 200)
    public String name;

    @NotBlank(message = "Category is required")
    @Size(max = 60)
    public String category;

    @Size(max = 2000)
    public String description;

    @Size(max = 40)
    public String borough;

    @Size(max = 200)
    public String address;

    @Size(max = 10)
    public String zipCode;

    @Size(max = 40)
    public String phone;

    @Size(max = 300)
    public String website;

    @Size(max = 200)
    public String hours;

    @Size(max = 120)
    public String submittedBy;

    /** Copy the submitted fields onto a fresh, PENDING Resource. */
    public Resource toNewResource() {
        Resource r = new Resource();
        r.setName(trim(name));
        r.setCategory(trim(category));
        r.setDescription(trim(description));
        r.setBorough(trim(borough));
        r.setAddress(trim(address));
        r.setZipCode(trim(zipCode));
        r.setPhone(trim(phone));
        r.setWebsite(trim(website));
        r.setHours(trim(hours));
        r.setSubmittedBy(trim(submittedBy));
        r.setStatus(Status.PENDING);
        return r;
    }

    private static String trim(String s) {
        if (s == null) {
            return null;
        }
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
