package az.cyber.vulntrack.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CloudAssetResponse {
    private Long id;
    private String assetId;
    private String name;
    private String type;
    private String provider;
    private String region;
    private String risk;
    private String issue;
    private String status;
    private String lastCheck;
    private LocalDateTime createdAt;
}
