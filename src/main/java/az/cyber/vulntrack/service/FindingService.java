package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.request.FindingCreateRequest;
import az.cyber.vulntrack.dto.response.FindingResponse;
import az.cyber.vulntrack.enums.FindingStatus;
import az.cyber.vulntrack.exception.BadRequestException;
import az.cyber.vulntrack.exception.ResourceNotFoundException;
import az.cyber.vulntrack.model.Finding;
import az.cyber.vulntrack.model.Project;
import az.cyber.vulntrack.repository.FindingRepository;
import az.cyber.vulntrack.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FindingService {

    private final FindingRepository findingRepository;
    private final ProjectRepository projectRepository;
    private final AuditService auditService;

    public FindingService(FindingRepository findingRepository, ProjectRepository projectRepository, AuditService auditService) {
        this.findingRepository = findingRepository;
        this.projectRepository = projectRepository;
        this.auditService = auditService;
    }

    // 1. Layihəyə yeni zəiflik əlavə etmək
    public FindingResponse createFinding(Long projectId, FindingCreateRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

        if (request.getCvssScore() != null && (request.getCvssScore() < 0.0 || request.getCvssScore() > 10.0)) {
            throw new BadRequestException("CVSS balı 0.0 ilə 10.0 aralığında olmalıdır!");
        }

        Finding finding = new Finding();
        finding.setProject(project);
        finding.setTitle(request.getTitle());
        finding.setDescription(request.getDescription());
        finding.setCwe(request.getCwe());
        finding.setCvssScore(request.getCvssScore());
        if (request.getSeverity() != null) {
            finding.setSeverity(request.getSeverity());
        }
        if (request.getStatus() != null) {
            finding.setStatus(request.getStatus());
        }
        finding.setEvidence(request.getEvidence());

        Finding saved = findingRepository.save(finding);
        auditService.logAction((String) null, "CREATE_FINDING", "FINDING", saved.getId());
        return mapToResponse(saved);
    }

    // 2. Layihənin bütün zəifliklərini gətirmək
    public List<FindingResponse> getFindingsByProject(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found with id: " + projectId);
        }
        return findingRepository.findByProjectId(projectId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 3. ID-yə görə tək zəifliyi gətirmək
    public FindingResponse getFindingById(Long id) {
        Finding finding = findingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Finding not found with id: " + id));
        return mapToResponse(finding);
    }

    // 4. Zəifliyin statusunu yeniləmək
    public FindingResponse updateFindingStatus(Long id, FindingStatus status) {
        Finding finding = findingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Finding not found with id: " + id));

        finding.setStatus(status);
        Finding updated = findingRepository.save(finding);
        auditService.logAction((String) null, "UPDATE_STATUS_" + status.name(), "FINDING", id);
        return mapToResponse(updated);
    }

    // 5. Zəifliyi silmək
    public void deleteFinding(Long id) {
        if (!findingRepository.existsById(id)) {
            throw new ResourceNotFoundException("Finding not found with id: " + id);
        }
        findingRepository.deleteById(id);
        auditService.logAction((String) null, "DELETE_FINDING", "FINDING", id);
    }

    private FindingResponse mapToResponse(Finding finding) {
        FindingResponse response = new FindingResponse();
        response.setId(finding.getId());
        response.setProjectId(finding.getProject() != null ? finding.getProject().getId() : null);
        response.setTitle(finding.getTitle());
        response.setDescription(finding.getDescription());
        response.setCwe(finding.getCwe());
        response.setCvssScore(finding.getCvssScore());
        response.setSeverity(finding.getSeverity());
        response.setStatus(finding.getStatus());
        response.setEvidence(finding.getEvidence());
        response.setCreatedAt(finding.getCreatedAt());
        return response;
    }
}
