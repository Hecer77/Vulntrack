package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.request.ProjectCreateRequest;
import az.cyber.vulntrack.dto.response.ProjectResponse;
import az.cyber.vulntrack.exception.ResourceNotFoundException;
import az.cyber.vulntrack.model.Project;
import az.cyber.vulntrack.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final AuditService auditService;

    public ProjectService(ProjectRepository projectRepository, AuditService auditService) {
        this.projectRepository = projectRepository;
        this.auditService = auditService;
    }

    // 1. Yeni layihə yaratmaq
    public ProjectResponse createProject(ProjectCreateRequest request) {
        Project project = new Project();
        project.setName(request.getName());
        project.setTarget(request.getTarget());

        Project savedProject = projectRepository.save(project);
        auditService.logAction((String) null, "CREATE_PROJECT", "PROJECT", savedProject.getId());
        return mapToResponse(savedProject);
    }

    // 2. Bütün layihələri gətirmək
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 3. ID-yə görə layihəni tapmaq
    public ProjectResponse getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        return mapToResponse(project);
    }

    // 4. Layihəni yeniləmək (Update)
    public ProjectResponse updateProject(Long id, ProjectCreateRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));

        project.setName(request.getName());
        project.setTarget(request.getTarget());

        Project updated = projectRepository.save(project);
        auditService.logAction((String) null, "UPDATE_PROJECT", "PROJECT", id);
        return mapToResponse(updated);
    }

    // 5. Layihəni silmək
    public void deleteProject(Long id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Project not found with id: " + id);
        }
        projectRepository.deleteById(id);
        auditService.logAction((String) null, "DELETE_PROJECT", "PROJECT", id);
    }

    private ProjectResponse mapToResponse(Project project) {
        ProjectResponse response = new ProjectResponse();
        response.setId(project.getId());
        response.setName(project.getName());
        response.setTarget(project.getTarget());
        response.setCreatedAt(project.getCreatedAt());
        return response;
    }
}
