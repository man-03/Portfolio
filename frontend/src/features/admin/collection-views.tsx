"use client";

import { ResourceManager, encodeAssetIds, type FieldConfig } from "@/components/admin/resource-manager";
import { useSession } from "@/hooks/use-session";
import { displayValue, flagValue, numberValue, textValue, validatePeriod, validateUrl, type FormValues } from "@/lib/forms";
import { formatPeriod, safeHttpUrl } from "@/lib/format";
import { adminApi } from "@/services/admin-api";
import type { Activity, Credential, Education, Experience, LinkItem, Project } from "@/types/portfolio";

const periodFields: FieldConfig[] = [
  { name: "startMonth", label: "Start month", type: "month" },
  { name: "startYear", label: "Start year", type: "year" },
  { name: "endMonth", label: "End month", type: "month" },
  { name: "endYear", label: "End year", type: "year" },
];

function periodValues(item: {
  startMonth: number | null;
  startYear: number | null;
  endMonth: number | null;
  endYear: number | null;
}): FormValues {
  return {
    startMonth: displayValue(item.startMonth),
    startYear: displayValue(item.startYear),
    endMonth: displayValue(item.endMonth),
    endYear: displayValue(item.endYear),
  };
}

function requireText(values: FormValues, name: string, label: string) {
  return textValue(values, name) ? null : `${label} is required.`;
}

function linkHost(url: string | null | undefined) {
  const href = safeHttpUrl(url);
  if (!href) return "Link";
  try {
    return new URL(href).host || "Link";
  } catch {
    return "Link";
  }
}

function assetIdsValue(values: FormValues, name: string): number[] | null {
  const raw = textValue(values, name);
  if (!raw) return null;
  const ids = raw
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((id) => Number.isInteger(id) && id > 0);
  return ids.length ? ids : null;
}

export function ProjectsView() {
  const session = useSession();
  if (!session) return null;
  return (
    <ResourceManager
      title="Projects"
      singular="project"
      description="Projects appear on the public portfolio only after they are saved here."
      userName={session.userName}
      load={adminApi.listProjects}
      create={adminApi.createProject}
      update={adminApi.updateProject}
      remove={adminApi.deleteProject}
      fields={[
        { name: "title", label: "Title", type: "text", required: true, span: "full" },
        ...periodFields,
        { name: "techStack", label: "Tech stack", type: "text", span: "full", hint: "Separate tools with commas." },
        { name: "projectDescription", label: "Description", type: "textarea" },
        { name: "rolesAndResponsibilities", label: "Roles and responsibilities", type: "textarea" },
        { name: "mediaAssetIds", label: "Project docs", type: "assets", span: "full" },
      ]}
      emptyValues={{
        title: "",
        startMonth: "",
        startYear: "",
        endMonth: "",
        endYear: "",
        techStack: "",
        projectDescription: "",
        rolesAndResponsibilities: "",
        mediaAssetIds: "",
      }}
      toForm={(item: Project) => ({
        title: displayValue(item.title),
        ...periodValues(item),
        techStack: displayValue(item.techStack),
        projectDescription: displayValue(item.projectDescription),
        rolesAndResponsibilities: displayValue(item.rolesAndResponsibilities),
        mediaAssetIds: encodeAssetIds(item.mediaAssetIds),
      })}
      fromForm={(values) => ({
        title: textValue(values, "title"),
        projectDescription: textValue(values, "projectDescription"),
        rolesAndResponsibilities: textValue(values, "rolesAndResponsibilities"),
        startMonth: numberValue(values, "startMonth"),
        startYear: numberValue(values, "startYear"),
        endMonth: numberValue(values, "endMonth"),
        endYear: numberValue(values, "endYear"),
        techStack: textValue(values, "techStack"),
        mediaAssetIds: assetIdsValue(values, "mediaAssetIds"),
      })}
      validate={(values) => requireText(values, "title", "Title") ?? validatePeriod(values)}
      renderSummary={(item) => (
        <>
          <h3>{item.title}</h3>
          <p className="muted">{formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear)}</p>
        </>
      )}
    />
  );
}

