package az.cyber.vulntrack.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "team_members")
public class TeamMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "member_code", nullable = false)
    private String memberCode;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String role;

    @Column(nullable = false)
    private String dept;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String clearance = "LEVEL 1 (INTERNAL)";

    @Column(name = "active_projects", nullable = false)
    private Integer activeProjects = 0;

    @Column(nullable = false)
    private String status = "ONLINE";

    private String certs;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
