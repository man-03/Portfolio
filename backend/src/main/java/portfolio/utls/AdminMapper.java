package portfolio.utls;

import java.beans.PropertyDescriptor;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.BeanWrapper;
import org.springframework.beans.BeanWrapperImpl;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import portfolio.dto.*;
import portfolio.model.*;

@Component
public class AdminMapper {

	private final ObjectMapper objectMapper;

    public AdminMapper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }
    
	//Admin
    public Admin convertDTOToAdmin(AdminRequestDTO dto) {

        Admin admin = new Admin();

        admin.setFirstName(dto.getFirstName());
        admin.setLastName(dto.getLastName());
        admin.setDateOfBirth(dto.getDateOfBirth());
        admin.setPronoun(dto.getPronoun());
        admin.setCurrentPosition(dto.getCurrentPosition());
        admin.setMyQuote(dto.getMyQuote());
        admin.setHeadLine(dto.getHeadLine());
        admin.setAbout(dto.getAbout());
        admin.setProfileImageAssetId(dto.getProfileImageAssetId());
        admin.setResumeAssetId(dto.getResumeAssetId());

        return admin;
    }

    public AdminResponseDTO convertAdminToDTO(Admin admin, AdminAddressResponseDTO adminAddressResponseDTO) {

        AdminResponseDTO dto = new AdminResponseDTO();

        dto.setId(admin.getId());
        dto.setFirstName(admin.getFirstName());
        dto.setLastName(admin.getLastName());
        dto.setDateOfBirth(admin.getDateOfBirth());
        dto.setPronoun(admin.getPronoun());
        dto.setCurrentPosition(admin.getCurrentPosition());
        dto.setMyQuote(admin.getMyQuote());
        dto.setHeadLine(admin.getHeadLine());
        dto.setAbout(admin.getAbout());
        dto.setProfileImageAssetId(admin.getProfileImageAssetId());
        dto.setResumeAssetId(admin.getResumeAssetId());
        dto.setAdminAddressResponseDTO(adminAddressResponseDTO);

        return dto;
    }

    public void updateAdmin(AdminRequestDTO dto, Admin admin) {

        if (dto.getFirstName() != null) {
            admin.setFirstName(dto.getFirstName());
        }

        if (dto.getLastName() != null) {
            admin.setLastName(dto.getLastName());
        }

        if (dto.getDateOfBirth() != null) {
            admin.setDateOfBirth(dto.getDateOfBirth());
        }

        if (dto.getPronoun() != null) {
            admin.setPronoun(dto.getPronoun());
        }

        if (dto.getCurrentPosition() != null) {
            admin.setCurrentPosition(dto.getCurrentPosition());
        }

        if (dto.getMyQuote() != null) {
            admin.setMyQuote(dto.getMyQuote());
        }

        if (dto.getHeadLine() != null) {
            admin.setHeadLine(dto.getHeadLine());
        }

        if (dto.getAbout() != null) {
            admin.setAbout(dto.getAbout());
        }
        
        // Always apply asset refs so the client can clear them with null.
        admin.setProfileImageAssetId(dto.getProfileImageAssetId());
        admin.setResumeAssetId(dto.getResumeAssetId());
    }
    
    public AdminAddress convertDTOToAddress(AdminAddressRequestDTO adminAddressRequestDTO) {
    	
    	AdminAddress adminAddress = new AdminAddress();
    	
    	adminAddress.setAddress(adminAddressRequestDTO.getAddress());
    	adminAddress.setCountry(adminAddressRequestDTO.getCountry());
    	adminAddress.setState(adminAddressRequestDTO.getState());
    	adminAddress.setCity(adminAddressRequestDTO.getCity());
    	adminAddress.setZip(adminAddressRequestDTO.getZip());
    	
    	return adminAddress;
    }
    
    public AdminAddressResponseDTO convertAddressToDTO(AdminAddress adminAddress) {

        AdminAddressResponseDTO dto = new AdminAddressResponseDTO();

        dto.setId(adminAddress.getId());
        dto.setAddress(adminAddress.getAddress());
        dto.setCountry(adminAddress.getCountry());
        dto.setState(adminAddress.getState());
        dto.setCity(adminAddress.getCity());
        dto.setZip(adminAddress.getZip());

        return dto;
    }
    
    public void updateAddress(AdminAddressRequestDTO dto, AdminAddress adminAddress) {

		if (dto.getAddress() != null) {
		adminAddress.setAddress(dto.getAddress());
		}
		
		if (dto.getCountry() != null) {
		adminAddress.setCountry(dto.getCountry());
		}
		
		if (dto.getState() != null) {
		adminAddress.setState(dto.getState());
		}
		
		if (dto.getCity() != null) {
		adminAddress.setCity(dto.getCity());
		}
		
		if (dto.getZip() != null) {
		adminAddress.setZip(dto.getZip());
		}
	}
    
    
    public AdminExperience convertDTOToAdminExperience(AdminExperienceRequestDTO dto) {

        AdminExperience experience = new AdminExperience();

        experience.setTitle(dto.getTitle());
        experience.setEmploymentType(dto.getEmploymentType());
        experience.setCompany(dto.getCompany());
        experience.setStartMonth(dto.getStartMonth());
        experience.setStartYear(dto.getStartYear());
        experience.setEndMonth(dto.getEndMonth());
        experience.setEndYear(dto.getEndYear());
        experience.setCurrentlyWorking(dto.getCurrentlyWorking());
        experience.setLocation(dto.getLocation());
        experience.setDescription(dto.getDescription());
        experience.setCompanyLogoAssetId(dto.getCompanyLogoAssetId());

        return experience;
    }
    
    public AdminExperienceResponseDTO convertAdminExperienceToDTO(AdminExperience experience) {

        AdminExperienceResponseDTO dto = new AdminExperienceResponseDTO();

        dto.setId(experience.getId());
        dto.setTitle(experience.getTitle());
        dto.setEmploymentType(experience.getEmploymentType());
        dto.setCompany(experience.getCompany());
        dto.setStartMonth(experience.getStartMonth());
        dto.setStartYear(experience.getStartYear());
        dto.setEndMonth(experience.getEndMonth());
        dto.setEndYear(experience.getEndYear());
        dto.setCurrentlyWorking(experience.getCurrentlyWorking());
        dto.setLocation(experience.getLocation());
        dto.setDescription(experience.getDescription());
        dto.setCompanyLogoAssetId(experience.getCompanyLogoAssetId());

        return dto;
    }
    
    public AdminEducation convertDTOToAdminEducation(AdminEducationRequestDTO dto) {

        AdminEducation education = new AdminEducation();

        education.setDegree(dto.getDegree());
        education.setSchool(dto.getSchool());
        education.setUniversity(dto.getUniversity());
        education.setFieldOfStudy(dto.getFieldOfStudy());
        education.setStartMonth(dto.getStartMonth());
        education.setStartYear(dto.getStartYear());
        education.setEndMonth(dto.getEndMonth());
        education.setEndYear(dto.getEndYear());
        education.setGrade(dto.getGrade());
        education.setDescription(dto.getDescription());
        education.setSkills(dto.getSkills());
        education.setActivities(dto.getActivities());
        education.setSchoolLogoAssetId(dto.getSchoolLogoAssetId());

        return education;
    }
    
    public AdminEducationResponseDTO convertAdminEducationToDTO(AdminEducation education) {

        AdminEducationResponseDTO dto = new AdminEducationResponseDTO();

        dto.setId(education.getId());
        dto.setDegree(education.getDegree());
        dto.setSchool(education.getSchool());
        dto.setUniversity(education.getUniversity());
        dto.setFieldOfStudy(education.getFieldOfStudy());
        dto.setStartMonth(education.getStartMonth());
        dto.setStartYear(education.getStartYear());
        dto.setEndMonth(education.getEndMonth());
        dto.setEndYear(education.getEndYear());
        dto.setGrade(education.getGrade());
        dto.setDescription(education.getDescription());
        dto.setSkills(education.getSkills());
        dto.setActivities(education.getActivities());
        dto.setSchoolLogoAssetId(education.getSchoolLogoAssetId());

        return dto;
    }
    
    public AdminProject convertDTOToAdminProject(AdminProjectRequestDTO dto) {

        AdminProject project = new AdminProject();

        project.setTitle(dto.getTitle());
        project.setProjectDescription(dto.getProjectDescription());
        project.setRolesAndResponsibilities(dto.getRolesAndResponsibilities());
        project.setStartMonth(dto.getStartMonth());
        project.setStartYear(dto.getStartYear());
        project.setEndMonth(dto.getEndMonth());
        project.setEndYear(dto.getEndYear());
        project.setTechStack(dto.getTechStack());
        project.setMediaAssetIds(dto.getMediaAssetIds());

        return project;
    }
    
    public AdminProjectResponseDTO convertAdminProjectToDTO(AdminProject project) {

        AdminProjectResponseDTO dto = new AdminProjectResponseDTO();

        dto.setId(project.getId());
        dto.setTitle(project.getTitle());
        dto.setProjectDescription(project.getProjectDescription());
        dto.setRolesAndResponsibilities(project.getRolesAndResponsibilities());
        dto.setStartMonth(project.getStartMonth());
        dto.setStartYear(project.getStartYear());
        dto.setEndMonth(project.getEndMonth());
        dto.setEndYear(project.getEndYear());
        dto.setTechStack(project.getTechStack());
        dto.setMediaAssetIds(project.getMediaAssetIds());

        return dto;
    }
    
    public LicenseAndCertification convertDTOToLicenseAndCertification(
            LicenseAndCertificationRequestDTO dto) {

        LicenseAndCertification landc = new LicenseAndCertification();

        landc.setName(dto.getName());
        landc.setIssuingOrganisation(dto.getIssuingOrganisation());
        landc.setStartMonth(dto.getStartMonth());
        landc.setStartYear(dto.getStartYear());
        landc.setEndMonth(dto.getEndMonth());
        landc.setEndYear(dto.getEndYear());
        landc.setCredentialId(dto.getCredentialId());
        landc.setCertificateAssetId(dto.getCertificateAssetId());
        landc.setOrgLogoAssetId(dto.getOrgLogoAssetId());

        return landc;
    }
    
    public LicenseAndCertificationResponseDTO convertLicenseAndCertificationToDTO(
            LicenseAndCertification landc) {

        LicenseAndCertificationResponseDTO dto =
                new LicenseAndCertificationResponseDTO();

        dto.setId(landc.getId());
        dto.setName(landc.getName());
        dto.setIssuingOrganisation(landc.getIssuingOrganisation());
        dto.setStartMonth(landc.getStartMonth());
        dto.setStartYear(landc.getStartYear());
        dto.setEndMonth(landc.getEndMonth());
        dto.setEndYear(landc.getEndYear());
        dto.setCredentialId(landc.getCredentialId());
        dto.setCertificateAssetId(landc.getCertificateAssetId());
        dto.setOrgLogoAssetId(landc.getOrgLogoAssetId());

        return dto;
    }
    
    public AdminActivity convertDTOToAdminActivity(AdminActivityRequestDTO dto) {
    	
    	AdminActivity activity = new AdminActivity();
    	
    	activity.setActivityDescription(dto.getActivityDescription());
    	activity.setMediaAssetIds(dto.getMediaAssetIds());
    	
    	return activity;
    }
    
    public AdminActivityResponseDTO convertAdminActivityToDTO(AdminActivity activity) {
    	
    	AdminActivityResponseDTO dto = new AdminActivityResponseDTO();
    	
    	dto.setId(activity.getId());
    	dto.setActivityDescription(activity.getActivityDescription());
    	dto.setMediaAssetIds(activity.getMediaAssetIds());
    	
    	return dto;
    }
    
    public void updateAdminActivity(Map<String, Object> requestBody, AdminActivity activity) {
    	
    	requestBody.forEach((key, value) -> {		
    		switch(key) {
    		case"activityDescription":
    			activity.setActivityDescription((String)value);
    			break;
    		case"mediaAssetIds":
                if (value == null) {
                    activity.setMediaAssetIds(new ArrayList<>());
                } else if (value instanceof List<?> list) {
                    List<Long> ids = new ArrayList<>();
                    for (Object item : list) {
                        if (item instanceof Number number) {
                            ids.add(number.longValue());
                        }
                    }
                    activity.setMediaAssetIds(ids);
                }
				break;
			default:
				break;
    		}
    	});
    }
    
    public AdminContact convertDTOToAdminContact(AdminContactRequestDTO dto) {
    	
    	AdminContact contact = new AdminContact();
    	
    	contact.setEmail(dto.getEmail());
    	contact.setPhone(dto.getPhone());
    	
    	return contact;
    }
    
    public AdminContactResponseDTO convertAdminContactToDTO(AdminContact contact) {
    	
    	AdminContactResponseDTO dto = new AdminContactResponseDTO();
    	
    	dto.setId(contact.getId());
    	dto.setEmail(contact.getEmail());
    	dto.setPhone(contact.getPhone());
    	
    	return dto;
    }
    
    public void updateAdminContact(AdminContactRequestDTO adminContactRequestDTO, AdminContact adminContact) {
    	
    	BeanWrapper source = new BeanWrapperImpl(adminContactRequestDTO);
    	BeanWrapper target = new BeanWrapperImpl(adminContact);
    	
    	for(PropertyDescriptor pd: source.getPropertyDescriptors()) {
    		
    		String property = pd.getName();
    		
    		if("class".equals(property)) {
    			continue;
    		}
    		
    		Object value = source.getPropertyValue(property);
    		
    		if(value != null && target.isWritableProperty(property)) {
    			target.setPropertyValue(property, value);
    		}
    	}
    }
    
    public AdminLink convertDTOToAdminLink(AdminLinkRequestDTO dto) {
    	
    	AdminLink link = new AdminLink();
    	
    	link.setPlatformLogoAssetId(dto.getPlatformLogoAssetId());
    	link.setUrl(dto.getUrl());
    	
    	return link;
    }
    
	public AdminLinkResponseDTO convertAdminLinkToDTO(AdminLink link) {
	    	
    	AdminLinkResponseDTO dto = new AdminLinkResponseDTO();
    	
    	dto.setId(link.getId());
    	dto.setPlatformLogoAssetId(link.getPlatformLogoAssetId());
    	dto.setUrl(link.getUrl());
    	
    	return dto;
	}
	
	public void updateAdminLink(Map<String, Object> requestBody, AdminLink link) {
		
		BeanWrapper beanWrapper = new BeanWrapperImpl(link);
		
		requestBody.forEach((key, value) -> {
			if(beanWrapper.isWritableProperty(key)) {
				beanWrapper.setPropertyValue(key, value);
			}
		});
	}

    public AdminSkillsCategory convertDTOToAdminSkillsCategory(AdminSkillsCategoryRequestDTO dto) {
		
		AdminSkillsCategory category = new AdminSkillsCategory();
		category.setCategory(dto.getCategory());
		
		return category;	
	}
	
	public AdminSkillsCategoryResponseDTO convertAdminSkillsCategoryToDTO(AdminSkillsCategory category) {
			
		AdminSkillsCategoryResponseDTO dto = new AdminSkillsCategoryResponseDTO();
		dto.setId(category.getId());
		dto.setCategory(category.getCategory());
		
		return dto;
	}
	
	public void updateAdminSkillsCategory(AdminSkillsCategoryRequestDTO dto, AdminSkillsCategory category) throws JsonProcessingException {

	    objectMapper.updateValue(category, dto);
	}
	
	public AdminSkill convertDTOToAdminSkill(
	        AdminSkillRequestDTO dto) {

	    AdminSkill skill = new AdminSkill();
	    skill.setSkill(dto.getSkill());
	    
	    return skill;
	}
	
	public AdminSkillResponseDTO convertAdminSkillToDTO(
	        AdminSkill skill) {

	    AdminSkillResponseDTO dto = new AdminSkillResponseDTO();
	    
	    if (skill.getAdminSkillsCategory() != null) {
	        dto.setCategoryId(skill.getAdminSkillsCategory().getId());
	    }
	    dto.setId(skill.getId());
	    dto.setSkill(skill.getSkill());
	    
	    return dto;
	}
	
	public void updateAdminSkill(Map<String, Object> requestBody, AdminSkill skill) throws JsonProcessingException {

	    objectMapper.updateValue(skill, requestBody);
	}

    public AdminPortfolioSettingsResponseDTO convertSettingsToDTO(
            AdminPortfolioSettings settings) {

        AdminPortfolioSettingsResponseDTO dto =
                new AdminPortfolioSettingsResponseDTO();

        dto.setTheme(settings.getTheme().name());
        dto.setAccentPalette(settings.getAccentPalette());
        dto.setSectionVisibility(settings.getSectionVisibility());
        dto.setSectionOrder(settings.getSectionOrder());
        dto.setUpdatedAt(settings.getUpdatedAt());

        return dto;
    }
}
