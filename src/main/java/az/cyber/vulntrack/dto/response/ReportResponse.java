package az.cyber.vulntrack.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReportResponse {
    private Long id;
    private String reportCode;
    private String name;
    private String projectName;
    private String format;
    private String fileSize;
    private String author;
    private String status;
    private String date;
    private LocalDateTime createdAt;
}
