package az.cyber.vulntrack.dto.response;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class TeamMemberResponse {
    private Long id;
    private String memberCode;
    private String name;
    private String role;
    private String dept;
    private String email;
    private String clearance;
    private Integer activeProjects;
    private String status;
    private List<String> certs;
    private String avatarColor;
    private LocalDateTime createdAt;
}
