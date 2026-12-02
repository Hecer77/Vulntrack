package az.cyber.vulntrack.repository;

import az.cyber.vulntrack.model.CloudAsset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CloudAssetRepository extends JpaRepository<CloudAsset, Long> {
    List<CloudAsset> findByProvider(String provider);
    List<CloudAsset> findByStatus(String status);
}
