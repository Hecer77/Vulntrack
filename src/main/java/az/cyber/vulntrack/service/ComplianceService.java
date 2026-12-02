package az.cyber.vulntrack.service;

import az.cyber.vulntrack.enums.FindingStatus;
import az.cyber.vulntrack.enums.Severity;
import az.cyber.vulntrack.model.ComplianceAuditItem;
import az.cyber.vulntrack.model.ComplianceFramework;
import az.cyber.vulntrack.model.Finding;
import az.cyber.vulntrack.repository.ComplianceAuditItemRepository;
import az.cyber.vulntrack.repository.ComplianceFrameworkRepository;
import az.cyber.vulntrack.repository.FindingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ComplianceService {

    private final ComplianceFrameworkRepository frameworkRepository;
    private final ComplianceAuditItemRepository auditItemRepository;
    private final FindingRepository findingRepository;
    private final AuditService auditService;

    public ComplianceService(ComplianceFrameworkRepository frameworkRepository,
                             ComplianceAuditItemRepository auditItemRepository,
                             FindingRepository findingRepository,
                             AuditService auditService) {
        this.frameworkRepository = frameworkRepository;
        this.auditItemRepository = auditItemRepository;
        this.findingRepository = findingRepository;
        this.auditService = auditService;
    }

    // 1. Çərçivələri gətirmək (OWASP, ISO, SOC2, PCI-DSS) - real zəifliklərə görə canlı hesablanır
    @Transactional
    public List<ComplianceFramework> getAllFrameworks() {
        recalculateCompliance();
        return frameworkRepository.findAll();
    }

    // 2. OWASP Top 10 maddələrini gətirmək - real zəifliklərə görə canlı hesablanır
    @Transactional
    public List<ComplianceAuditItem> getAllAuditItems() {
        recalculateCompliance();
        return auditItemRepository.findAll();
    }

    // 3. Yeni uyğunluq skanini başlatmaq və nəticələri yeniləmək
    @Transactional
    public String triggerComplianceScan() {
        recalculateCompliance();
        auditService.logAction((String) null, "TRIGGER_COMPLIANCE_SCAN", "COMPLIANCE", null);
        return "Təhlükəsizlik və Uyğunluq (Compliance) skaneri uğurla tamamlandı və göstəricilər yeniləndi!";
    }

    // Bazadakı aktiv zəifliklərə (Findings) əsasən bütün uyğunluq göstəricilərini dinamik yeniləyir
    @Transactional
    public void recalculateCompliance() {
        List<Finding> openFindings = findingRepository.findAll().stream()
                .filter(f -> f.getStatus() == FindingStatus.OPEN || f.getStatus() == FindingStatus.IN_PROGRESS)
                .toList();

        // Hər OWASP maddəsi üzrə aktiv zəiflikləri qruplaşdırırıq
        Map<String, List<Finding>> findingsByOwasp = new HashMap<>();
        for (Finding finding : openFindings) {
            String code = mapFindingToOwaspCode(finding);
            findingsByOwasp.computeIfAbsent(code, k -> new ArrayList<>()).add(finding);
        }

        List<ComplianceAuditItem> items = auditItemRepository.findAll();
        for (ComplianceAuditItem item : items) {
            List<Finding> matched = findingsByOwasp.getOrDefault(item.getItemCode(), Collections.emptyList());
            int count = matched.size();
            item.setVulns(count);

            if (count == 0) {
                item.setStatus("PASSED");
                item.setPassRate(100);
            } else {
                long criticalOrHigh = matched.stream()
                        .filter(f -> f.getSeverity() == Severity.CRITICAL || f.getSeverity() == Severity.HIGH)
                        .count();

                if (criticalOrHigh > 0 || count >= 2) {
                    item.setStatus("ACTION_REQUIRED");
                } else {
                    item.setStatus("WARNING");
                }

                int penalty = (int) (count * 12 + criticalOrHigh * 10);
                item.setPassRate(Math.max(15, Math.min(95, 100 - penalty)));
            }
        }
        auditItemRepository.saveAll(items);

        // Çərçivələri (Frameworks) real nəticələrə əsasən yeniləyirik
        long totalOpen = openFindings.size();
        long criticalHighOpen = openFindings.stream()
                .filter(f -> f.getSeverity() == Severity.CRITICAL || f.getSeverity() == Severity.HIGH)
                .count();
        long otherOpen = totalOpen - criticalHighOpen;

        List<ComplianceFramework> frameworks = frameworkRepository.findAll();
        for (ComplianceFramework fw : frameworks) {
            String name = fw.getName() != null ? fw.getName().toUpperCase() : "";

            if (name.contains("OWASP")) {
                int total = Math.max(1, items.size());
                int passed = (int) items.stream().filter(i -> "PASSED".equals(i.getStatus())).count();
                int avgScore = items.isEmpty() ? 100 :
                        (int) Math.round(items.stream().mapToInt(ComplianceAuditItem::getPassRate).average().orElse(100));

                fw.setTotal(total);
                fw.setPassed(passed);
                fw.setScore(avgScore);
                fw.setStatus(avgScore == 100 ? "COMPLIANT" : avgScore >= 75 ? "PASSING" : "ACTION_REQUIRED");
                applyFrameworkColors(fw, avgScore);
            } else if (name.contains("ISO")) {
                int total = fw.getTotal() != null && fw.getTotal() > 0 ? fw.getTotal() : 120;
                int deduction = (int) (criticalHighOpen * 4 + otherOpen * 2);
                int passed = Math.max(0, total - deduction);
                int score = (int) Math.round((passed * 100.0) / total);

                fw.setTotal(total);
                fw.setPassed(passed);
                fw.setScore(score);
                fw.setStatus(score >= 90 ? "CERTIFIED" : score >= 75 ? "PASSING" : "AUDITING");
                applyFrameworkColors(fw, score);
            } else if (name.contains("SOC 2")) {
                int total = fw.getTotal() != null && fw.getTotal() > 0 ? fw.getTotal() : 64;
                int deduction = (int) (criticalHighOpen * 3 + otherOpen * 1);
                int passed = Math.max(0, total - deduction);
                int score = (int) Math.round((passed * 100.0) / total);

                fw.setTotal(total);
                fw.setPassed(passed);
                fw.setScore(score);
                fw.setStatus(score >= 90 ? "COMPLIANT" : score >= 75 ? "PASSING" : "AUDITING");
                applyFrameworkColors(fw, score);
            } else if (name.contains("PCI")) {
                int total = fw.getTotal() != null && fw.getTotal() > 0 ? fw.getTotal() : 12;
                int pciAffected = (int) items.stream()
                        .filter(i -> List.of("A01:2021", "A02:2021", "A03:2021", "A07:2021").contains(i.getItemCode()))
                        .filter(i -> i.getVulns() > 0)
                        .count();
                int deduction = Math.min(total, pciAffected * 2 + (int) criticalHighOpen);
                int passed = Math.max(0, total - deduction);
                int score = (int) Math.round((passed * 100.0) / total);

                fw.setTotal(total);
                fw.setPassed(passed);
                fw.setScore(score);
                fw.setStatus(score == 100 ? "COMPLIANT" : score >= 80 ? "PASSING" : "ACTION_REQUIRED");
                applyFrameworkColors(fw, score);
            }
        }
        frameworkRepository.saveAll(frameworks);
    }

    private void applyFrameworkColors(ComplianceFramework fw, int score) {
        if (score >= 90) {
            fw.setColor("text-soc-emerald");
            fw.setBarColor("bg-soc-emerald");
        } else if (score >= 75) {
            fw.setColor("text-soc-cyan");
            fw.setBarColor("bg-soc-cyan");
        } else if (score >= 55) {
            fw.setColor("text-soc-amber");
            fw.setBarColor("bg-soc-amber");
        } else {
            fw.setColor("text-soc-rose");
            fw.setBarColor("bg-soc-rose");
        }
    }

    private String mapFindingToOwaspCode(Finding finding) {
        String cwe = finding.getCwe() != null ? finding.getCwe().toUpperCase() : "";
        String text = ((finding.getTitle() != null ? finding.getTitle() : "") + " " +
                (finding.getDescription() != null ? finding.getDescription() : "")).toLowerCase();

        if (cwe.contains("22") || cwe.contains("284") || cwe.contains("285") || cwe.contains("352") ||
                cwe.contains("639") || cwe.contains("862") || cwe.contains("863") ||
                text.contains("access control") || text.contains("idor") || text.contains("bola") ||
                text.contains("csrf") || text.contains("privilege") || text.contains("traversal") ||
                text.contains("authorization") || text.contains("unauthorized") || text.contains("icazə")) {
            return "A01:2021";
        }
        if (cwe.contains("261") || cwe.contains("296") || cwe.contains("310") || cwe.contains("319") ||
                cwe.contains("326") || cwe.contains("327") || cwe.contains("328") || cwe.contains("330") ||
                text.contains("crypto") || text.contains("tls") || text.contains("ssl") ||
                text.contains("encrypt") || text.contains("plaintext") || text.contains("hash") ||
                text.contains("şifrə")) {
            return "A02:2021";
        }
        if (cwe.contains("20") || cwe.contains("74") || cwe.contains("77") || cwe.contains("78") ||
                cwe.contains("79") || cwe.contains("89") || cwe.contains("94") ||
                text.contains("sql") || text.contains("xss") || text.contains("injection") ||
                text.contains("command") || text.contains("ssti") || text.contains("ldap")) {
            return "A03:2021";
        }
        if (cwe.contains("209") || cwe.contains("256") || cwe.contains("501") || cwe.contains("522") ||
                text.contains("design") || text.contains("rate limit") || text.contains("brute") ||
                text.contains("business logic")) {
            return "A04:2021";
        }
        if (cwe.contains("937") || cwe.contains("1035") || cwe.contains("1104") ||
                text.contains("outdated") || text.contains("component") || text.contains("dependency") ||
                text.contains("cve") || text.contains("library") || text.contains("version")) {
            return "A06:2021";
        }
        if (cwe.contains("255") || cwe.contains("259") || cwe.contains("287") || cwe.contains("288") ||
                cwe.contains("306") || cwe.contains("307") || cwe.contains("384") || cwe.contains("521") ||
                cwe.contains("613") || cwe.contains("798") ||
                text.contains("auth") || text.contains("login") || text.contains("password") ||
                text.contains("session") || text.contains("jwt") || text.contains("token") ||
                text.contains("credential")) {
            return "A07:2021";
        }
        if (cwe.contains("345") || cwe.contains("494") || cwe.contains("502") || cwe.contains("829") ||
                text.contains("integrity") || text.contains("deserializ") || text.contains("ci/cd") ||
                text.contains("pipeline") || text.contains("tamper")) {
            return "A08:2021";
        }
        if (cwe.contains("117") || cwe.contains("223") || cwe.contains("532") || cwe.contains("778") ||
                text.contains("log") || text.contains("monitor") || text.contains("audit") ||
                text.contains("siem")) {
            return "A09:2021";
        }
        if (cwe.contains("918") || text.contains("ssrf") || text.contains("server-side request")) {
            return "A10:2021";
        }
        return "A05:2021";
    }
}
