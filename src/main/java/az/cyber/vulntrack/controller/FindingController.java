package az.cyber.vulntrack.controller;

import az.cyber.vulntrack.dto.request.FindingCreateRequest;
import az.cyber.vulntrack.dto.response.FindingResponse;
import az.cyber.vulntrack.enums.FindingStatus;
import az.cyber.vulntrack.service.FindingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/findings")
@CrossOrigin(origins = "*")
public class FindingController {

    private final FindingService findingService;

    public FindingController(FindingService findingService) {
        this.findingService = findingService;
    }

    // POST /api/findings/project/{projectId} - Layihəyə yeni zəiflik əlavə etmək
    @PostMapping("/project/{projectId}")
    public ResponseEntity<FindingResponse> createFinding(@PathVariable Long projectId, @RequestBody FindingCreateRequest request) {
        FindingResponse createdFinding = findingService.createFinding(projectId, request);
        return new ResponseEntity<>(createdFinding, HttpStatus.CREATED);
    }

    // GET /api/findings/project/{projectId} - Layihənin bütün zəifliklərini gətirmək
    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<FindingResponse>> getFindingsByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(findingService.getFindingsByProject(projectId));
    }

    // GET /api/findings/{id} - ID-yə görə zəifliyi gətirmək
    @GetMapping("/{id}")
    public ResponseEntity<FindingResponse> getFindingById(@PathVariable Long id) {
        FindingResponse finding = findingService.getFindingById(id);
        return ResponseEntity.ok(finding);
    }

    // PATCH /api/findings/{id}/status?status=CLOSED - Zəifliyin statusunu yeniləmək
    @PatchMapping("/{id}/status")
    public ResponseEntity<FindingResponse> updateFindingStatus(
            @PathVariable Long id,
            @RequestParam FindingStatus status) {
        return ResponseEntity.ok(findingService.updateFindingStatus(id, status));
    }

    // DELETE /api/findings/{id} - Zəifliyi silmək
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFindingById(@PathVariable Long id) {
        findingService.deleteFinding(id);
        return ResponseEntity.noContent().build();
    }
}
