package az.cyber.vulntrack.repository;

import az.cyber.vulntrack.model.ComplianceAuditItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ComplianceAuditItemRepository extends JpaRepository<ComplianceAuditItem, Long> {
}
