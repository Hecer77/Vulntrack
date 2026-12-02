package az.cyber.vulntrack.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AiResponse {
    private String query;
    private String summary;
    private String threatLevel; // CRITICAL, HIGH, MEDIUM, INFO
    private List<String> identifiedRisks;
    private List<String> mitigationSteps;
    private int matchingFindingsCount;
    private LocalDateTime timestamp;
}
