package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.request.ReportCreateRequest;
import az.cyber.vulntrack.dto.response.ReportResponse;
import az.cyber.vulntrack.exception.ResourceNotFoundException;
import az.cyber.vulntrack.model.Report;
import az.cyber.vulntrack.repository.ReportRepository;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final AuditService auditService;
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public ReportService(ReportRepository reportRepository, AuditService auditService) {
        this.reportRepository = reportRepository;
        this.auditService = auditService;
    }

    // 1. Bütün hesabatları gətirmək
    public List<ReportResponse> getAllReports() {
        return reportRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 2. Yeni hesabat generasiya etmək / yaratmaq
    public ReportResponse createReport(ReportCreateRequest request) {
        Report report = new Report();
        String code = request.getReportCode();
        if (code == null || code.isBlank()) {
            code = String.format("REP-2026-%03d", (int)(Math.random() * 900 + 100));
        }

        report.setReportCode(code);
        report.setName(request.getName());
        report.setProjectName(request.getProjectName());
        report.setFormat(request.getFormat() != null ? request.getFormat().toUpperCase() : "PDF");
        report.setFileSize(request.getFileSize() != null ? request.getFileSize() : "1.8 MB");
        report.setAuthor(request.getAuthor() != null ? request.getAuthor() : "SOC Analyst");
        report.setStatus("COMPLETED");

        Report saved = reportRepository.save(report);
        auditService.logAction((String) null, "GENERATE_REPORT", "REPORT", saved.getId());
        return mapToResponse(saved);
    }

    // 3. Hesabatı silmək
    public void deleteReport(Long id) {
        if (!reportRepository.existsById(id)) {
            throw new ResourceNotFoundException("Hesabat tapılmadı: " + id);
        }
        reportRepository.deleteById(id);
        auditService.logAction((String) null, "DELETE_REPORT", "REPORT", id);
    }

    private ReportResponse mapToResponse(Report report) {
        ReportResponse response = new ReportResponse();
        response.setId(report.getId());
        response.setReportCode(report.getReportCode());
        response.setName(report.getName());
        response.setProjectName(report.getProjectName());
        response.setFormat(report.getFormat());
        response.setFileSize(report.getFileSize());
        response.setAuthor(report.getAuthor());
        response.setStatus(report.getStatus());
        response.setDate(report.getCreatedAt() != null ? report.getCreatedAt().format(DATE_FORMATTER) : "İndicə");
        response.setCreatedAt(report.getCreatedAt());
        return response;
    }
}