export function ExperienceView() {
  const session = useSession();
  if (!session) return null;
  return (
    <ResourceManager
      title="Experience"
      singular="role"
      description="Professional experience is listed in the order returned by the API."
      userName={session.userName}
      load={adminApi.listExperience}
      create={adminApi.createExperience}
      update={adminApi.updateExperience}
      remove={adminApi.deleteExperience}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "company", label: "Company", type: "text", required: true },
        { name: "employmentType", label: "Employment type", type: "text", list: "employment-types" },
        { name: "location", label: "Location", type: "text" },
        ...periodFields,
        { name: "currentlyWorking", label: "I currently work here", type: "checkbox" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "companyLogoAssetId", label: "Company logo", type: "asset", span: "full", accept: "image/jpeg,image/png,image/webp,image/gif" },
      ]}
      emptyValues={{
        title: "",
        company: "",
        employmentType: "",
        location: "",
        startMonth: "",
        startYear: "",
        endMonth: "",
        endYear: "",
        currentlyWorking: false,
        description: "",
        companyLogoAssetId: "",
      }}
      toForm={(item: Experience) => ({
        title: displayValue(item.title),
        company: displayValue(item.company),
        employmentType: displayValue(item.employmentType),
        location: displayValue(item.location),
        ...periodValues(item),
        currentlyWorking: Boolean(item.currentlyWorking),
        companyLogoAssetId: displayValue(item.companyLogoAssetId),
        description: displayValue(item.description),
      })}
      fromForm={(values) => ({
        title: textValue(values, "title"),
        employmentType: textValue(values, "employmentType"),
        company: textValue(values, "company"),
        startMonth: numberValue(values, "startMonth"),
        startYear: numberValue(values, "startYear"),
        endMonth: numberValue(values, "endMonth"),
        endYear: numberValue(values, "endYear"),
        currentlyWorking: flagValue(values, "currentlyWorking"),
        location: textValue(values, "location"),
        description: textValue(values, "description"),
        companyLogoAssetId: numberValue(values, "companyLogoAssetId"),
      })}
      validate={(values) =>
        requireText(values, "title", "Title") ??
        requireText(values, "company", "Company") ??
        validatePeriod(values)
      }
      renderSummary={(item) => (
        <>
          <h3>{item.title}</h3>
          <p className="muted">
            {[item.company, formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear, Boolean(item.currentlyWorking))]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </>
      )}
      extra={
        <datalist id="employment-types">
          <option value="Full-time" />
          <option value="Part-time" />
          <option value="Contract" />
          <option value="Internship" />
          <option value="Freelance" />
        </datalist>
      }
    />
  );
}

export function EducationView() {
  const session = useSession();
  if (!session) return null;
  return (
    <ResourceManager
      title="Education"
      singular="education record"
      description="Degrees, schools, and study details shown on the public portfolio."
      userName={session.userName}
      load={adminApi.listEducation}
      create={adminApi.createEducation}
      update={adminApi.updateEducation}
      remove={adminApi.deleteEducation}
      fields={[
        { name: "degree", label: "Degree", type: "text", required: true },
        { name: "fieldOfStudy", label: "Field of study", type: "text" },
        { name: "school", label: "School", type: "text" },
        { name: "university", label: "University", type: "text" },
        ...periodFields,
        { name: "grade", label: "Grade", type: "text" },
        { name: "skills", label: "Skills", type: "text", span: "full", hint: "Separate skills with commas." },
        { name: "description", label: "Description", type: "textarea" },
        { name: "activities", label: "Activities", type: "textarea" },
        { name: "schoolLogoAssetId", label: "School logo", type: "asset", accept: "image/jpeg,image/png,image/webp,image/gif" },
      ]}
      emptyValues={{
        degree: "",
        fieldOfStudy: "",
        school: "",
        university: "",
        startMonth: "",
        startYear: "",
        endMonth: "",
        endYear: "",
        grade: "",
        skills: "",
        description: "",
        activities: "",
        schoolLogoAssetId: "",
      }}
      toForm={(item: Education) => ({
        degree: displayValue(item.degree),
        fieldOfStudy: displayValue(item.fieldOfStudy),
        school: displayValue(item.school),
        university: displayValue(item.university),
        ...periodValues(item),
        grade: displayValue(item.grade),
        schoolLogoAssetId: displayValue(item.schoolLogoAssetId),
        skills: displayValue(item.skills),
        description: displayValue(item.description),
        activities: displayValue(item.activities),
      })}
      fromForm={(values) => ({
        degree: textValue(values, "degree"),
        school: textValue(values, "school"),
        university: textValue(values, "university"),
        fieldOfStudy: textValue(values, "fieldOfStudy"),
        startMonth: numberValue(values, "startMonth"),
        startYear: numberValue(values, "startYear"),
        endMonth: numberValue(values, "endMonth"),
        endYear: numberValue(values, "endYear"),
        grade: textValue(values, "grade"),
        description: textValue(values, "description"),
        skills: textValue(values, "skills"),
        activities: textValue(values, "activities"),
        schoolLogoAssetId: numberValue(values, "schoolLogoAssetId"),
      })}
      validate={(values) => requireText(values, "degree", "Degree") ?? validatePeriod(values)}
      renderSummary={(item) => (
        <>
          <h3>{item.degree || item.school}</h3>
          <p className="muted">{[item.school, item.university].filter(Boolean).join(" · ")}</p>
        </>
      )}
    />
  );
}

