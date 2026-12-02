package az.cyber.vulntrack.controller;

import az.cyber.vulntrack.dto.response.AuditLogResponse;
import az.cyber.vulntrack.service.AuditService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@CrossOrigin(origins = "*")
public class AuditLogController {

    private final AuditService auditService;

    public AuditLogController(AuditService auditService) {
        this.auditService = auditService;
    }

    // GET /api/audit-logs - Bütün audit loqlarını gətirmək
    @GetMapping
    public ResponseEntity<List<AuditLogResponse>> getAllLogs() {
        return ResponseEntity.ok(auditService.getAllLogs());
    }

    // GET /api/audit-logs/{entity}/{entityId} - Müəyyən entity üzrə loqları gətirmək (məs: /api/audit-logs/PROJECT/1)
    @GetMapping("/{entity}/{entityId}")
    public ResponseEntity<List<AuditLogResponse>> getLogsByEntity(
            @PathVariable String entity,
            @PathVariable Long entityId) {
        return ResponseEntity.ok(auditService.getLogsByEntity(entity.toUpperCase(), entityId));
    }
}
