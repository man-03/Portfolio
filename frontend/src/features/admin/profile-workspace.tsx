"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AssetUploadField, MediaAssetsField, openAdminAsset } from "@/components/admin/asset-upload-field";
import { Button, CheckboxField, MonthField, TextArea, TextField, YearField } from "@/components/ui/controls";
import { EmptyState, FormBanner, LoadingBlock } from "@/components/ui/feedback";
import { SECTION_LABELS, visibleSectionIds, type SectionId } from "@/features/admin/section-layout";
import { useSectionLayout } from "@/features/admin/section-layout";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "@/hooks/use-session";
import { errorMessage, isNotFoundError } from "@/lib/errors";
import { validateEmail, validatePhone, validateUrl } from "@/lib/forms";
import { formatPeriod, formatPlace, fullName, safeHttpUrl } from "@/lib/format";
import { adminApi } from "@/services/admin-api";
import type {
  Activity,
  AdminProfile,
  Contact,
  Credential,
  Education,
  Experience,
  LinkItem,
  Project,
  SkillCategory,
  SkillsAggregate,
} from "@/types/portfolio";

function linkHost(url: string | null | undefined) {
  const href = safeHttpUrl(url);
  if (!href) return "Link";
  try {
    return new URL(href).host || "Link";
  } catch {
    return "Link";
  }
}

function AssetOpenButton({
  userName,
  assetId,
  label,
}: {
  userName: string;
  assetId: number;
  label?: string;
}) {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .getAssetMeta(userName, assetId)
      .then((meta) => {
        if (active) setName(meta.fileName?.trim() || null);
      })
      .catch(() => {
        if (active) setName(null);
      });
    return () => {
      active = false;
    };
  }, [userName, assetId]);

  return (
    <button
      type="button"
      className="resume-file-name"
      onClick={() => {
        void openAdminAsset(userName, assetId).catch(() => undefined);
      }}
    >
      {name || label || `File ${assetId}`}
    </button>
  );
}

function text(value: string | number | null | undefined) {
  return value === null || value === undefined ? "" : String(value);
}

function nullable(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function optionalNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : Number.NaN;
}

function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M10.2 2.4 13.6 5.8 5.8 13.6 2 14l.4-3.8 7.8-7.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EditorActions({
  pending,
  onDiscard,
  onConfirm,
}: {
  pending: boolean;
  onDiscard: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="row">
      <Button variant="secondary" onClick={onDiscard} disabled={pending}>
        Discard
      </Button>
      <Button onClick={onConfirm} disabled={pending}>
        {pending ? "Saving..." : "Confirm"}
      </Button>
    </div>
  );
}

function Copy({ value }: { value: string | null | undefined }) {
  if (!value?.trim()) return null;
  return <p className="rich-copy">{value}</p>;
}

