import { ApiError } from "@/lib/errors";
import { apiRequest, apiRequestBlob } from "@/services/api-client";
import type {
  Activity,
  ActivityRequest,
  AdminProfile,
  AdminProfileRequest,
  ApiResponse,
  AssetMeta,
  Contact,
  ContactRequest,
  Credential,
  CredentialRequest,
  Education,
  EducationRequest,
  Experience,
  ExperienceRequest,
  LinkItem,
  LinkRequest,
  Project,
  ProjectRequest,
  SkillsAggregate,
  SkillsRequest,
} from "@/types/portfolio";

function profilePath(userName: string) {
  return `/api/admin/${encodeURIComponent(userName)}`;
}

function collectionPath(userName: string, resource: string, id?: number) {
  const base = `/api/admin/${encodeURIComponent(userName)}/${resource}`;
  return id === undefined ? base : `${base}/${id}`;
}

/** Profile PUT body that preserves existing fields while updating asset refs. */
function profileRequestFrom(
  profile: AdminProfile,
  patch: Partial<Pick<AdminProfileRequest, "profileImageAssetId" | "resumeAssetId">> = {},
): AdminProfileRequest {
  const address = profile.adminAddressResponseDTO;
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    dateOfBirth: profile.dateOfBirth,
    pronoun: profile.pronoun,
    currentPosition: profile.currentPosition,
    myQuote: profile.myQuote,
    headLine: profile.headLine,
    about: profile.about,
    profileImageAssetId:
      patch.profileImageAssetId !== undefined ? patch.profileImageAssetId : profile.profileImageAssetId,
    resumeAssetId: patch.resumeAssetId !== undefined ? patch.resumeAssetId : profile.resumeAssetId,
    adminAddressRequestDTO: address
      ? {
          address: address.address,
          country: address.country,
          state: address.state,
          city: address.city,
          zip: address.zip,
        }
      : null,
  };
}

