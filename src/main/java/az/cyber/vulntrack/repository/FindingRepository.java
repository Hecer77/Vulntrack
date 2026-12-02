package az.cyber.vulntrack.repository;

import az.cyber.vulntrack.model.Finding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FindingRepository extends JpaRepository<Finding, Long> {
    List<Finding> findByProjectId(Long projectId);
}
