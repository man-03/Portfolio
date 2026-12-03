import type { PortfolioSettingsResponse } from "@/types/settings";

export type ApiResponse = {
  success: string;
  message: string;
};

export type LoginResponse = {
  token: string;
  userName: string;
};

export type Address = {
  id?: number;
  address: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  zip: string | null;
};

export type AddressRequest = {
  address: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  zip: string | null;
};

export type AssetMeta = {
  id: number;
  fileName: string | null;
  contentType: string | null;
  fileSize: number | null;
  createdAt?: string | number[] | null;
  uploadedAt?: string | number[] | null;
};

export type AdminProfile = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null;
  pronoun: string | null;
  currentPosition: string | null;
  myQuote: string | null;
  headLine: string | null;
  about: string | null;
  profileImageAssetId: number | null;
  resumeAssetId: number | null;
  adminAddressResponseDTO: Address | null;
};

export type AdminProfileRequest = {
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null;
  pronoun: string | null;
  currentPosition: string | null;
  myQuote: string | null;
  headLine: string | null;
  about: string | null;
  profileImageAssetId: number | null;
  resumeAssetId?: number | null;
  adminAddressRequestDTO: AddressRequest | null;
};

export type Contact = {
  id: number;
  email: string | null;
  phone: string | null;
};

export type ContactRequest = {
  email: string | null;
  phone: string | null;
};

export type ContactFormRequest = {
  name: string;
  email: string;
  message: string;
};

export type LinkItem = {
  id: number;
  platformLogoAssetId: number | null;
  url: string | null;
};

export type LinkRequest = {
  platformLogoAssetId: number | null;
  url: string | null;
};

export type Experience = {
  id: number;
  title: string | null;
  employmentType: string | null;
  company: string | null;
  startMonth: number | null;
  startYear: number | null;
  endMonth: number | null;
  endYear: number | null;
  currentlyWorking: boolean | null;
  location: string | null;
  description: string | null;
  companyLogoAssetId: number | null;
};

export type ExperienceRequest = Omit<Experience, "id">;

export type Project = {
  id: number;
  title: string | null;
  projectDescription: string | null;
  rolesAndResponsibilities: string | null;
  startMonth: number | null;
  startYear: number | null;
  endMonth: number | null;
  endYear: number | null;
  techStack: string | null;
  mediaAssetIds: number[] | null;
};

export type ProjectRequest = Omit<Project, "id"> & {
  mediaAssetIds: number[] | null;
};

export type Education = {
  id: number;
  degree: string | null;
  school: string | null;
  university: string | null;
  fieldOfStudy: string | null;
  startMonth: number | null;
  startYear: number | null;
  endMonth: number | null;
  endYear: number | null;
  grade: string | null;
  description: string | null;
  skills: string | null;
  activities: string | null;
  schoolLogoAssetId: number | null;
};

export type EducationRequest = Omit<Education, "id">;

export type Credential = {
  id: number;
  name: string | null;
  issuingOrganisation: string | null;
  startMonth: number | null;
  startYear: number | null;
  endMonth: number | null;
  endYear: number | null;
  credentialId: string | null;
  certificateAssetId: number | null;
  orgLogoAssetId: number | null;
};

export type CredentialRequest = Omit<Credential, "id">;

export type Skill = {
  id: number;
  skill: string | null;
  categoryId: number | null;
};

export type SkillCategory = {
  id: number;
  category: string | null;
  skills: Skill[] | null;
};

export type SkillsAggregate = {
  categories: SkillCategory[] | null;
};

export type SkillRequest = {
  id?: number;
  skill: string | null;
};

export type SkillCategoryRequest = {
  id?: number;
  category: string | null;
  skills: SkillRequest[] | null;
};

export type SkillsRequest = {
  categories: SkillCategoryRequest[];
};

export type Activity = {
  id: number;
  activityDescription: string | null;
  mediaAssetIds: number[] | null;
};

export type ActivityRequest = {
  activityDescription: string | null;
  mediaAssetIds: number[] | null;
};

/** Resume meta — id is the underlying asset id after V5. */
export type ResumeMeta = AssetMeta;

export type Portfolio = {
  admin: AdminProfile;
  contact: Contact | null;
  link: LinkItem[] | null;
  experience: Experience[] | null;
  project: Project[] | null;
  education: Education[] | null;
  licenseAndCertification: Credential[] | null;
  skills: SkillsAggregate | null;
  activity: Activity[] | null;
  resume: ResumeMeta | null;
  /** Public layout config from POST /api/public/{userName}. Theme here is ignored for visitors. */
  settings?: PortfolioSettingsResponse | null;
};
