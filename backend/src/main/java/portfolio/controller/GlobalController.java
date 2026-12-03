package portfolio.controller;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import portfolio.dto.GlobalResponseDTO;
import portfolio.model.AdminAsset;
import portfolio.service.GlobalService;

@RestController
@RequestMapping("/api/public")
public class GlobalController {

    final private GlobalService globalService;

    public GlobalController(GlobalService globalService) {
        this.globalService = globalService;
    }

    @PostMapping("/{userName}")
    public ResponseEntity<GlobalResponseDTO> userOnLoad(@PathVariable String userName) {
        GlobalResponseDTO response = globalService.userOnLoad(userName);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /**
     * @param userName
     * @return
     */
    @GetMapping("/{userName}/resume")
    public ResponseEntity<ByteArrayResource> getResume(
            @PathVariable String userName) {

        AdminAsset asset =
                globalService.getResumeFile(userName);

        ByteArrayResource resource =
                new ByteArrayResource(asset.getFileData());

        return ResponseEntity.ok()
                .contentType(
                        MediaType.parseMediaType(
                                asset.getContentType()
                        )
                )
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" +
                                asset.getFileName() + "\""
                )
                .contentLength(asset.getFileSize())
                .body(resource);
    }

    @GetMapping("/{userName}/assets/{assetId}")
    public ResponseEntity<ByteArrayResource> getAsset(
            @PathVariable String userName,
            @PathVariable Long assetId) {

        AdminAsset asset = globalService.getPublicAsset(userName, assetId);
        ByteArrayResource resource = new ByteArrayResource(asset.getFileData());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(asset.getContentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + asset.getFileName() + "\"")
                .contentLength(asset.getFileSize())
                .body(resource);
    }
}
