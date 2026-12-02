package az.cyber.vulntrack.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReportCreateRequest {

    private String reportCode;

    @NotBlank(message = "Hesabat adı boş ola bilməz")
    private String name;

    @NotBlank(message = "Layihə adı boş ola bilməz")
    private String projectName;

    private String format;
    private String fileSize;
    private String author;
}
