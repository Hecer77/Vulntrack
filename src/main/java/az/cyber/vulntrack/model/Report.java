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
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_code", nullable = false)
    private String reportCode;

    @Column(nullable = false)
    private String name;

    @Column(name = "project_name", nullable = false)
    private String projectName;

    @Column(nullable = false)
    private String format = "PDF";

    @Column(name = "file_size", nullable = false)
    private String fileSize = "1.5 MB";

    @Column(nullable = false)
    private String author = "SOC Analyst";

    @Column(nullable = false)
    private String status = "COMPLETED";

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
