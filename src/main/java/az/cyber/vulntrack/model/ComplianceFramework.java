package az.cyber.vulntrack.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "compliance_frameworks")
public class ComplianceFramework {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer score = 88;

    @Column(nullable = false)
    private String status = "PASSING";

    @Column(nullable = false)
    private Integer passed = 9;

    @Column(nullable = false)
    private Integer total = 10;

    private String description;

    @Column(name = "color")
    private String color = "text-soc-cyan";

    @Column(name = "bar_color")
    private String barColor = "bg-soc-cyan";
}