export const adminApi = {
  getProfile(userName: string) {
    return apiRequest<AdminProfile>(profilePath(userName), { auth: true });
  },
  createProfile(userName: string, body: AdminProfileRequest) {
    return apiRequest<ApiResponse>(profilePath(userName), { method: "POST", auth: true, body });
  },
  updateProfile(userName: string, body: AdminProfileRequest) {
    return apiRequest<ApiResponse>(profilePath(userName), { method: "PUT", auth: true, body });
  },
  deleteProfile(userName: string) {
    return apiRequest<ApiResponse>(profilePath(userName), { method: "DELETE", auth: true });
  },
  getSkills(userName: string) {
    return apiRequest<SkillsAggregate>(collectionPath(userName, "skills"), { auth: true });
  },
  createSkills(userName: string, body: SkillsRequest) {
    return apiRequest<SkillsAggregate>(collectionPath(userName, "skills"), {
      method: "POST",
      auth: true,
      body,
    });
  },
  updateSkills(userName: string, body: SkillsRequest) {
    return apiRequest<SkillsAggregate>(collectionPath(userName, "skills"), {
      method: "PUT",
      auth: true,
      body,
    });
  },
  listProjects(userName: string) {
    return apiRequest<Project[]>(collectionPath(userName, "project"), { auth: true });
  },
  createProject(userName: string, body: ProjectRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "project"), { method: "POST", auth: true, body });
  },
  updateProject(userName: string, id: number, body: ProjectRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "project", id), { method: "PUT", auth: true, body });
  },
  deleteProject(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "project", id), { method: "DELETE", auth: true });
  },
  listEducation(userName: string) {
    return apiRequest<Education[]>(collectionPath(userName, "education"), { auth: true });
  },
  createEducation(userName: string, body: EducationRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "education"), { method: "POST", auth: true, body });
  },
  updateEducation(userName: string, id: number, body: EducationRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "education", id), { method: "PUT", auth: true, body });
  },
  deleteEducation(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "education", id), { method: "DELETE", auth: true });
  },
  listExperience(userName: string) {
    return apiRequest<Experience[]>(collectionPath(userName, "experience"), { auth: true });
  },
  createExperience(userName: string, body: ExperienceRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "experience"), { method: "POST", auth: true, body });
  },
  updateExperience(userName: string, id: number, body: ExperienceRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "experience", id), {
      method: "PUT",
      auth: true,
      body,
    });
  },
  deleteExperience(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "experience", id), { method: "DELETE", auth: true });
  },
  listCredentials(userName: string) {
    return apiRequest<Credential[]>(collectionPath(userName, "credential"), { auth: true });
  },
  createCredential(userName: string, body: CredentialRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "credential"), { method: "POST", auth: true, body });
  },
  updateCredential(userName: string, id: number, body: CredentialRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "credential", id), { method: "PUT", auth: true, body });
  },
  deleteCredential(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "credential", id), { method: "DELETE", auth: true });
  },
  listLinks(userName: string) {
    return apiRequest<LinkItem[]>(collectionPath(userName, "link"), { auth: true });
  },
  createLink(userName: string, body: LinkRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "link"), { method: "POST", auth: true, body });
  },
  updateLink(userName: string, id: number, body: LinkRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "link", id), { method: "PUT", auth: true, body });
  },
  deleteLink(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "link", id), { method: "DELETE", auth: true });
  },
  listActivities(userName: string) {
    return apiRequest<Activity[]>(collectionPath(userName, "activity"), { auth: true });
  },
  createActivity(userName: string, body: ActivityRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "activity"), { method: "POST", auth: true, body });
  },
  updateActivity(userName: string, id: number, body: ActivityRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "activity", id), { method: "PUT", auth: true, body });
  },
  deleteActivity(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "activity", id), { method: "DELETE", auth: true });
  },
  getContact(userName: string) {
    return apiRequest<Contact>(collectionPath(userName, "contact"), { auth: true });
  },
  createContact(userName: string, body: ContactRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "contact"), { method: "POST", auth: true, body });
  },
  updateContact(userName: string, id: number, body: ContactRequest) {
    return apiRequest<ApiResponse>(collectionPath(userName, "contact", id), { method: "PUT", auth: true, body });
  },
  deleteContact(userName: string, id: number) {
    return apiRequest<ApiResponse>(collectionPath(userName, "contact", id), { method: "DELETE", auth: true });
  },
  /** Resume meta via profile.resumeAssetId + shared asset API (no dedicated resume endpoints). */
  async getResume(userName: string) {
    const profile = await adminApi.getProfile(userName);
    if (profile.resumeAssetId == null) {
      throw new ApiError("Resume not found", 400);
    }
    return adminApi.getAssetMeta(userName, profile.resumeAssetId);
  },
  async uploadResume(userName: string, file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      throw new ApiError("Only PDF files are allowed", 400);
    }
    const profile = await adminApi.getProfile(userName);
    const uploaded = await adminApi.uploadAsset(userName, file);
    await adminApi.updateProfile(userName, profileRequestFrom(profile, { resumeAssetId: uploaded.id }));
    return uploaded;
  },
  async replaceResume(userName: string, _id: number, file: File) {
    return adminApi.uploadResume(userName, file);
  },
  deleteResume(userName: string, id: number) {
    return adminApi.deleteAsset(userName, id);
  },
  viewResume(userName: string, id: number) {
    return adminApi.viewAsset(userName, id);
  },
  uploadAsset(userName: string, file: File) {
    const formData = new FormData();
    formData.set("file", file);
    return apiRequest<AssetMeta>(collectionPath(userName, "assets"), {
      method: "POST",
      auth: true,
      formData,
    });
  },
  uploadAssets(userName: string, files: File[]) {
    const formData = new FormData();
    for (const file of files) formData.append("files", file);
    return apiRequest<AssetMeta[]>(`${collectionPath(userName, "assets")}/batch`, {
      method: "POST",
      auth: true,
      formData,
    });
  },
  getAssetMeta(userName: string, assetId: number) {
    return apiRequest<AssetMeta>(collectionPath(userName, "assets", assetId), { auth: true });
  },
  viewAsset(userName: string, assetId: number) {
    return apiRequestBlob(`${collectionPath(userName, "assets", assetId)}/file`, { auth: true });
  },
  deleteAsset(userName: string, assetId: number) {
    return apiRequest<string>(collectionPath(userName, "assets", assetId), { method: "DELETE", auth: true });
  },
};
