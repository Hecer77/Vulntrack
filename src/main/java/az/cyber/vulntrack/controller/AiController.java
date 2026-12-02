package az.cyber.vulntrack.controller;

import az.cyber.vulntrack.dto.request.AiPromptRequest;
import az.cyber.vulntrack.dto.response.AiResponse;
import az.cyber.vulntrack.service.AiThreatIntelligenceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiThreatIntelligenceService aiService;

    public AiController(AiThreatIntelligenceService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<AiResponse> analyzeThreat(@Valid @RequestBody AiPromptRequest request) {
        AiResponse response = aiService.analyzePrompt(request.getPrompt());
        return ResponseEntity.ok(response);
    }
}
