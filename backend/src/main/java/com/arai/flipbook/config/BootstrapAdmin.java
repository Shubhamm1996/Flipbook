
package com.arai.flipbook.config;

import com.arai.flipbook.entity.AdminUser;
import com.arai.flipbook.repository.AdminUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdmin {

    @Bean
    CommandLineRunner createOrUpdateAdmin(
            AdminUserRepository users,
            PasswordEncoder encoder,
            @Value("${app.admin.username}") String username,
            @Value("${app.admin.password}") String password) {

        return args -> {
            var existingUser = users.findByUsername(username);

            if (existingUser.isPresent()) {
                AdminUser admin = existingUser.get();

                admin.setPasswordHash(encoder.encode(password));
                admin.setRole("ROLE_ADMIN");

                users.save(admin);

                System.out.println("Admin credentials synchronized from configuration: " + username);

            } else {
                AdminUser admin = new AdminUser();

                admin.setUsername(username);
                admin.setPasswordHash(encoder.encode(password));
                admin.setRole("ROLE_ADMIN");

                users.save(admin);

                System.out.println("Created initial administrator: " + username);
            }
        };
    }
}
