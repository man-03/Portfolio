package portfolio.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import portfolio.dto.AdminAssetResponseDTO;
import portfolio.model.Admin;
import portfolio.model.AdminAsset;
import portfolio.repository.AdminAssetRepository;
import portfolio.repository.AdminRepository;

@Service
public class AdminAssetService {

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "application/pdf"
    );

    private final AdminAssetRepository adminAssetRepository;
    private final AdminRepository adminRepository;

    public AdminAssetService(
            AdminAssetRepository adminAssetRepository,
            AdminRepository adminRepository) {
        this.adminAssetRepository = adminAssetRepository;
        this.adminRepository = adminRepository;
    }

    public Admin resolveAdmin(String userName) {
        return adminRepository.findByAdminAuth_AdminUser(userName)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
    }

    @Transactional
    public AdminAssetResponseDTO upload(String userName, MultipartFile file) throws IOException {
        Admin admin = resolveAdmin(userName);
        validateFile(file);

        AdminAsset asset = new AdminAsset();
        asset.setAdmin(admin);
        asset.setFileName(file.getOriginalFilename());
        asset.setContentType(file.getContentType());
        asset.setFileSize(file.getSize());
        asset.setFileData(file.getBytes());
        asset.setCreatedAt(LocalDateTime.now());

        return mapToResponse(adminAssetRepository.save(asset));
    }

    @Transactional
    public List<AdminAssetResponseDTO> uploadMany(String userName, MultipartFile[] files)
            throws IOException {
        if (files == null || files.length == 0) {
            throw new RuntimeException("At least one file is required");
        }

        List<AdminAssetResponseDTO> responses = new ArrayList<>();
        for (MultipartFile file : files) {
            responses.add(upload(userName, file));
        }
        return responses;
    }

    public AdminAssetResponseDTO getMeta(String userName, Long assetId) {
        return mapToResponse(getOwnedAsset(userName, assetId));
    }

    public AdminAsset getOwnedAsset(String userName, Long assetId) {
        Admin admin = resolveAdmin(userName);
        return adminAssetRepository.findByIdAndAdmin_Id(assetId, admin.getId())
                .orElseThrow(() -> new RuntimeException("Asset not found"));
    }

    @Transactional
    public void delete(String userName, Long assetId) {
        Admin admin = resolveAdmin(userName);
        AdminAsset asset = adminAssetRepository.findByIdAndAdmin_Id(assetId, admin.getId())
                .orElseThrow(() -> new RuntimeException("Asset not found"));

        if (Objects.equals(admin.getResumeAssetId(), assetId)) {
            admin.setResumeAssetId(null);
        }
        if (Objects.equals(admin.getProfileImageAssetId(), assetId)) {
            admin.setProfileImageAssetId(null);
        }
        adminRepository.save(admin);

        adminAssetRepository.delete(asset);
    }

    public void assertOwnedAssetIds(String userName, List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }

        Admin admin = resolveAdmin(userName);
        Set<Long> uniqueIds = new HashSet<>(ids);
        uniqueIds.remove(null);

        if (uniqueIds.isEmpty()) {
            return;
        }

        long ownedCount = adminAssetRepository.countByIdInAndAdmin_Id(uniqueIds, admin.getId());
        if (ownedCount != uniqueIds.size()) {
            throw new RuntimeException("One or more assets not found or not owned");
        }
    }

    public AdminAsset requireOwnedAsset(String userName, Long assetId) {
        if (assetId == null) {
            return null;
        }
        return getOwnedAsset(userName, assetId);
    }

    /** Resume may only reference an owned PDF asset. */
    public AdminAsset requireOwnedPdfAsset(String userName, Long assetId) {
        if (assetId == null) {
            return null;
        }
        AdminAsset asset = getOwnedAsset(userName, assetId);
        if (!"application/pdf".equalsIgnoreCase(asset.getContentType())) {
            throw new RuntimeException("Only PDF files are allowed");
        }
        return asset;
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("File is required");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new RuntimeException("File size must be 10MB or less");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new RuntimeException(
                    "Allowed content types: image/jpeg, image/png, image/webp, image/gif, application/pdf");
        }
    }

    private AdminAssetResponseDTO mapToResponse(AdminAsset asset) {
        return new AdminAssetResponseDTO(
                asset.getId(),
                asset.getFileName(),
                asset.getContentType(),
                asset.getFileSize(),
                asset.getCreatedAt()
        );
    }
}
