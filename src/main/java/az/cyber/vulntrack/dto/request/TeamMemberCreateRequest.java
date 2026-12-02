package az.cyber.vulntrack.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TeamMemberCreateRequest {

    private String memberCode;

    @NotBlank(message = "Mütəxəssis adı boş ola bilməz")
    private String name;

    @NotBlank(message = "Vəzifə / Rol boş ola bilməz")
    private String role;

    @NotBlank(message = "Departament boş ola bilməz")
    private String dept;

    @NotBlank(message = "Email boş ola bilməz")
    @Email(message = "Email formatı düzgün deyil")
    private String email;

    private String clearance;
    private Integer activeProjects;
    private String status;
    private String certs;
}
