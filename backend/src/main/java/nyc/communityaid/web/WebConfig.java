package nyc.communityaid.web;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * Lets Spring Boot serve the built React app from a single port.
 *
 * Static files (JS, CSS, images) under classpath:/static are served directly.
 * Any other path that is NOT an /api call falls back to index.html, so deep
 * links into client-side routes (e.g. /submit, /admin, /resources/5) load the
 * React app instead of returning 404. The React Router then renders the right
 * page. This is the standard "SPA fallback" pattern.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requested = location.createRelative(resourcePath);
                        if (requested.exists() && requested.isReadable()) {
                            return requested;
                        }
                        // Never hijack API routes — let the @RestControllers handle them.
                        if (resourcePath.startsWith("api/")) {
                            return null;
                        }
                        // Everything else: hand back the SPA shell.
                        return new ClassPathResource("/static/index.html");
                    }
                });
    }
}
