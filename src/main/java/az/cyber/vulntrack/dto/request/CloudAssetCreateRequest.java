package az.cyber.vulntrack.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CloudAssetCreateRequest {

    private String id; // frontend bəzən string ID ("AWS-S3-01") göndərir

    @NotBlank(message = "Aktiv adı boş ola bilməz")
    private String name;

    @NotBlank(message = "Aktiv tipi boş ola bilməz")
    private String type;

    @NotBlank(message = "Provayder boş ola bilməz")
    private String provider;

    private String region;
    private String risk;
    private String issue;
    private String status;
}
