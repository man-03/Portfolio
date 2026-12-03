package portfolio.service;

import java.util.List;

import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import portfolio.dto.AdminProjectRequestDTO;
import portfolio.dto.AdminProjectResponseDTO;
import portfolio.model.Admin;
import portfolio.model.AdminProject;
import portfolio.repository.AdminProjectRepository;
import portfolio.repository.AdminRepository;
import portfolio.utls.AdminMapper;
import portfolio.utls.ApiResponse;
import portfolio.utls.ProjectUpdateMapper;

@Service
public class AdminProjectService {

	private final AdminProjectRepository adminProjectRepository;
	private final AdminRepository adminRepository;
	private final AdminMapper adminMapper;
	private final ProjectUpdateMapper projectUpdateMapper;
	private final AdminAssetService adminAssetService;

	public AdminProjectService(AdminProjectRepository adminProjectRepository, AdminRepository adminRepository, AdminMapper adminMapper, ProjectUpdateMapper projectUpdateMapper, AdminAssetService adminAssetService) {
		this.adminProjectRepository = adminProjectRepository;
		this.adminRepository = adminRepository;
		this.adminMapper = adminMapper;
		this.projectUpdateMapper = projectUpdateMapper;
		this.adminAssetService = adminAssetService;
	}

	@Transactional
	public ApiResponse createProject(AdminProjectRequestDTO adminProjectRequestDTO, String userName) {
		if (adminProjectRequestDTO.getMediaAssetIds() == null) {
			adminProjectRequestDTO.setMediaAssetIds(List.of());
		}
		adminAssetService.assertOwnedAssetIds(userName, adminProjectRequestDTO.getMediaAssetIds());
		AdminProject project = adminMapper.convertDTOToAdminProject(adminProjectRequestDTO);
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		project.setAdmin(admin);
		adminProjectRepository.save(project);
		return new ApiResponse("Success", "Project Saved Successfully");
	}

	public List<AdminProjectResponseDTO> getProject(String userName) {
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		List<AdminProject> project = adminProjectRepository.findByAdmin_Id(admin.getId());
		return project.stream()
				.map(adminMapper::convertAdminProjectToDTO)
				.toList();
	}

	@Transactional
	public ApiResponse updateProject(String userName, Long projectId, AdminProjectRequestDTO adminProjectRequestDTO) {
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		AdminProject project = adminProjectRepository.findByIdAndAdmin_Id(projectId, admin.getId())
				.orElseThrow(() -> new RuntimeException("Project Not Found"));
		if (adminProjectRequestDTO.getMediaAssetIds() == null) {
			adminProjectRequestDTO.setMediaAssetIds(List.of());
		}
		adminAssetService.assertOwnedAssetIds(userName, adminProjectRequestDTO.getMediaAssetIds());
		projectUpdateMapper.updateProject(adminProjectRequestDTO, project);
		adminProjectRepository.save(project);
		return new ApiResponse("Success", "Project Updated Successfully");
	}

	@Transactional
	public ApiResponse deleteProject(String userName, Long projectId) {
		Admin admin = adminRepository.findByAdminAuth_AdminUser(userName)
				.orElseThrow(() -> new RuntimeException("Admin Not Found"));
		AdminProject project = adminProjectRepository.findByIdAndAdmin_Id(projectId, admin.getId())
				.orElseThrow(() -> new RuntimeException("Project Not Found"));
		adminProjectRepository.delete(project);
		return new ApiResponse("Success", "Project Deleted Successfully");
	}
}
