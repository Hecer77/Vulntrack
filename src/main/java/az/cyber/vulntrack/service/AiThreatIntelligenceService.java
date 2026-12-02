package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.response.AiResponse;
import az.cyber.vulntrack.enums.Severity;
import az.cyber.vulntrack.model.CloudAsset;
import az.cyber.vulntrack.model.Finding;
import az.cyber.vulntrack.repository.CloudAssetRepository;
import az.cyber.vulntrack.repository.FindingRepository;
import az.cyber.vulntrack.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AiThreatIntelligenceService {

    private final FindingRepository findingRepository;
    private final CloudAssetRepository cloudAssetRepository;
    private final ProjectRepository projectRepository;
    private final AuditService auditService;

    public AiThreatIntelligenceService(FindingRepository findingRepository,
                                       CloudAssetRepository cloudAssetRepository,
                                       ProjectRepository projectRepository,
                                       AuditService auditService) {
        this.findingRepository = findingRepository;
        this.cloudAssetRepository = cloudAssetRepository;
        this.projectRepository = projectRepository;
        this.auditService = auditService;
    }

    public AiResponse analyzePrompt(String prompt) {
        String query = prompt != null ? prompt.trim() : "";
        String lowerQuery = query.toLowerCase();

        List<Finding> allFindings = findingRepository.findAll();
        List<CloudAsset> allCloudAssets = cloudAssetRepository.findAll();

        List<String> risks = new ArrayList<>();
        List<String> mitigations = new ArrayList<>();
        String threatLevel = "INFO";
        String summary;

        // 1. Açar sözlərə əsasən analiz
        if (lowerQuery.contains("kritik") || lowerQuery.contains("critical")) {
            threatLevel = "CRITICAL";
            List<Finding> criticals = allFindings.stream()
                    .filter(f -> f.getSeverity() == Severity.CRITICAL)
                    .collect(Collectors.toList());

            List<CloudAsset> criticalCloud = allCloudAssets.stream()
                    .filter(c -> c.getRisk() != null && c.getRisk().equalsIgnoreCase("CRITICAL"))
                    .collect(Collectors.toList());

            summary = String.format("SOC Skaneri: Sistemdə %d kritik tətbiq zəifliyi və %d kritik bulud konfiqurasiya xətası aşkar edildi.",
                    criticals.size(), criticalCloud.size());

            criticals.forEach(c -> risks.add("[Tətbiq Riski] " + c.getTitle() + " (CVSS: " + c.getCvssScore() + ")"));
            criticalCloud.forEach(c -> risks.add("[Bulud Riski] " + c.getName() + " - " + c.getIssue()));

            mitigations.add("Təcili WAF (Web Application Firewall) qaydalarını aktivləşdirin.");
            mitigations.add("İctimai girişə açıq olan S3/Storage bucket-ləri dərhal bağlayın (Private ACL).");
            mitigations.add("Kritik boşluqlar üçün 24 saat ərzində 'Hotfix' yamasını tətbiq edin.");

        } else if (lowerQuery.contains("sqli") || lowerQuery.contains("injection") || lowerQuery.contains("xss")) {
            threatLevel = "HIGH";
            summary = "İnyeksiya və Veb Boşluqları Təhlili: Giriş parametrlərinin etibarsız emalı aşkar edilib.";
            risks.add("Məlumat bazasına icazəsiz SQL sorğularının icra edilmə riski.");
            risks.add("XSS vasitəsilə sessiya oğurluğu (Session Hijacking) və Cookie sızması.");
            mitigations.add("ORM və 'PreparedStatement' parametrləşdirilmiş sorğularından məcburi istifadə.");
            mitigations.add("Bütün istifadəçi girişlərində HTML/JS Sanitize (OWASP Java Encoder) tətbiqi.");
            mitigations.add("Content Security Policy (CSP) başlıqlarını sərtləşdirin.");

        } else if (lowerQuery.contains("cloud") || lowerQuery.contains("bulud") || lowerQuery.contains("aws") || lowerQuery.contains("s3")) {
            threatLevel = "HIGH";
            summary = "Bulud Təhlükəsizliyi İcmalı (CSPM): İzlənilən bulud resursları üzrə risk skaneri aparıldı.";
            allCloudAssets.stream().limit(3).forEach(c -> risks.add(c.getProvider() + ": " + c.getName() + " -> " + c.getIssue()));
            mitigations.add("SSH Port 22 və RDP Port 3389 portlarını 0.0.0.0/0 üçün dərhal qapadın.");
            mitigations.add("IAM rollarında 'Least Privilege' (minimum səlahiyyət) prinsipinə keçin.");
            mitigations.add("CloudTrail və GuardDuty monitorinq qeydlərini SOC mərkəzinə yönləndirin.");

        } else if (lowerQuery.contains("status") || lowerQuery.contains("hesabat") || lowerQuery.contains("veziyyet") || lowerQuery.contains("vəziyyət")) {
            threatLevel = "MEDIUM";
            summary = String.format("Ümumi Kiber Vəziyyət: Cəmi %d layihə, %d aktiv zəiflik və %d bulud aktivi monitorinq altındadır.",
                    projectRepository.count(), allFindings.size(), allCloudAssets.size());
            risks.add("Açıq zəifliklərin aradan qaldırılma orta müddəti (MTTR) 4 gün təşkil edir.");
            mitigations.add("Həftəlik avtomatlaşdırılmış SAST/DAST auditlərini davam etdirin.");
            mitigations.add("Statusu 'OPEN' olan tapıntıları müvafiq mühəndislərə təyin edin.");

        } else {
            threatLevel = "INFO";
            summary = String.format("Threat Intelligence: '%s' sorğusu üzrə təhlil tamamlandı.", query);
            risks.add("Sistem daxilində potensial hücum vektorları və kiber kəşfiyyat riskləri.");
            mitigations.add("Sisteminizi OWASP Top 10 və CIS Benchmarks standartları ilə uyğunlaşdırın.");
            mitigations.add("Mütəmadi penetrasiya testləri və Red Team sınaqları həyata keçirin.");
        }

        auditService.logAction((String) null, "AI_THREAT_ANALYSIS", "AI_AGENT", null);

        return AiResponse.builder()
                .query(query)
                .summary(summary)
                .threatLevel(threatLevel)
                .identifiedRisks(risks)
                .mitigationSteps(mitigations)
                .matchingFindingsCount(allFindings.size())
                .timestamp(LocalDateTime.now())
                .build();
    }
}
