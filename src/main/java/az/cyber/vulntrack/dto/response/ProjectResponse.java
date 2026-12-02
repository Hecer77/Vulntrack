package az.cyber.vulntrack.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ProjectResponse {
    private Long id;
    private String name;
    private String target;
    private LocalDateTime createdAt;
}
