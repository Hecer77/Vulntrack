package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.response.AuditLogResponse;
import az.cyber.vulntrack.model.AuditLog;
import az.cyber.vulntrack.model.User;
import az.cyber.vulntrack.repository.AuditLogRepository;
import az.cyber.vulntrack.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public AuditService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    // 1. User obyekti ilə loqlama
    public void logAction(User user, String action, String entity, Long entityId) {
        AuditLog log = new AuditLog(user, action, entity, entityId);
        auditLogRepository.save(log);
    }

    // 2. Email vasitəsilə loqlama
    public void logAction(String userEmail, String action, String entity, Long entityId) {
        User user = null;
        if (userEmail != null) {
            user = userRepository.findByEmail(userEmail).orElse(null);
        }
        AuditLog log = new AuditLog(user, action, entity, entityId);
        auditLogRepository.save(log);
    }

    // 3. Bütün audit loqlarını ən yenidən köhnəyə doğru çəkmək
    public List<AuditLogResponse> getAllLogs() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 4. Müəyyən entity (məs: PROJECT, FINDING) üzrə loqları çəkmək
    public List<AuditLogResponse> getLogsByEntity(String entity, Long entityId) {
        return auditLogRepository.findByEntityAndEntityIdOrderByCreatedAtDesc(entity, entityId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Entity -> Response DTO çevirici köməkçi metod
    private AuditLogResponse mapToResponse(AuditLog log) {
        AuditLogResponse response = new AuditLogResponse();
        response.setId(log.getId());
        response.setUserEmail(log.getUser() != null ? log.getUser().getEmail() : "SİSTEM / ANONİM");
        response.setAction(log.getAction());
        response.setEntity(log.getEntity());
        response.setEntityId(log.getEntityId());
        response.setCreatedAt(log.getCreatedAt());
        return response;
    }
}
