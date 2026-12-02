package az.cyber.vulntrack.controller;

import az.cyber.vulntrack.dto.request.CloudAssetCreateRequest;
import az.cyber.vulntrack.dto.response.CloudAssetResponse;
import az.cyber.vulntrack.service.CloudAssetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cloud")
public class CloudController {

    private final CloudAssetService cloudAssetService;

    public CloudController(CloudAssetService cloudAssetService) {
        this.cloudAssetService = cloudAssetService;
    }

    // 1. Bütün bulud aktivlərini gətirmək
    @GetMapping("/assets")
    public ResponseEntity<List<CloudAssetResponse>> getAllAssets() {
        return ResponseEntity.ok(cloudAssetService.getAllAssets());
    }

    // 2. Yeni bulud aktivi əlavə etmək
    @PostMapping("/assets")
    public ResponseEntity<CloudAssetResponse> createAsset(@Valid @RequestBody CloudAssetCreateRequest request) {
        CloudAssetResponse response = cloudAssetService.createAsset(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // 3. Bulud aktivini silmək
    @DeleteMapping("/assets/{id}")
    public ResponseEntity<Void> deleteAsset(@PathVariable Long id) {
        cloudAssetService.deleteAsset(id);
        return ResponseEntity.noContent().build();
    }
}