function SectionFrame({
  id,
  editing,
  editable = true,
  onEdit,
  children,
}: {
  id: SectionId;
  editing: boolean;
  editable?: boolean;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <section className="profile-block clay" aria-label={SECTION_LABELS[id]}>
      <div className="section-toolbar">
        <h2>{SECTION_LABELS[id]}</h2>
        {editing || !editable ? null : (
          <button type="button" className="icon-button" aria-label={`Edit ${SECTION_LABELS[id]}`} onClick={onEdit}>
            <PencilIcon />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

type ProfileDraft = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  pronoun: string;
  currentPosition: string;
  myQuote: string;
  headLine: string;
  about: string;
  profileImageAssetId: number | null;
  address: string;
  country: string;
  state: string;
  city: string;
  zip: string;
};

function profileDraft(profile: AdminProfile | null): ProfileDraft {
  const address = profile?.adminAddressResponseDTO;
  return {
    firstName: text(profile?.firstName),
    lastName: text(profile?.lastName),
    dateOfBirth: text(profile?.dateOfBirth),
    pronoun: text(profile?.pronoun),
    currentPosition: text(profile?.currentPosition),
    myQuote: text(profile?.myQuote),
    headLine: text(profile?.headLine),
    about: text(profile?.about),
    profileImageAssetId: profile?.profileImageAssetId ?? null,
    address: text(address?.address),
    country: text(address?.country),
    state: text(address?.state),
    city: text(address?.city),
    zip: text(address?.zip),
  };
}

function ProfileEditor({
  userName,
  profile,
  onClose,
  onSaved,
}: {
  userName: string;
  profile: AdminProfile | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(() => profileDraft(profile));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function set(key: keyof ProfileDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function confirm() {
    if (draft.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(draft.dateOfBirth)) {
      return setError("Date of birth must use YYYY-MM-DD.");
    }
    setPending(true);
    setError(null);
    const body = {
      firstName: nullable(draft.firstName),
      lastName: nullable(draft.lastName),
      dateOfBirth: nullable(draft.dateOfBirth),
      pronoun: nullable(draft.pronoun),
      currentPosition: nullable(draft.currentPosition),
      myQuote: nullable(draft.myQuote),
      headLine: nullable(draft.headLine),
      about: nullable(draft.about),
      profileImageAssetId: draft.profileImageAssetId,
      resumeAssetId: profile?.resumeAssetId ?? null,
      adminAddressRequestDTO: {
        address: nullable(draft.address),
        country: nullable(draft.country),
        state: nullable(draft.state),
        city: nullable(draft.city),
        zip: nullable(draft.zip),
      },
    };
    try {
      if (profile) await adminApi.updateProfile(userName, body);
      else await adminApi.createProfile(userName, body);
      toast.success("Profile saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "The profile could not be saved."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      <div className="form-grid">
        <TextField id="first-name" label="First name" value={draft.firstName} onChange={(value) => set("firstName", value)} />
        <TextField id="last-name" label="Last name" value={draft.lastName} onChange={(value) => set("lastName", value)} />
        <TextField id="headline" label="Headline" value={draft.headLine} onChange={(value) => set("headLine", value)} span="full" />
        <TextField id="position" label="Current position" value={draft.currentPosition} onChange={(value) => set("currentPosition", value)} />
        <TextField id="pronoun" label="Pronoun" value={draft.pronoun} onChange={(value) => set("pronoun", value)} />
        <TextField id="dob" label="Date of birth" type="date" value={draft.dateOfBirth} onChange={(value) => set("dateOfBirth", value)} />
        <TextField id="quote" label="Quote" value={draft.myQuote} onChange={(value) => set("myQuote", value)} />
        <TextArea id="about" label="About" value={draft.about} onChange={(value) => set("about", value)} />
        <TextField id="street" label="Street address" value={draft.address} onChange={(value) => set("address", value)} span="full" />
        <TextField id="city" label="City" value={draft.city} onChange={(value) => set("city", value)} />
        <TextField id="state" label="State" value={draft.state} onChange={(value) => set("state", value)} />
        <TextField id="country" label="Country" value={draft.country} onChange={(value) => set("country", value)} />
        <TextField id="zip" label="Postal code" value={draft.zip} onChange={(value) => set("zip", value)} />
        <div style={{ gridColumn: "1 / -1" }}>
          <AssetUploadField
            userName={userName}
            label="Profile image"
            assetId={draft.profileImageAssetId}
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(assetId) => setDraft((current) => ({ ...current, profileImageAssetId: assetId }))}
            disabled={pending}
          />
        </div>
      </div>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

type SkillDraft = { key: string; id?: number; category: string; skills: { key: string; id?: number; skill: string }[] };

function skillsDraft(skills: SkillsAggregate | null): SkillDraft[] {
  return (skills?.categories ?? []).map((category, index) => ({
    key: `category-${category.id ?? index}`,
    id: category.id,
    category: text(category.category),
    skills: (category.skills ?? []).map((skill, skillIndex) => ({
      key: `skill-${skill.id ?? skillIndex}`,
      id: skill.id,
      skill: text(skill.skill),
    })),
  }));
}

function SkillsEditor({
  userName,
  skills,
  onClose,
  onSaved,
}: {
  userName: string;
  skills: SkillsAggregate | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(() => skillsDraft(skills));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const existed = (skills?.categories ?? []).length > 0;

  async function confirm() {
    const categories = draft
      .map((category) => ({
        id: category.id,
        category: nullable(category.category),
        skills: category.skills
          .map((skill) => ({ id: skill.id, skill: nullable(skill.skill) }))
          .filter((skill) => skill.skill),
      }))
      .filter((category) => category.category || (category.skills?.length ?? 0) > 0);
    if (categories.some((category) => !category.category)) {
      return setError("Each skill group needs a domain name.");
    }
    setPending(true);
    setError(null);
    try {
      if (existed) await adminApi.updateSkills(userName, { categories });
      else await adminApi.createSkills(userName, { categories });
      toast.success("Skills saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Skills could not be saved. Reload this section before trying again."));
    } finally {
      setPending(false);
    }
  }

  const skillRows = (category: SkillDraft) =>
    category.skills.length ? category.skills : [{ key: `${category.key}-empty`, skill: "" }];

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((category) => {
        const rows = skillRows(category);
        return (
          <div key={category.key} className="detail-card stack">
            <TextField
              id={`category-${category.key}`}
              label="Domain"
              value={category.category}
              onChange={(value) =>
                setDraft((current) => current.map((item) => (item.key === category.key ? { ...item, category: value } : item)))
              }
            />
            <div className="field">
              <span className="field-label-text">Skill</span>
              <div className="skill-chip-list">
                {rows.map((skill, skillIndex) => {
                  const isLast = skillIndex === rows.length - 1;
                  return (
                    <div key={skill.key} className="skill-chip-row">
                      <div className="skill-chip-field">
                        <input
                          id={`skill-${skill.key}`}
                          value={skill.skill}
                          placeholder="Skill"
                          onChange={(event) => {
                            const value = event.target.value;
                            setDraft((current) =>
                              current.map((item) => {
                                if (item.key !== category.key) return item;
                                const skills = item.skills.length
                                  ? item.skills.map((entry) => (entry.key === skill.key ? { ...entry, skill: value } : entry))
                                  : [{ key: skill.key, skill: value }];
                                return { ...item, skills };
                              }),
                            );
                          }}
                        />
                        <button
                          type="button"
                          className="skill-chip-clear"
                          aria-label="Remove skill"
                          title="Remove skill"
                          onClick={() =>
                            setDraft((current) =>
                              current.map((item) => {
                                if (item.key !== category.key) return item;
                                const next = item.skills.filter((entry) => entry.key !== skill.key);
                                return { ...item, skills: next.length ? next : [{ key: `new-skill-${Date.now()}`, skill: "" }] };
                              }),
                            )
                          }
                        >
                          ×
                        </button>
                      </div>
                      {isLast ? (
                        <button
                          type="button"
                          className="skill-icon-btn skill-icon-btn-add"
                          aria-label="Add skill"
                          title="Add skill"
                          onClick={() =>
                            setDraft((current) =>
                              current.map((item) =>
                                item.key === category.key
                                  ? {
                                      ...item,
                                      skills: [
                                        ...(item.skills.length ? item.skills : [{ key: skill.key, skill: skill.skill }]),
                                        { key: `new-skill-${Date.now()}`, skill: "" },
                                      ],
                                    }
                                  : item,
                              ),
                            )
                          }
                        >
                          +
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="skill-domain-actions">
              <Button variant="ghost" onClick={() => setDraft((current) => current.filter((item) => item.key !== category.key))}>
                Remove domain
              </Button>
            </div>
          </div>
        );
      })}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [
            ...current,
            { key: `new-category-${Date.now()}`, category: "", skills: [{ key: `new-skill-${Date.now()}`, skill: "" }] },
          ])
        }
      >
        Add domain
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

type ProjectDraft = {
  key: string;
  id?: number;
  title: string;
  projectDescription: string;
  rolesAndResponsibilities: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  techStack: string;
  mediaAssetIds: number[];
};

function projectDraft(items: Project[]): ProjectDraft[] {
  return items.map((item) => ({
    key: `project-${item.id}`,
    id: item.id,
    title: text(item.title),
    projectDescription: text(item.projectDescription),
    rolesAndResponsibilities: text(item.rolesAndResponsibilities),
    startMonth: text(item.startMonth),
    startYear: text(item.startYear),
    endMonth: text(item.endMonth),
    endYear: text(item.endYear),
    techStack: text(item.techStack),
    mediaAssetIds: item.mediaAssetIds ?? [],
  }));
}

function PeriodFields({
  id,
  startMonth,
  startYear,
  endMonth,
  endYear,
  onChange,
}: {
  id: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  onChange: (key: "startMonth" | "startYear" | "endMonth" | "endYear", value: string) => void;
}) {
  return (
    <>
      <MonthField id={`${id}-start-month`} label="Start month" value={startMonth} onChange={(value) => onChange("startMonth", value)} />
      <YearField id={`${id}-start-year`} label="Start year" value={startYear} onChange={(value) => onChange("startYear", value)} />
      <MonthField id={`${id}-end-month`} label="End month" value={endMonth} onChange={(value) => onChange("endMonth", value)} />
      <YearField id={`${id}-end-year`} label="End year" value={endYear} onChange={(value) => onChange("endYear", value)} />
    </>
  );
}

function periodError(startMonth: string, startYear: string, endMonth: string, endYear: string) {
  const values = [optionalNumber(startMonth), optionalNumber(startYear), optionalNumber(endMonth), optionalNumber(endYear)];
  if (values.some((value) => Number.isNaN(value))) return "Months and years must be whole numbers.";
  const [monthStart, yearStart, monthEnd, yearEnd] = values;
  if ((monthStart !== null && (monthStart < 1 || monthStart > 12)) || (monthEnd !== null && (monthEnd < 1 || monthEnd > 12))) {
    return "Choose a month from January through December.";
  }
  if ((yearStart !== null && (yearStart < 1900 || yearStart > 2100)) || (yearEnd !== null && (yearEnd < 1900 || yearEnd > 2100))) {
    return "Year must be between 1900 and 2100.";
  }
  if (yearStart && yearEnd && yearEnd < yearStart) return "The end year cannot be earlier than the start year.";
  return null;
}

function ProjectsEditor({
  userName,
  projects,
  onClose,
  onSaved,
}: {
  userName: string;
  projects: Project[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(() => projectDraft(projects));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update(key: string, field: keyof ProjectDraft, value: string) {
    setDraft((current) => current.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  }

  async function confirm() {
    for (const item of draft) {
      const issue = periodError(item.startMonth, item.startYear, item.endMonth, item.endYear);
      if (issue) return setError(issue);
      if (!nullable(item.title)) return setError("Each project needs a title.");
    }
    setPending(true);
    setError(null);
    try {
      const kept = new Set(draft.flatMap((item) => (item.id ? [item.id] : [])));
      for (const item of projects) {
        if (!kept.has(item.id)) await adminApi.deleteProject(userName, item.id);
      }
      for (const item of draft) {
        const body = {
          title: nullable(item.title),
          projectDescription: nullable(item.projectDescription),
          rolesAndResponsibilities: nullable(item.rolesAndResponsibilities),
          startMonth: optionalNumber(item.startMonth),
          startYear: optionalNumber(item.startYear),
          endMonth: optionalNumber(item.endMonth),
          endYear: optionalNumber(item.endYear),
          techStack: nullable(item.techStack),
          mediaAssetIds: item.mediaAssetIds,
        };
        if (item.id) await adminApi.updateProject(userName, item.id, body);
        else await adminApi.createProject(userName, body);
      }
      toast.success("Projects saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Projects could not be fully saved. Review the section before trying again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((item) => (
        <div key={item.key} className="detail-card form-grid">
          <TextField id={`${item.key}-title`} label="Title" value={item.title} onChange={(value) => update(item.key, "title", value)} span="full" />
          <TextArea id={`${item.key}-description`} label="Description" value={item.projectDescription} onChange={(value) => update(item.key, "projectDescription", value)} />
          <TextArea id={`${item.key}-roles`} label="Roles and responsibilities" value={item.rolesAndResponsibilities} onChange={(value) => update(item.key, "rolesAndResponsibilities", value)} />
          <PeriodFields
            id={item.key}
            startMonth={item.startMonth}
            startYear={item.startYear}
            endMonth={item.endMonth}
            endYear={item.endYear}
            onChange={(key, value) => update(item.key, key, value)}
          />
          <TextField id={`${item.key}-stack`} label="Tech stack" value={item.techStack} onChange={(value) => update(item.key, "techStack", value)} span="full" />
          <MediaAssetsField
            userName={userName}
            label="Project docs"
            assetIds={item.mediaAssetIds}
            onChange={(mediaAssetIds) =>
              setDraft((current) => current.map((entry) => (entry.key === item.key ? { ...entry, mediaAssetIds } : entry)))
            }
            disabled={pending}
          />
          <Button variant="ghost" onClick={() => setDraft((current) => current.filter((entry) => entry.key !== item.key))}>
            Remove project
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [
            ...current,
            {
              key: `new-project-${Date.now()}`,
              title: "",
              projectDescription: "",
              rolesAndResponsibilities: "",
              startMonth: "",
              startYear: "",
              endMonth: "",
              endYear: "",
              techStack: "",
              mediaAssetIds: [],
            },
          ])
        }
      >
        Add project
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

type ExperienceDraft = {
  key: string;
  id?: number;
  title: string;
  employmentType: string;
  company: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  currentlyWorking: boolean;
  location: string;
  description: string;
  companyLogoAssetId: number | null;
};

function ExperienceEditor({
  userName,
  items,
  onClose,
  onSaved,
}: {
  userName: string;
  items: Experience[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<ExperienceDraft[]>(() =>
    items.map((item) => ({
      key: `experience-${item.id}`,
      id: item.id,
      title: text(item.title),
      employmentType: text(item.employmentType),
      company: text(item.company),
      startMonth: text(item.startMonth),
      startYear: text(item.startYear),
      endMonth: text(item.endMonth),
      endYear: text(item.endYear),
      currentlyWorking: Boolean(item.currentlyWorking),
      location: text(item.location),
      description: text(item.description),
      companyLogoAssetId: item.companyLogoAssetId ?? null,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update<K extends keyof ExperienceDraft>(key: string, field: K, value: ExperienceDraft[K]) {
    setDraft((current) => current.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  }

  async function confirm() {
    for (const item of draft) {
      const issue = periodError(
        item.startMonth,
        item.startYear,
        item.currentlyWorking ? "" : item.endMonth,
        item.currentlyWorking ? "" : item.endYear,
      );
      if (issue) return setError(issue);
      if (!nullable(item.title) && !nullable(item.company)) return setError("Each role needs a title or company.");
    }
    setPending(true);
    setError(null);
    try {
      const kept = new Set(draft.flatMap((item) => (item.id ? [item.id] : [])));
      for (const item of items) {
        if (!kept.has(item.id)) await adminApi.deleteExperience(userName, item.id);
      }
      for (const item of draft) {
        const body = {
          title: nullable(item.title),
          employmentType: nullable(item.employmentType),
          company: nullable(item.company),
          startMonth: optionalNumber(item.startMonth),
          startYear: optionalNumber(item.startYear),
          endMonth: item.currentlyWorking ? null : optionalNumber(item.endMonth),
          endYear: item.currentlyWorking ? null : optionalNumber(item.endYear),
          currentlyWorking: item.currentlyWorking,
          location: nullable(item.location),
          description: nullable(item.description),
          companyLogoAssetId: item.companyLogoAssetId,
        };
        if (item.id) await adminApi.updateExperience(userName, item.id, body);
        else await adminApi.createExperience(userName, body);
      }
      toast.success("Experience saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Experience could not be fully saved. Review the section before trying again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((item) => (
        <div key={item.key} className="detail-card form-grid">
          <TextField id={`${item.key}-title`} label="Title" value={item.title} onChange={(value) => update(item.key, "title", value)} />
          <TextField id={`${item.key}-company`} label="Company" value={item.company} onChange={(value) => update(item.key, "company", value)} />
          <TextField id={`${item.key}-type`} label="Employment type" value={item.employmentType} onChange={(value) => update(item.key, "employmentType", value)} />
          <TextField id={`${item.key}-location`} label="Location" value={item.location} onChange={(value) => update(item.key, "location", value)} />
          <PeriodFields
            id={item.key}
            startMonth={item.startMonth}
            startYear={item.startYear}
            endMonth={item.endMonth}
            endYear={item.endYear}
            onChange={(key, value) => update(item.key, key, value)}
          />
          <CheckboxField id={`${item.key}-current`} label="Currently working here" checked={item.currentlyWorking} onChange={(value) => update(item.key, "currentlyWorking", value)} />
          <TextArea id={`${item.key}-description`} label="Description" value={item.description} onChange={(value) => update(item.key, "description", value)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <AssetUploadField
              userName={userName}
              label="Company logo"
              assetId={item.companyLogoAssetId}
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(assetId) => update(item.key, "companyLogoAssetId", assetId)}
              disabled={pending}
            />
          </div>
          <Button variant="ghost" onClick={() => setDraft((current) => current.filter((entry) => entry.key !== item.key))}>
            Remove role
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [
            ...current,
            {
              key: `new-experience-${Date.now()}`,
              title: "",
              employmentType: "",
              company: "",
              startMonth: "",
              startYear: "",
              endMonth: "",
              endYear: "",
              currentlyWorking: false,
              location: "",
              description: "",
              companyLogoAssetId: null,
            },
          ])
        }
      >
        Add role
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

type EducationDraft = {
  key: string;
  id?: number;
  degree: string;
  school: string;
  university: string;
  fieldOfStudy: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  grade: string;
  description: string;
  skills: string;
  activities: string;
  schoolLogoAssetId: number | null;
};

function EducationEditor({
  userName,
  items,
  onClose,
  onSaved,
}: {
  userName: string;
  items: Education[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<EducationDraft[]>(() =>
    items.map((item) => ({
      key: `education-${item.id}`,
      id: item.id,
      degree: text(item.degree),
      school: text(item.school),
      university: text(item.university),
      fieldOfStudy: text(item.fieldOfStudy),
      startMonth: text(item.startMonth),
      startYear: text(item.startYear),
      endMonth: text(item.endMonth),
      endYear: text(item.endYear),
      grade: text(item.grade),
      description: text(item.description),
      skills: text(item.skills),
      activities: text(item.activities),
      schoolLogoAssetId: item.schoolLogoAssetId ?? null,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update(key: string, field: keyof EducationDraft, value: string | number | null) {
    setDraft((current) => current.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  }

  async function confirm() {
    for (const item of draft) {
      const issue = periodError(item.startMonth, item.startYear, item.endMonth, item.endYear);
      if (issue) return setError(issue);
    }
    setPending(true);
    setError(null);
    try {
      const kept = new Set(draft.flatMap((item) => (item.id ? [item.id] : [])));
      for (const item of items) {
        if (!kept.has(item.id)) await adminApi.deleteEducation(userName, item.id);
      }
      for (const item of draft) {
        const body = {
          degree: nullable(item.degree),
          school: nullable(item.school),
          university: nullable(item.university),
          fieldOfStudy: nullable(item.fieldOfStudy),
          startMonth: optionalNumber(item.startMonth),
          startYear: optionalNumber(item.startYear),
          endMonth: optionalNumber(item.endMonth),
          endYear: optionalNumber(item.endYear),
          grade: nullable(item.grade),
          description: nullable(item.description),
          skills: nullable(item.skills),
          activities: nullable(item.activities),
          schoolLogoAssetId: item.schoolLogoAssetId,
        };
        if (item.id) await adminApi.updateEducation(userName, item.id, body);
        else await adminApi.createEducation(userName, body);
      }
      toast.success("Education saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Education could not be fully saved. Review the section before trying again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((item) => (
        <div key={item.key} className="detail-card form-grid">
          <TextField id={`${item.key}-degree`} label="Degree" value={item.degree} onChange={(value) => update(item.key, "degree", value)} />
          <TextField id={`${item.key}-field`} label="Field of study" value={item.fieldOfStudy} onChange={(value) => update(item.key, "fieldOfStudy", value)} />
          <TextField id={`${item.key}-school`} label="School" value={item.school} onChange={(value) => update(item.key, "school", value)} />
          <TextField id={`${item.key}-university`} label="University" value={item.university} onChange={(value) => update(item.key, "university", value)} />
          <TextField id={`${item.key}-grade`} label="Grade" value={item.grade} onChange={(value) => update(item.key, "grade", value)} />
          <PeriodFields
            id={item.key}
            startMonth={item.startMonth}
            startYear={item.startYear}
            endMonth={item.endMonth}
            endYear={item.endYear}
            onChange={(key, value) => update(item.key, key, value)}
          />
          <TextArea id={`${item.key}-description`} label="Description" value={item.description} onChange={(value) => update(item.key, "description", value)} />
          <TextArea id={`${item.key}-skills`} label="Skills" value={item.skills} onChange={(value) => update(item.key, "skills", value)} />
          <TextArea id={`${item.key}-activities`} label="Activities" value={item.activities} onChange={(value) => update(item.key, "activities", value)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <AssetUploadField
              userName={userName}
              label="School logo"
              assetId={item.schoolLogoAssetId}
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(assetId) => update(item.key, "schoolLogoAssetId", assetId)}
              disabled={pending}
            />
          </div>
          <Button variant="ghost" onClick={() => setDraft((current) => current.filter((entry) => entry.key !== item.key))}>
            Remove education
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [
            ...current,
            {
              key: `new-education-${Date.now()}`,
              degree: "",
              school: "",
              university: "",
              fieldOfStudy: "",
              startMonth: "",
              startYear: "",
              endMonth: "",
              endYear: "",
              grade: "",
              description: "",
              skills: "",
              activities: "",
              schoolLogoAssetId: null,
            },
          ])
        }
      >
        Add education
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

type CredentialDraft = {
  key: string;
  id?: number;
  name: string;
  issuingOrganisation: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  credentialId: string;
  certificateAssetId: number | null;
  orgLogoAssetId: number | null;
};

function CredentialsEditor({
  userName,
  items,
  onClose,
  onSaved,
}: {
  userName: string;
  items: Credential[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState<CredentialDraft[]>(() =>
    items.map((item) => ({
      key: `credential-${item.id}`,
      id: item.id,
      name: text(item.name),
      issuingOrganisation: text(item.issuingOrganisation),
      startMonth: text(item.startMonth),
      startYear: text(item.startYear),
      endMonth: text(item.endMonth),
      endYear: text(item.endYear),
      credentialId: text(item.credentialId),
      certificateAssetId: item.certificateAssetId ?? null,
      orgLogoAssetId: item.orgLogoAssetId ?? null,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update(key: string, field: keyof CredentialDraft, value: string | number | null) {
    setDraft((current) => current.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  }

  async function confirm() {
    for (const item of draft) {
      const issue = periodError(item.startMonth, item.startYear, item.endMonth, item.endYear);
      if (issue) return setError(issue);
    }
    setPending(true);
    setError(null);
    try {
      const kept = new Set(draft.flatMap((item) => (item.id ? [item.id] : [])));
      for (const item of items) {
        if (!kept.has(item.id)) await adminApi.deleteCredential(userName, item.id);
      }
      for (const item of draft) {
        const body = {
          name: nullable(item.name),
          issuingOrganisation: nullable(item.issuingOrganisation),
          startMonth: optionalNumber(item.startMonth),
          startYear: optionalNumber(item.startYear),
          endMonth: optionalNumber(item.endMonth),
          endYear: optionalNumber(item.endYear),
          credentialId: nullable(item.credentialId),
          certificateAssetId: item.certificateAssetId,
          orgLogoAssetId: item.orgLogoAssetId,
        };
        if (item.id) await adminApi.updateCredential(userName, item.id, body);
        else await adminApi.createCredential(userName, body);
      }
      toast.success("Licenses and certifications saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Licenses could not be fully saved. Review the section before trying again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((item) => (
        <div key={item.key} className="detail-card form-grid">
          <TextField id={`${item.key}-name`} label="Name" value={item.name} onChange={(value) => update(item.key, "name", value)} />
          <TextField id={`${item.key}-org`} label="Issuing organisation" value={item.issuingOrganisation} onChange={(value) => update(item.key, "issuingOrganisation", value)} />
          <TextField id={`${item.key}-id`} label="Credential ID" value={item.credentialId} onChange={(value) => update(item.key, "credentialId", value)} />
          <PeriodFields
            id={item.key}
            startMonth={item.startMonth}
            startYear={item.startYear}
            endMonth={item.endMonth}
            endYear={item.endYear}
            onChange={(key, value) => update(item.key, key, value)}
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <AssetUploadField
              userName={userName}
              label="Certificate"
              assetId={item.certificateAssetId}
              onChange={(assetId) => update(item.key, "certificateAssetId", assetId)}
              disabled={pending}
            />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <AssetUploadField
              userName={userName}
              label="Organisation logo"
              assetId={item.orgLogoAssetId}
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(assetId) => update(item.key, "orgLogoAssetId", assetId)}
              disabled={pending}
            />
          </div>
          <Button variant="ghost" onClick={() => setDraft((current) => current.filter((entry) => entry.key !== item.key))}>
            Remove credential
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [
            ...current,
            {
              key: `new-credential-${Date.now()}`,
              name: "",
              issuingOrganisation: "",
              startMonth: "",
              startYear: "",
              endMonth: "",
              endYear: "",
              credentialId: "",
              certificateAssetId: null,
              orgLogoAssetId: null,
            },
          ])
        }
      >
        Add credential
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

function LinksEditor({
  userName,
  items,
  onClose,
  onSaved,
}: {
  userName: string;
  items: LinkItem[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(() =>
    items.map((item) => ({
      key: `link-${item.id}`,
      id: item.id as number | undefined,
      url: text(item.url),
      platformLogoAssetId: item.platformLogoAssetId ?? null,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    for (const item of draft) {
      const urlError = validateUrl(nullable(item.url), "Link");
      if (urlError) return setError(urlError);
    }
    setPending(true);
    setError(null);
    try {
      const kept = new Set(draft.flatMap((item) => (item.id ? [item.id] : [])));
      for (const item of items) {
        if (!kept.has(item.id)) await adminApi.deleteLink(userName, item.id);
      }
      for (const item of draft) {
        const body = { platformLogoAssetId: item.platformLogoAssetId, url: nullable(item.url) };
        if (item.id) await adminApi.updateLink(userName, item.id, body);
        else if (body.url || body.platformLogoAssetId != null) await adminApi.createLink(userName, body);
      }
      toast.success("Links saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Links could not be fully saved. Review the section before trying again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((item) => (
        <div key={item.key} className="detail-card form-grid">
          <TextField
            id={`${item.key}-url`}
            label="URL"
            type="url"
            value={item.url}
            onChange={(value) => setDraft((current) => current.map((entry) => (entry.key === item.key ? { ...entry, url: value } : entry)))}
            span="full"
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <AssetUploadField
              userName={userName}
              label="Platform logo"
              assetId={item.platformLogoAssetId}
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(assetId) =>
                setDraft((current) => current.map((entry) => (entry.key === item.key ? { ...entry, platformLogoAssetId: assetId } : entry)))
              }
              disabled={pending}
            />
          </div>
          <Button variant="ghost" onClick={() => setDraft((current) => current.filter((entry) => entry.key !== item.key))}>
            Remove link
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [...current, { key: `new-link-${Date.now()}`, id: undefined, url: "", platformLogoAssetId: null }])
        }
      >
        Add link
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

function ActivitiesEditor({
  userName,
  items,
  onClose,
  onSaved,
}: {
  userName: string;
  items: Activity[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(() =>
    items.map((item) => ({
      key: `activity-${item.id}`,
      id: item.id as number | undefined,
      activityDescription: text(item.activityDescription),
      mediaAssetIds: item.mediaAssetIds ?? [],
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      const kept = new Set(draft.flatMap((item) => (item.id ? [item.id] : [])));
      for (const item of items) {
        if (!kept.has(item.id)) await adminApi.deleteActivity(userName, item.id);
      }
      for (const item of draft) {
        const body = {
          activityDescription: nullable(item.activityDescription),
          mediaAssetIds: item.mediaAssetIds.length ? item.mediaAssetIds : null,
        };
        if (item.id) await adminApi.updateActivity(userName, item.id, body);
        else if (body.activityDescription || body.mediaAssetIds) await adminApi.createActivity(userName, body);
      }
      toast.success("Activities saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Activities could not be fully saved. Review the section before trying again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      {draft.map((item) => (
        <div key={item.key} className="detail-card stack">
          <TextArea
            id={`${item.key}-description`}
            label="Description"
            value={item.activityDescription}
            onChange={(value) => setDraft((current) => current.map((entry) => (entry.key === item.key ? { ...entry, activityDescription: value } : entry)))}
          />
          <MediaAssetsField
            userName={userName}
            label="Activity media"
            assetIds={item.mediaAssetIds}
            onChange={(mediaAssetIds) =>
              setDraft((current) => current.map((entry) => (entry.key === item.key ? { ...entry, mediaAssetIds } : entry)))
            }
            disabled={pending}
          />
          <Button variant="ghost" onClick={() => setDraft((current) => current.filter((entry) => entry.key !== item.key))}>
            Remove activity
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() =>
          setDraft((current) => [...current, { key: `new-activity-${Date.now()}`, id: undefined, activityDescription: "", mediaAssetIds: [] }])
        }
      >
        Add activity
      </Button>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

function ContactEditor({
  userName,
  contact,
  onClose,
  onSaved,
}: {
  userName: string;
  contact: Contact | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [email, setEmail] = useState(text(contact?.email));
  const [phone, setPhone] = useState(text(contact?.phone));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    const emailError = validateEmail(nullable(email));
    const phoneError = validatePhone(nullable(phone));
    if (emailError || phoneError) return setError(emailError ?? phoneError);
    setPending(true);
    setError(null);
    const body = { email: nullable(email), phone: nullable(phone) };
    try {
      if (contact) await adminApi.updateContact(userName, contact.id, body);
      else await adminApi.createContact(userName, body);
      toast.success("Contact saved.");
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught, "Contact details could not be saved."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <FormBanner message={error} />
      <div className="form-grid">
        <TextField id="contact-email" label="Email" type="email" value={email} onChange={setEmail} />
        <TextField id="contact-phone" label="Phone" value={phone} onChange={setPhone} />
      </div>
      <EditorActions pending={pending} onDiscard={onClose} onConfirm={() => void confirm()} />
    </div>
  );
}

type StudioData = {
  profile: AdminProfile | null;
  profileBlocked: string | null;
  skills: SkillsAggregate | null;
  projects: Project[];
  education: Education[];
  experience: Experience[];
  credentials: Credential[];
  links: LinkItem[];
  activities: Activity[];
  contact: Contact | null;
  loadError: string | null;
};

const EMPTY_DATA: StudioData = {
  profile: null,
  profileBlocked: null,
  skills: null,
  projects: [],
  education: [],
  experience: [],
  credentials: [],
  links: [],
  activities: [],
  contact: null,
  loadError: null,
};

async function settleList<T>(request: Promise<T[]>): Promise<T[]> {
  try {
    const value = await request;
    return Array.isArray(value) ? value : [];
  } catch (caught) {
    if (isNotFoundError(caught)) return [];
    throw caught;
  }
}

export function ProfileWorkspace() {
  const session = useSession();
  const userName = session?.userName ?? "";
  const layout = useSectionLayout();
  const [data, setData] = useState<StudioData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<SectionId | null>(null);

  useEffect(() => {
    if (!userName) return;
    let active = true;
    const load = async () => {
      const next = { ...EMPTY_DATA };
      try {
        const [profileResult, skillsResult, projects, education, experience, credentials, links, activities, contactResult] =
          await Promise.allSettled([
            adminApi.getProfile(userName),
            adminApi.getSkills(userName),
            settleList(adminApi.listProjects(userName)),
            settleList(adminApi.listEducation(userName)),
            settleList(adminApi.listExperience(userName)),
            settleList(adminApi.listCredentials(userName)),
            settleList(adminApi.listLinks(userName)),
            settleList(adminApi.listActivities(userName)),
            adminApi.getContact(userName),
          ]);
        if (!active) return;
        if (profileResult.status === "fulfilled") next.profile = profileResult.value;
        else if (isNotFoundError(profileResult.reason) && /admin not found/i.test(profileResult.reason.message)) next.profile = null;
        else next.profileBlocked = errorMessage(profileResult.reason, "The profile could not be loaded.");
        if (skillsResult.status === "fulfilled") next.skills = skillsResult.value;
        else if (!isNotFoundError(skillsResult.reason)) next.loadError = errorMessage(skillsResult.reason, "Skills could not be loaded.");
        if (projects.status === "fulfilled") next.projects = projects.value;
        else next.loadError = errorMessage(projects.reason, "Projects could not be loaded.");
        if (education.status === "fulfilled") next.education = education.value;
        else next.loadError = errorMessage(education.reason, "Education could not be loaded.");
        if (experience.status === "fulfilled") next.experience = experience.value;
        else next.loadError = errorMessage(experience.reason, "Experience could not be loaded.");
        if (credentials.status === "fulfilled") next.credentials = credentials.value;
        else next.loadError = errorMessage(credentials.reason, "Licenses could not be loaded.");
        if (links.status === "fulfilled") next.links = links.value;
        else next.loadError = errorMessage(links.reason, "Links could not be loaded.");
        if (activities.status === "fulfilled") next.activities = activities.value;
        else next.loadError = errorMessage(activities.reason, "Activities could not be loaded.");
        if (contactResult.status === "fulfilled") next.contact = contactResult.value;
        else if (!isNotFoundError(contactResult.reason)) next.loadError = errorMessage(contactResult.reason, "Contact details could not be loaded.");
        setData(next);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [userName, reloadKey]);

  function saved() {
    setEditing(null);
    setLoading(true);
    setReloadKey((value) => value + 1);
  }

  const visible = visibleSectionIds(layout);

  if (!userName || loading) return <LoadingBlock label="Loading profile" />;

  function renderSection(id: SectionId) {
    const editingThis = editing === id;
    const body = (() => {
      if (id === "profile") {
        if (data.profileBlocked) return <FormBanner message={data.profileBlocked} />;
        if (editingThis) return <ProfileEditor userName={userName} profile={data.profile} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.profile) return <EmptyState title="No profile is saved yet." />;
        const address = data.profile.adminAddressResponseDTO;
        return (
          <div className="stack">
            <h3>{fullName(data.profile.firstName, data.profile.lastName) || "Unnamed profile"}</h3>
            <Copy value={data.profile.headLine} />
            <Copy value={data.profile.currentPosition} />
            <Copy value={data.profile.pronoun} />
            <Copy value={data.profile.myQuote} />
            <Copy value={data.profile.about} />
            <Copy value={data.profile.dateOfBirth ? `Date of birth ${data.profile.dateOfBirth}` : null} />
            <Copy value={formatPlace([address?.address, address?.city, address?.state, address?.zip, address?.country])} />
            {data.profile.profileImageAssetId != null ? (
              <AssetOpenButton userName={userName} assetId={data.profile.profileImageAssetId} />
            ) : null}
          </div>
        );
      }
      if (id === "skills") {
        if (editingThis) return <SkillsEditor userName={userName} skills={data.skills} onClose={() => setEditing(null)} onSaved={saved} />;
        const categories = data.skills?.categories ?? [];
        if (!categories.length) return <EmptyState title="No skills are saved yet." />;
        return (
          <div className="stack">
            {categories.map((category: SkillCategory) => (
              <div key={category.id} className="detail-card">
                <h3>{category.category}</h3>
                <p>{(category.skills ?? []).map((skill) => skill.skill).filter(Boolean).join(", ")}</p>
              </div>
            ))}
          </div>
        );
      }
      if (id === "projects") {
        if (editingThis) return <ProjectsEditor userName={userName} projects={data.projects} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.projects.length) return <EmptyState title="No projects are saved yet." />;
        return (
          <div className="detail-list">
            {data.projects.map((item) => (
              <article key={item.id} className="detail-card stack">
                <h3>{item.title}</h3>
                <p className="sidebar-note">{formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear)}</p>
                <Copy value={item.projectDescription} />
                <Copy value={item.rolesAndResponsibilities} />
                <Copy value={item.techStack} />
                {(item.mediaAssetIds ?? []).map((assetId) => (
                  <AssetOpenButton key={assetId} userName={userName} assetId={assetId} />
                ))}
              </article>
            ))}
          </div>
        );
      }
      if (id === "experience") {
        if (editingThis) return <ExperienceEditor userName={userName} items={data.experience} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.experience.length) return <EmptyState title="No experience is saved yet." />;
        return (
          <div className="detail-list">
            {data.experience.map((item) => (
              <article key={item.id} className="detail-card stack">
                <h3>{[item.title, item.company].filter(Boolean).join(" · ")}</h3>
                <p className="sidebar-note">
                  {[item.employmentType, formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear, Boolean(item.currentlyWorking)), item.location]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <Copy value={item.description} />
                {item.companyLogoAssetId != null ? <AssetOpenButton userName={userName} assetId={item.companyLogoAssetId} /> : null}
              </article>
            ))}
          </div>
        );
      }
      if (id === "education") {
        if (editingThis) return <EducationEditor userName={userName} items={data.education} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.education.length) return <EmptyState title="No education is saved yet." />;
        return (
          <div className="detail-list">
            {data.education.map((item) => (
              <article key={item.id} className="detail-card stack">
                <h3>{[item.degree, item.fieldOfStudy].filter(Boolean).join(", ") || item.school || "Education"}</h3>
                <p className="sidebar-note">
                  {[item.school, item.university, formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear), item.grade].filter(Boolean).join(" · ")}
                </p>
                <Copy value={item.description} />
                <Copy value={item.skills} />
                <Copy value={item.activities} />
                {item.schoolLogoAssetId != null ? <AssetOpenButton userName={userName} assetId={item.schoolLogoAssetId} /> : null}
              </article>
            ))}
          </div>
        );
      }
      if (id === "credentials") {
        if (editingThis) return <CredentialsEditor userName={userName} items={data.credentials} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.credentials.length) return <EmptyState title="No licenses or certifications are saved yet." />;
        return (
          <div className="detail-list">
            {data.credentials.map((item) => (
              <article key={item.id} className="detail-card stack">
                <h3>{item.name}</h3>
                <p className="sidebar-note">
                  {[item.issuingOrganisation, formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear), item.credentialId].filter(Boolean).join(" · ")}
                </p>
                {item.certificateAssetId != null ? <AssetOpenButton userName={userName} assetId={item.certificateAssetId} /> : null}
                {item.orgLogoAssetId != null ? <AssetOpenButton userName={userName} assetId={item.orgLogoAssetId} /> : null}
              </article>
            ))}
          </div>
        );
      }
      if (id === "links") {
        if (editingThis) return <LinksEditor userName={userName} items={data.links} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.links.length) return <EmptyState title="No links are saved yet." />;
        return (
          <div className="detail-list">
            {data.links.map((item) => {
              const href = safeHttpUrl(item.url);
              return (
                <article key={item.id} className="detail-card stack">
                  <h3>{linkHost(item.url)}</h3>
                  {href ? <a href={href}>{item.url}</a> : <p>{item.url}</p>}
                  {item.platformLogoAssetId != null ? <AssetOpenButton userName={userName} assetId={item.platformLogoAssetId} /> : null}
                </article>
              );
            })}
          </div>
        );
      }
      if (id === "activities") {
        if (editingThis) return <ActivitiesEditor userName={userName} items={data.activities} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.activities.length) return <EmptyState title="No activities are saved yet." />;
        return (
          <div className="detail-list">
            {data.activities.map((item) => (
              <article key={item.id} className="detail-card stack">
                <Copy value={item.activityDescription} />
                {(item.mediaAssetIds ?? []).map((assetId) => (
                  <AssetOpenButton key={assetId} userName={userName} assetId={assetId} />
                ))}
              </article>
            ))}
          </div>
        );
      }
      if (id === "contact") {
        if (editingThis) return <ContactEditor userName={userName} contact={data.contact} onClose={() => setEditing(null)} onSaved={saved} />;
        if (!data.contact) return <EmptyState title="No contact details are saved yet." />;
        return (
          <div className="stack">
            <Copy value={data.contact.email} />
            <Copy value={data.contact.phone} />
          </div>
        );
      }
      return null;
    })();

    if (!body) return null;

    return (
      <SectionFrame key={id} id={id} editing={editingThis} onEdit={() => setEditing(id)}>
        {body}
      </SectionFrame>
    );
  }

  return (
    <div className="stack">
      <header className="page-intro">
        <h1>My Profile</h1>
      </header>
      <FormBanner message={data.loadError} />
      {visible.filter((id) => id !== "resume").map((id) => renderSection(id))}
    </div>
  );
}
