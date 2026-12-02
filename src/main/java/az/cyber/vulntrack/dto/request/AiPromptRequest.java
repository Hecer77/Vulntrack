package az.cyber.vulntrack.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AiPromptRequest {

    @NotBlank(message = "Sual / sorğu mətni boş ola bilməz")
    private String prompt;
}
