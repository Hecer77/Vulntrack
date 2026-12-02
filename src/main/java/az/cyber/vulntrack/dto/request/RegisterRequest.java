package az.cyber.vulntrack.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
@Data
public class RegisterRequest {
    @NotBlank(message = "Email boş ola bilməz")
    @Email(message = "Keçərli bir email daxil edin")
    private String email;

    @NotBlank(message = "Şifrə boş ola bilməz")
    @Size(min =6, message = "Şifrə ən az 6 simvoldan ibarət olmalıdır")
    private String password;
}
