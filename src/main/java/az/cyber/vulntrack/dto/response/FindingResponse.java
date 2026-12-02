package az.cyber.vulntrack.dto.response;

import az.cyber.vulntrack.enums.FindingStatus;
import az.cyber.vulntrack.enums.Severity;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class FindingResponse {
    private Long id;
    private Long projectId;
    private FindingStatus status;
    private Severity severity;
    private String title;
    private String description;
    private String cwe;
    private Double cvssScore;
    private String evidence;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public void setProjectName(String name) {

    }
}
