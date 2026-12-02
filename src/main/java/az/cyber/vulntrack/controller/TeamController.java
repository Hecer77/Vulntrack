package az.cyber.vulntrack.controller;

import az.cyber.vulntrack.dto.request.TeamMemberCreateRequest;
import az.cyber.vulntrack.dto.response.TeamMemberResponse;
import az.cyber.vulntrack.service.TeamMemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/team")
public class TeamController {

    private final TeamMemberService teamMemberService;

    public TeamController(TeamMemberService teamMemberService) {
        this.teamMemberService = teamMemberService;
    }

    // 1. Bütün komanda üzvlərini gətirmək
    @GetMapping
    public ResponseEntity<List<TeamMemberResponse>> getAllMembers() {
        return ResponseEntity.ok(teamMemberService.getAllMembers());
    }

    // 2. Yeni komanda üzvü əlavə etmək
    @PostMapping
    public ResponseEntity<TeamMemberResponse> createMember(@Valid @RequestBody TeamMemberCreateRequest request) {
        TeamMemberResponse response = teamMemberService.createMember(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // 3. Komanda üzvünü silmək
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMember(@PathVariable Long id) {
        teamMemberService.deleteMember(id);
        return ResponseEntity.noContent().build();
    }
}
