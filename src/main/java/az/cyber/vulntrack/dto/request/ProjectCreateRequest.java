package az.cyber.vulntrack.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class ProjectCreateRequest {
    @NotBlank(message = "Layihe adi boş ola bilmez")
    private String name;
    @NotBlank(message = "Hədəf (target boş ola bilməz")
    private String target;

}
