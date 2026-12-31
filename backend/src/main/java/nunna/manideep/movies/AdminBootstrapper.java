package nunna.manideep.movies;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.admin.bootstrap-enabled", havingValue = "true")
public class AdminBootstrapper implements ApplicationRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    @org.springframework.beans.factory.annotation.Value("${APP_ADMIN_EMAIL:}") private String email;
    @org.springframework.beans.factory.annotation.Value("${APP_ADMIN_PASSWORD:}") private String password;
    public AdminBootstrapper(UserRepository users, PasswordEncoder encoder) { this.users = users; this.encoder = encoder; }
    @Override
    public void run(ApplicationArguments args) {
        if (email == null || email.isBlank()) throw new IllegalStateException("APP_ADMIN_EMAIL must be provided");
        if (password == null || password.length() < 16) throw new IllegalStateException("APP_ADMIN_PASSWORD must be at least 16 characters");
        String normalized = email.trim().toLowerCase(java.util.Locale.ROOT);
        users.findByEmailIgnoreCase(normalized).ifPresentOrElse(user -> {
            if (!"ADMIN".equals(user.getRole())) { user.setRole("ADMIN"); users.save(user); }
        }, () -> users.insert(new UserAccount(null, normalized, encoder.encode(password), "Administrator", "ADMIN")));
    }
}



