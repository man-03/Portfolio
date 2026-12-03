package portfolio.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import portfolio.dto.AdminAssetResponseDTO;
import portfolio.model.AdminAsset;
import portfolio.service.AdminAssetService;

@RestController
@RequestMapping("/api/admin")
public class AdminAssetController {

    private final AdminAssetService adminAssetService;

    public AdminAssetController(AdminAssetService adminAssetService) {
        this.adminAssetService = adminAssetService;
    }

    @PostMapping(
            value = "/{userName}/assets",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("@adminAuthorizationService.isCurrentAdmin(authentication, #userName)")
    public ResponseEntity<AdminAssetResponseDTO> upload(
            @PathVariable String userName,
            @RequestParam("file") MultipartFile file) throws IOException {

        return ResponseEntity.ok(adminAssetService.upload(userName, file));
    }

    @PostMapping(
            value = "/{userName}/assets/batch",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("@adminAuthorizationService.isCurrentAdmin(authentication, #userName)")
    public ResponseEntity<List<AdminAssetResponseDTO>> uploadBatch(
            @PathVariable String userName,
            @RequestParam("files") MultipartFile[] files) throws IOException {

        return ResponseEntity.ok(adminAssetService.uploadMany(userName, files));
    }

    @GetMapping("/{userName}/assets/{assetId}")
    @PreAuthorize("@adminAuthorizationService.isCurrentAdmin(authentication, #userName)")
    public ResponseEntity<AdminAssetResponseDTO> getMeta(
            @PathVariable String userName,
            @PathVariable Long assetId) {

        return ResponseEntity.ok(adminAssetService.getMeta(userName, assetId));
    }

    @GetMapping("/{userName}/assets/{assetId}/file")
    @PreAuthorize("@adminAuthorizationService.isCurrentAdmin(authentication, #userName)")
    public ResponseEntity<ByteArrayResource> getFile(
            @PathVariable String userName,
            @PathVariable Long assetId) {

        AdminAsset asset = adminAssetService.getOwnedAsset(userName, assetId);
        ByteArrayResource resource = new ByteArrayResource(asset.getFileData());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(asset.getContentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + asset.getFileName() + "\"")
                .contentLength(asset.getFileSize())
                .body(resource);
    }

    @DeleteMapping("/{userName}/assets/{assetId}")
    @PreAuthorize("@adminAuthorizationService.isCurrentAdmin(authentication, #userName)")
    public ResponseEntity<String> delete(
            @PathVariable String userName,
            @PathVariable Long assetId) {

        adminAssetService.delete(userName, assetId);
        return ResponseEntity.ok("Asset deleted successfully.");
    }
}
