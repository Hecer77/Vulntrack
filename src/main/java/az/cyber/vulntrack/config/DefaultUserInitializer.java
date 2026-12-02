package az.cyber.vulntrack.config;

import az.cyber.vulntrack.enums.Role;
import az.cyber.vulntrack.model.User;
import az.cyber.vulntrack.repository.UserRepository;
import az.cyber.vulntrack.service.AuditService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DefaultUserInitializer {

    @Bean
    public CommandLineRunner initDefaultUsers(UserRepository userRepository, PasswordEncoder passwordEncoder, AuditService auditService) {
        return args -> {
            if (userRepository.findByEmail("admin@vulntrack.com").isEmpty()) {
                User admin = new User();
                admin.setEmail("admin@vulntrack.com");
                admin.setPasswordHash(passwordEncoder.encode("admin123"));
                admin.setRole(Role.ADMIN);
                userRepository.save(admin);
            }

            if (userRepository.findByEmail("secops@vulntrack.com").isEmpty()) {
                User secops = new User();
                secops.setEmail("secops@vulntrack.com");
                secops.setPasswordHash(passwordEncoder.encode("secops123"));
                secops.setRole(Role.PENTESTER);
                userRepository.save(secops);
            }

            // Test üçün başlanğıc bildiriş/audit loqları
            if (auditService.getAllLogs().isEmpty()) {
                auditService.logAction("admin@vulntrack.com", "SISTEM_ISE_SALINDI", "SOC_ENGINE", 1L);
                auditService.logAction("secops@vulntrack.com", "KRITIK_TEHDID_ASKARLANDI", "FINDING", 101L);
                auditService.logAction("admin@vulntrack.com", "UYGUNLUQ_SKRINI_BITDI", "COMPLIANCE", 202L);
            }
        };
    }
}
