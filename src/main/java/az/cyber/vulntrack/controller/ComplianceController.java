package az.cyber.vulntrack.controller;

import az.cyber.vulntrack.model.ComplianceAuditItem;
import az.cyber.vulntrack.model.ComplianceFramework;
import az.cyber.vulntrack.service.ComplianceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/compliance")
public class ComplianceController {

    private final ComplianceService complianceService;

    public ComplianceController(ComplianceService complianceService) {
        this.complianceService = complianceService;
    }

    // 1. Bütün standartlar və çərçivələr
    @GetMapping("/frameworks")
    public ResponseEntity<List<ComplianceFramework>> getFrameworks() {
        return ResponseEntity.ok(complianceService.getAllFrameworks());
    }

    // 2. OWASP audit maddələri
    @GetMapping("/items")
    public ResponseEntity<List<ComplianceAuditItem>> getAuditItems() {
        return ResponseEntity.ok(complianceService.getAllAuditItems());
    }

    // 3. Yeni skan başlatmaq
    @PostMapping("/scan")
    public ResponseEntity<Map<String, String>> triggerScan() {
        String msg = complianceService.triggerComplianceScan();
        return ResponseEntity.ok(Map.of("message", msg));
    }
}