export function CredentialsView() {
  const session = useSession();
  if (!session) return null;
  return (
    <ResourceManager
      title="Licenses and certifications"
      singular="credential"
      description="Certificates and licenses with optional certificate file and organisation logo."
      userName={session.userName}
      load={adminApi.listCredentials}
      create={adminApi.createCredential}
      update={adminApi.updateCredential}
      remove={adminApi.deleteCredential}
      fields={[
        { name: "name", label: "Name", type: "text", required: true, span: "full" },
        { name: "issuingOrganisation", label: "Issuing organisation", type: "text", span: "full" },
        ...periodFields,
        { name: "credentialId", label: "Credential ID", type: "text" },
        { name: "certificateAssetId", label: "Certificate", type: "asset", span: "full" },
        { name: "orgLogoAssetId", label: "Organisation logo", type: "asset", accept: "image/jpeg,image/png,image/webp,image/gif" },
      ]}
      emptyValues={{
        name: "",
        issuingOrganisation: "",
        startMonth: "",
        startYear: "",
        endMonth: "",
        endYear: "",
        credentialId: "",
        certificateAssetId: "",
        orgLogoAssetId: "",
      }}
      toForm={(item: Credential) => ({
        name: displayValue(item.name),
        issuingOrganisation: displayValue(item.issuingOrganisation),
        ...periodValues(item),
        credentialId: displayValue(item.credentialId),
        orgLogoAssetId: displayValue(item.orgLogoAssetId),
        certificateAssetId: displayValue(item.certificateAssetId),
      })}
      fromForm={(values) => ({
        name: textValue(values, "name"),
        issuingOrganisation: textValue(values, "issuingOrganisation"),
        startMonth: numberValue(values, "startMonth"),
        startYear: numberValue(values, "startYear"),
        endMonth: numberValue(values, "endMonth"),
        endYear: numberValue(values, "endYear"),
        credentialId: textValue(values, "credentialId"),
        certificateAssetId: numberValue(values, "certificateAssetId"),
        orgLogoAssetId: numberValue(values, "orgLogoAssetId"),
      })}
      validate={(values) => requireText(values, "name", "Name") ?? validatePeriod(values)}
      renderSummary={(item) => (
        <>
          <h3>{item.name}</h3>
          <p className="muted">{item.issuingOrganisation}</p>
        </>
      )}
    />
  );
}

export function LinksView() {
  const session = useSession();
  if (!session) return null;
  return (
    <ResourceManager
      title="Links"
      singular="link"
      description="Professional profiles and other public links."
      userName={session.userName}
      load={adminApi.listLinks}
      create={adminApi.createLink}
      update={adminApi.updateLink}
      remove={adminApi.deleteLink}
      fields={[
        { name: "url", label: "URL", type: "url", required: true, span: "full" },
        { name: "platformLogoAssetId", label: "Platform logo", type: "asset", accept: "image/jpeg,image/png,image/webp,image/gif" },
      ]}
      emptyValues={{ url: "", platformLogoAssetId: "" }}
      toForm={(item: LinkItem) => ({
        url: displayValue(item.url),
        platformLogoAssetId: displayValue(item.platformLogoAssetId),
      })}
      fromForm={(values) => ({
        platformLogoAssetId: numberValue(values, "platformLogoAssetId"),
        url: textValue(values, "url"),
      })}
      validate={(values) =>
        requireText(values, "url", "URL") ??
        validateUrl(textValue(values, "url"), "URL")
      }
      renderSummary={(item) => (
        <>
          <h3>{linkHost(item.url)}</h3>
          <p className="muted">{item.url}</p>
        </>
      )}
    />
  );
}

export function ActivitiesView() {
  const session = useSession();
  if (!session) return null;
  return (
    <ResourceManager
      title="Activities"
      singular="activity"
      description="Talks, writing, community work, and other professional activity."
      userName={session.userName}
      load={adminApi.listActivities}
      create={adminApi.createActivity}
      update={adminApi.updateActivity}
      remove={adminApi.deleteActivity}
      fields={[
        { name: "activityDescription", label: "Description", type: "textarea", required: true },
        { name: "mediaAssetIds", label: "Media", type: "assets", span: "full" },
      ]}
      emptyValues={{ activityDescription: "", mediaAssetIds: "" }}
      toForm={(item: Activity) => ({
        activityDescription: displayValue(item.activityDescription),
        mediaAssetIds: encodeAssetIds(item.mediaAssetIds),
      })}
      fromForm={(values) => ({
        activityDescription: textValue(values, "activityDescription"),
        mediaAssetIds: assetIdsValue(values, "mediaAssetIds"),
      })}
      validate={(values) => requireText(values, "activityDescription", "Description")}
      renderSummary={(item) => <p>{item.activityDescription}</p>}
    />
  );
}
