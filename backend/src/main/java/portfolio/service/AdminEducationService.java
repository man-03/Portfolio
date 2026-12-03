package portfolio.service;

import java.util.List;

import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import portfolio.dto.AdminEducationRequestDTO;
import portfolio.dto.AdminEducationResponseDTO;
import portfolio.model.Admin;
import portfolio.model.AdminEducation;
import portfolio.repository.AdminEducationRepository;
import portfolio.repository.AdminRepository;
import portfolio.utls.AdminMapper;
import portfolio.utls.ApiResponse;
import portfolio.utls.EducationUpdateMapper;

@Service
public class AdminEducationService {

	private final AdminEducationRepository adminEducationRepository;
	private final AdminRepository adminRepository;
	private final AdminMapper adminMapper;
	private final EducationUpdateMapper educationUpdateMapper;
	private final AdminAssetService adminAssetService;

	public AdminEducationService(AdminEducationRepository adminEducationRepository, AdminRepository adminRepository, AdminMapper adminMapper, EducationUpdateMapper educationUpdateMapper, AdminAssetService adminAssetService) {
		this.adminEducationRepository = adminEducationRepository;
		this.adminRepository = adminRepository;
		this.adminMapper = adminMapper;
		this.educationUpdateMapper=  educationUpdateMapper;
		this.adminAssetService = adminAssetService;
	}

	public ApiResponse createEducation(String userName, AdminEducationRequestDTO adminEducationRequestDTO) {
		adminAssetService.requireOwnedAsset(userName, adminEducationRequestDTO.getSchoolLogoAssetId());
		AdminEducation education = adminMapper.convertDTOToAdminEducation(adminEducationRequestDTO);
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		education.setAdmin(admin);
		adminEducationRepository.save(education);
		return new ApiResponse("Success", "Education Saved Successfully");
	}

	public List<AdminEducationResponseDTO> getEducation(String userName) {
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		List<AdminEducation> education = adminEducationRepository.findByAdmin_Id(admin.getId());
		return education.stream()
				.map(adminMapper::convertAdminEducationToDTO).toList();
	}

	// Existing entity is fetched as a managed entity.
	// @Transactional enables Hibernate Dirty Checking, so any modifications
	// made to the entity are automatically synchronized with the database
	// when the transaction commits. Explicit repository.save() is not required.
	@Transactional
	public ApiResponse updateEducation(String userName, Long educationId, AdminEducationRequestDTO adminEducationRequestDTO) {
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		AdminEducation education = adminEducationRepository.findByIdAndAdmin_Id(educationId, admin.getId())
				.orElseThrow(() -> new RuntimeException("Education Not Found"));
		adminAssetService.requireOwnedAsset(userName, adminEducationRequestDTO.getSchoolLogoAssetId());
		educationUpdateMapper.updateEducation(adminEducationRequestDTO, education);
		return new ApiResponse("Success", "Education Updated Successfully");
	}

	@Transactional
	public ApiResponse deleteEducation(String userName, Long educationId) {
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		AdminEducation education = adminEducationRepository.findByIdAndAdmin_Id(educationId, admin.getId())
				.orElseThrow(() -> new RuntimeException("Education Not Found"));
		adminEducationRepository.delete(education);
		return new ApiResponse("Success", "Education Deleted Successfully");
	}


}
