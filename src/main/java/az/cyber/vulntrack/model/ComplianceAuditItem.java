package az.cyber.vulntrack.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "compliance_audit_items")
public class ComplianceAuditItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "item_code", nullable = false)
    private String itemCode;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer vulns = 0;

    @Column(nullable = false)
    private String status = "PASSED";

    @Column(name = "pass_rate", nullable = false)
    private Integer passRate = 100;
}
