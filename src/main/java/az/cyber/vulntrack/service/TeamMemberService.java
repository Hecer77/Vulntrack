package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.request.TeamMemberCreateRequest;
import az.cyber.vulntrack.dto.response.TeamMemberResponse;
import az.cyber.vulntrack.exception.DuplicateResourceException;
import az.cyber.vulntrack.exception.ResourceNotFoundException;
import az.cyber.vulntrack.model.TeamMember;
import az.cyber.vulntrack.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TeamMemberService {

    private final TeamMemberRepository teamMemberRepository;
    private final AuditService auditService;

    private static final String[] AVATAR_COLORS = {
        "from-cyan-500 to-blue-600",
        "from-rose-500 to-pink-600",
        "from-emerald-500 to-teal-600",
        "from-amber-500 to-orange-600",
        "from-purple-500 to-indigo-600"
    };

    public TeamMemberService(TeamMemberRepository teamMemberRepository, AuditService auditService) {
        this.teamMemberRepository = teamMemberRepository;
        this.auditService = auditService;
    }

    // 1. Bütün komanda üzvlərini gətirmək
    public List<TeamMemberResponse> getAllMembers() {
        return teamMemberRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 2. Yeni komanda üzvü əlavə etmək
    public TeamMemberResponse createMember(TeamMemberCreateRequest request) {
        if (teamMemberRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Bu email ilə artıq komanda üzvü mövcuddur: " + request.getEmail());
        }

        TeamMember member = new TeamMember();
        String code = request.getMemberCode();
        if (code == null || code.isBlank()) {
            code = String.format("USR-%03d", (int)(Math.random() * 900 + 100));
        }

        member.setMemberCode(code);
        member.setName(request.getName());
        member.setRole(request.getRole());
        member.setDept(request.getDept());
        member.setEmail(request.getEmail());
        member.setClearance(request.getClearance() != null ? request.getClearance() : "LEVEL 1 (INTERNAL)");
        member.setActiveProjects(request.getActiveProjects() != null ? request.getActiveProjects() : 0);
        member.setStatus(request.getStatus() != null ? request.getStatus() : "ONLINE");
        member.setCerts(request.getCerts() != null ? request.getCerts() : "CyberSec");

        TeamMember saved = teamMemberRepository.save(member);
        auditService.logAction((String) null, "ADD_TEAM_MEMBER", "TEAM_MEMBER", saved.getId());
        return mapToResponse(saved);
    }

    // 3. Komanda üzvünü silmək
    public void deleteMember(Long id) {
        if (!teamMemberRepository.existsById(id)) {
            throw new ResourceNotFoundException("Komanda üzvü tapılmadı: " + id);
        }
        teamMemberRepository.deleteById(id);
        auditService.logAction((String) null, "REMOVE_TEAM_MEMBER", "TEAM_MEMBER", id);
    }

    private TeamMemberResponse mapToResponse(TeamMember member) {
        TeamMemberResponse response = new TeamMemberResponse();
        response.setId(member.getId());
        response.setMemberCode(member.getMemberCode());
        response.setName(member.getName());
        response.setRole(member.getRole());
        response.setDept(member.getDept());
        response.setEmail(member.getEmail());
        response.setClearance(member.getClearance());
        response.setActiveProjects(member.getActiveProjects());
        response.setStatus(member.getStatus());
        
        if (member.getCerts() != null && !member.getCerts().isBlank()) {
            response.setCerts(Arrays.stream(member.getCerts().split(","))
                    .map(String::trim)
                    .collect(Collectors.toList()));
        } else {
            response.setCerts(Collections.emptyList());
        }

        int colorIdx = (int) (member.getId() != null ? member.getId() % AVATAR_COLORS.length : 0);
        response.setAvatarColor(AVATAR_COLORS[Math.abs(colorIdx)]);
        response.setCreatedAt(member.getCreatedAt());
        return response;
    }
}
