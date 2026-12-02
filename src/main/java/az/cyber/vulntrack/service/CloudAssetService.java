package az.cyber.vulntrack.service;

import az.cyber.vulntrack.dto.request.CloudAssetCreateRequest;
import az.cyber.vulntrack.dto.response.CloudAssetResponse;
import az.cyber.vulntrack.exception.ResourceNotFoundException;
import az.cyber.vulntrack.model.CloudAsset;
import az.cyber.vulntrack.repository.CloudAssetRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CloudAssetService {

    private final CloudAssetRepository cloudAssetRepository;
    private final AuditService auditService;

    public CloudAssetService(CloudAssetRepository cloudAssetRepository, AuditService auditService) {
        this.cloudAssetRepository = cloudAssetRepository;
        this.auditService = auditService;
    }

    // 1. Bütün bulud aktivlərini gətirmək
    public List<CloudAssetResponse> getAllAssets() {
        return cloudAssetRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // 2. Yeni bulud aktivi əlavə etmək
    public CloudAssetResponse createAsset(CloudAssetCreateRequest request) {
        CloudAsset asset = new CloudAsset();
        
        String assetId = request.getId();
        if (assetId == null || assetId.isBlank()) {
            String prefix = request.getProvider() != null ? request.getProvider().toUpperCase() : "CLOUD";
            String typePrefix = request.getType() != null && request.getType().length() >= 3 
                    ? request.getType().substring(0, 3).toUpperCase() 
                    : "AST";
            assetId = String.format("%s-%s-%02d", prefix, typePrefix, (int)(Math.random() * 90 + 10));
        }

        asset.setAssetId(assetId);
        asset.setName(request.getName());
        asset.setType(request.getType());
        asset.setProvider(request.getProvider().toUpperCase());
        asset.setRegion(request.getRegion() != null ? request.getRegion() : "global");
        asset.setRisk(request.getRisk() != null ? request.getRisk().toUpperCase() : "CLEAN");
        asset.setIssue(request.getIssue() != null ? request.getIssue() : "Konfiqurasiya yoxlanışı tamamlandı");
        
        String status = request.getStatus();
        if (status == null || status.isBlank()) {
            status = switch (asset.getRisk()) {
                case "CRITICAL", "HIGH" -> "ACTION_REQUIRED";
                case "LOW" -> "WARNING";
                default -> "COMPLIANT";
            };
        }
        asset.setStatus(status);
        asset.setLastCheckedAt(LocalDateTime.now());

        CloudAsset saved = cloudAssetRepository.save(asset);
        auditService.logAction((String) null, "CREATE_CLOUD_ASSET", "CLOUD_ASSET", saved.getId());
        return mapToResponse(saved);
    }

    // 3. Bulud aktivini silmək
    public void deleteAsset(Long id) {
        if (!cloudAssetRepository.existsById(id)) {
            throw new ResourceNotFoundException("Bulud aktivi tapılmadı: " + id);
        }
        cloudAssetRepository.deleteById(id);
        auditService.logAction((String) null, "DELETE_CLOUD_ASSET", "CLOUD_ASSET", id);
    }

    private CloudAssetResponse mapToResponse(CloudAsset asset) {
        CloudAssetResponse response = new CloudAssetResponse();
        response.setId(asset.getId());
        response.setAssetId(asset.getAssetId());
        response.setName(asset.getName());
        response.setType(asset.getType());
        response.setProvider(asset.getProvider());
        response.setRegion(asset.getRegion());
        response.setRisk(asset.getRisk());
        response.setIssue(asset.getIssue());
        response.setStatus(asset.getStatus());
        response.setLastCheck("İndicə");
        response.setCreatedAt(asset.getCreatedAt());
        return response;
    }
}
