package az.cyber.vulntrack.repository;

import az.cyber.vulntrack.model.ComplianceFramework;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ComplianceFrameworkRepository extends JpaRepository<ComplianceFramework, Long> {
}
