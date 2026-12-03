"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { SiteFooter } from "@/components/site-footer";
import { SkillChip } from "@/components/portfolio/skill-chip";
import { ThemeModeSwitch } from "@/components/theme-mode-switch";
import { Button, TextArea, TextField } from "@/components/ui/controls";
import { ErrorState, FormBanner, SuccessNote } from "@/components/ui/feedback";
import type { SectionId } from "@/features/admin/section-ids";
import { SECTION_IDS, isSectionId } from "@/features/admin/section-ids";
import { useAdminAppearance, useVisitorTheme } from "@/hooks/use-theme";
import { getPortfolioUserName } from "@/lib/config";
import { ApiError, errorMessage } from "@/lib/errors";
import { applySettingsResponse } from "@/lib/settings-map";
import { applyPublicAccent, writeSiteBrand } from "@/lib/site-brand";
import {
  formatPeriod,
  formatPlace,
  fullName,
  initials,
  safeHttpUrl,
  splitList,
} from "@/lib/format";
import { validateEmail } from "@/lib/forms";
import { downloadBlob } from "@/lib/files";
import { loadPortfolio, publicAssetUrl, publicResumeUrl, sendContactMessage } from "@/services/portfolio-api";
import type { Education, Experience, Portfolio, Project, SkillCategory } from "@/types/portfolio";

const HOME_QUOTE_LINE_1 = "Have a Goal. Plan it. Execute it.";
const HOME_QUOTE_LINE_2 = "Be Consistent.";

function experienceRecency(item: Experience) {
  if (item.currentlyWorking) return Number.MAX_SAFE_INTEGER;
  return (item.endYear ?? item.startYear ?? 0) * 100 + (item.endMonth ?? item.startMonth ?? 0);
}

function sortExperiences(items: Experience[]) {
  return [...items].sort((a, b) => experienceRecency(b) - experienceRecency(a));
}

function educationRecency(item: Education) {
  return (item.endYear ?? item.startYear ?? 0) * 100 + (item.endMonth ?? item.startMonth ?? 0);
}

function latestEducation(items: Education[] | null | undefined) {
  if (!items?.length) return null;
  return [...items].sort((a, b) => educationRecency(b) - educationRecency(a))[0] ?? null;
}

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

function linkLabel(url: string | null | undefined) {
  const href = safeHttpUrl(url);
  if (!href) return "Link";
  try {
    return new URL(href).host || "Link";
  } catch {
    return "Link";
  }
}

function PublicAssetMedia({
  userName,
  assetId,
  openable = false,
  className = "",
}: {
  userName: string;
  assetId: number;
  openable?: boolean;
  className?: string;
}) {
  const src = publicAssetUrl(userName, assetId);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src) return null;
  if (failed) {
    return (
      <p>
        <a href={src} target="_blank" rel="noreferrer">
          View media
        </a>
      </p>
    );
  }
  const image = (
    <img
      className={openable ? className : `media-frame ${className}`.trim()}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
  if (!openable) return image;
  return (
    <a className="pf-project-media-link" href={src} target="_blank" rel="noreferrer" aria-label="Open full-size image">
      {image}
    </a>
  );
}

function categoriesWithContent(categories: SkillCategory[] | null | undefined) {
  return (categories ?? []).filter(
    (category) => category.category?.trim() || (category.skills ?? []).some((skill) => skill.skill?.trim()),
  );
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`.trim()}>
      {children}
    </div>
  );
}

function SectionBlock({
  id,
  title,
  children,
  className = "",
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`pf-section ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <Reveal>
        <header className="pf-section-head">
          <h2 id={`${id}-title`}>{title}</h2>
        </header>
        {children}
      </Reveal>
    </section>
  );
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function LocationPinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7.2 4.8h2.4l1.2 3.6-1.5 1.5a12.6 12.6 0 0 0 5.8 5.8l1.5-1.5 3.6 1.2v2.4c0 .7-.5 1.2-1.2 1.2A14.4 14.4 0 0 1 4.8 6c0-.7.5-1.2 1.2-1.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="m4.5 7.5 7.5 5.5 7.5-5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CopyContactRow({
  value,
  href,
  label,
  icon,
  tone = "muted",
}: {
  value: string;
  href: string;
  label: string;
  icon?: ReactNode;
  tone?: "muted" | "accent";
}) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={`pf-copy-row is-${tone}`}>
      {icon ? (
        <span className="pf-aside-detail-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <a className="pf-copy-value" href={href}>
        {value}
      </a>
      <button
        type="button"
        className={`pf-copy-btn ${copied ? "is-copied" : ""}`}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        title={copied ? "Copied" : `Copy ${label}`}
        onClick={() => void copyValue()}
      >
        <CopyIcon />
      </button>
    </div>
  );
}

function ExperienceTimeline({ userName, items }: { userName: string; items: Experience[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0.08);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }

    function update() {
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const start = viewport * 0.72;
      const end = viewport * 0.28;
      const traveled = start - rect.top;
      const span = Math.max(rect.height - (start - end), 1);
      setProgress(Math.min(1, Math.max(0.08, traveled / span)));
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  const ordered = sortExperiences(items);

  return (
    <div ref={rootRef} className="pf-timeline" style={{ "--pf-timeline-progress": String(progress) } as CSSProperties}>
      <div className="pf-timeline-track" aria-hidden="true">
        <span className="pf-timeline-track-base" />
        <span className="pf-timeline-track-fill" />
      </div>
      {ordered.map((item, index) => {
        const logo = publicAssetUrl(userName, item.companyLogoAssetId);
        const pointActive = progress >= (index + 0.35) / Math.max(ordered.length, 1) || index === 0;
        const period = formatPeriod(
          item.startMonth,
          item.startYear,
          item.endMonth,
          item.endYear,
          Boolean(item.currentlyWorking),
        );
        const company = item.company?.trim() || "";
        const employmentType = item.employmentType?.trim() || "";
        const address = item.location?.trim() || "";
        return (
          <article key={item.id} className={`pf-timeline-item ${pointActive ? "is-active" : ""}`}>
            <div className="pf-timeline-path" aria-hidden="true">
              <span className="pf-timeline-dot" />
            </div>
            <div className="pf-timeline-content">
              <div className="pf-timeline-media">
                {logo ? (
                  <img className="pf-logo" src={logo} alt="" />
                ) : (
                  <span className="pf-logo pf-logo-fallback" aria-hidden="true" />
                )}
                <div className="pf-timeline-media-copy">
                  {item.title?.trim() ? <h3 className="pf-timeline-role">{item.title}</h3> : null}
                  {company || employmentType ? (
                    <p className="pf-timeline-org-row">
                      {company ? <span className="pf-subhead">{company}</span> : null}
                      {employmentType ? <span className="muted">{employmentType}</span> : null}
                    </p>
                  ) : null}
                </div>
              </div>
              {period || address ? (
                <div className="pf-timeline-meta-stack">
                  {period ? <p className="muted pf-timeline-meta">{period}</p> : null}
                  {address ? <p className="muted pf-timeline-meta">{address}</p> : null}
                </div>
              ) : null}
              {item.description?.trim() ? <p className="pf-prose">{item.description}</p> : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ProjectShowcase({ userName, projects }: { userName: string; projects: Project[] }) {
  const [projectIndex, setProjectIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const safeProjectIndex = Math.min(projectIndex, Math.max(projects.length - 1, 0));
  const project = projects[safeProjectIndex];
  const mediaIds = project?.mediaAssetIds ?? [];
  const safeImageIndex = mediaIds.length ? Math.min(imageIndex, mediaIds.length - 1) : 0;
  const activeAssetId = mediaIds[safeImageIndex];

  useEffect(() => {
    setImageIndex(0);
  }, [safeProjectIndex, project?.id]);

  if (!project) return null;

  function showPrevProject() {
    setProjectIndex((current) => (current - 1 + projects.length) % projects.length);
  }

  function showNextProject() {
    setProjectIndex((current) => (current + 1) % projects.length);
  }

  function showPrevImage() {
    if (!mediaIds.length) return;
    setImageIndex((current) => (current - 1 + mediaIds.length) % mediaIds.length);
  }

  function showNextImage() {
    if (!mediaIds.length) return;
    setImageIndex((current) => (current + 1) % mediaIds.length);
  }

  return (
    <div className="pf-project-showcase">
      <article className="pf-project-card">
        <div className="pf-project-copy">
          {project.title?.trim() ? <h3>{project.title}</h3> : null}
          <p className="muted">{formatPeriod(project.startMonth, project.startYear, project.endMonth, project.endYear)}</p>
          {project.projectDescription?.trim() ? <p className="pf-prose">{project.projectDescription}</p> : null}
          {project.rolesAndResponsibilities?.trim() ? (
            <p className="pf-prose">{project.rolesAndResponsibilities}</p>
          ) : null}
          {splitList(project.techStack).length ? (
            <ul className="pills">
              {splitList(project.techStack).map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          ) : null}
        </div>

        {activeAssetId != null ? (
          <div className="pf-project-gallery" aria-roledescription="carousel" aria-label="Project images">
            {mediaIds.length > 1 ? (
              <button
                type="button"
                className="pf-carousel-btn is-prev"
                aria-label="Previous image"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  showPrevImage();
                }}
              >
                <span className="pf-arrow" aria-hidden="true">
                  ‹
                </span>
              </button>
            ) : null}
            <PublicAssetMedia
              key={`${project.id}-${activeAssetId}`}
              userName={userName}
              assetId={activeAssetId}
              openable
              className="pf-project-hero-image"
            />
            {mediaIds.length > 1 ? (
              <button
                type="button"
                className="pf-carousel-btn is-next"
                aria-label="Next image"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  showNextImage();
                }}
              >
                <span className="pf-arrow" aria-hidden="true">
                  ›
                </span>
              </button>
            ) : null}
          </div>
        ) : null}
      </article>

      {projects.length > 1 ? (
        <div className="pf-project-pager" role="navigation" aria-label="Project pagination">
          <button type="button" className="pf-pager-btn" aria-label="Previous project" onClick={showPrevProject}>
            <span className="pf-arrow" aria-hidden="true">
              ‹
            </span>
          </button>
          <p className="pf-pager-status" aria-live="polite">
            <span className="pf-pager-current">{safeProjectIndex + 1}</span>
            <span className="pf-pager-sep"> / </span>
            <span className="pf-pager-total">{projects.length}</span>
          </p>
          <button type="button" className="pf-pager-btn" aria-label="Next project" onClick={showNextProject}>
            <span className="pf-arrow" aria-hidden="true">
              ›
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

function PortfolioLoader() {
  return (
    <div className="pf-boot" aria-busy="true" aria-live="polite">
      <div className="pf-boot-card">
        <Wordmark />
        <p>Loading portfolio</p>
        <div className="pf-boot-bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}

function ContactForm({ userName }: { userName: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const emailError = validateEmail(email.trim(), true);
    if (!name.trim()) return setError("Name is required.");
    if (emailError) return setError(emailError);
    if (!message.trim()) return setError("Message is required.");
    if (message.trim().length > 3000) return setError("Message must not exceed 3000 characters.");
    setPending(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await sendContactMessage(userName, {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      const messageText =
        typeof result === "string"
          ? result
          : result && typeof result === "object" && "message" in result && typeof result.message === "string"
            ? result.message
            : "Message sent successfully.";
      setSuccess(messageText);
      setName("");
      setEmail("");
      setMessage("");
    } catch (caught) {
      setError(errorMessage(caught, "The message could not be sent."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="pf-contact-form stack" onSubmit={onSubmit} noValidate>
      <h3>Send a message</h3>
      <FormBanner message={error} />
      <SuccessNote message={success} />
      <TextField id="visitor-name" label="Name" value={name} onChange={setName} required autoComplete="name" />
      <TextField id="visitor-email" label="Email" type="email" value={email} onChange={setEmail} required autoComplete="email" />
      <TextArea
        id="visitor-message"
        label="Message"
        value={message}
        onChange={(value) => setMessage(value.slice(0, 3000))}
        required
        maxLength={3000}
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}

function PortfolioThemeToggle({ preview }: { preview: boolean }) {
  const visitor = useVisitorTheme();
  const admin = useAdminAppearance();
  if (preview) {
    return <ThemeModeSwitch theme={admin.theme} onChange={admin.setTheme} label="Color theme" />;
  }
  return <ThemeModeSwitch theme={visitor.theme} onChange={visitor.setTheme} label="Color theme" />;
}

export type PublicPortfolioProps = {
  userName?: string;
  mode?: "public" | "preview";
  sectionOrder?: SectionId[];
  hiddenSections?: SectionId[];
};

export function PublicPortfolio({
  userName: userNameProp,
  mode = "public",
  sectionOrder,
  hiddenSections,
}: PublicPortfolioProps = {}) {
  const configuredUserName = getPortfolioUserName();
  const userName = userNameProp || configuredUserName;
  const preview = mode === "preview";
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(userName));
  const [attempt, setAttempt] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  const fromApi = useMemo(() => {
    if (!portfolio?.settings) return null;
    return applySettingsResponse(portfolio.settings, SECTION_IDS);
  }, [portfolio]);

  const order = useMemo((): SectionId[] => {
    if (sectionOrder?.length) return sectionOrder;
    if (fromApi) return fromApi.order.filter(isSectionId);
    return [...SECTION_IDS];
  }, [sectionOrder, fromApi]);

  const hidden = useMemo(() => {
    const list = hiddenSections ?? fromApi?.hidden.filter(isSectionId) ?? [];
    return new Set(list);
  }, [hiddenSections, fromApi]);

  const sectionAllowed = (id: SectionId) => !hidden.has(id);

  useEffect(() => {
    if (!userName) return;
    const controller = new AbortController();
    let activeRequest = true;
    loadPortfolio(userName, controller.signal)
      .then((data) => {
        if (!activeRequest) return;
        setPortfolio(data);
        setError(null);
      })
      .catch((caught) => {
        if (!activeRequest || (caught instanceof DOMException && caught.name === "AbortError")) return;
        const message =
          caught instanceof ApiError && /not found/i.test(caught.message)
            ? "This portfolio is not available yet."
            : errorMessage(caught, "The portfolio could not be loaded.");
        setError(message);
        setPortfolio(null);
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });
    return () => {
      activeRequest = false;
      controller.abort();
    };
  }, [userName, attempt]);

  useEffect(() => {
    if (!fromApi) return;
    writeSiteBrand({
      theme: fromApi.theme,
      accent: fromApi.accent,
      userName: userName || undefined,
    });
    if (preview) return;
    applyPublicAccent(fromApi.accent);
  }, [preview, fromApi, userName]);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.id);
    const nodes = ids.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0.12, 0.35, 0.55] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [portfolio, loading]);

  const bodyOrder = useMemo(() => {
    const preferred: SectionId[] = [
      "profile",
      "experience",
      "projects",
      "skills",
      "credentials",
      "activities",
      "education",
      "contact",
    ];
    const ranked = preferred.filter((id) => order.includes(id));
    const extras = order.filter((id) => !preferred.includes(id) && id !== "resume" && id !== "links");
    return [...ranked, ...extras];
  }, [order]);

  function scrollToSection(id: string) {
    const node = document.getElementById(id);
    if (!node) return;
    const nav = document.querySelector(".pf-nav");
    const navHeight = nav instanceof HTMLElement ? nav.offsetHeight : 72;
    const top = window.scrollY + node.getBoundingClientRect().top - navHeight;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    setActive(id);
    setMenuOpen(false);
  }

  if (!userName) {
    return (
      <main id="content" className="page">
        <section className="clay panel">
          <Wordmark />
          <h1>Portfolio username is not configured</h1>
          <p className="auth-copy">
            Set NEXT_PUBLIC_PORTFOLIO_USERNAME in frontend/.env.local to the admin username, then restart the dev server.
          </p>
          <Link href="/login" className="btn btn-primary">
            Open the studio
          </Link>
        </section>
      </main>
    );
  }

  const admin = portfolio?.admin;
  const name = fullName(admin?.firstName, admin?.lastName);
  const address = admin?.adminAddressResponseDTO;
  const location = formatPlace([address?.city, address?.state, address?.country]);
  const portrait = publicAssetUrl(userName, admin?.profileImageAssetId);
  const skills = categoriesWithContent(portfolio?.skills?.categories);
  const logoHref = preview ? "/admin" : "#home";
  const educationLatest = latestEducation(portfolio?.education);
  const educationLogo = publicAssetUrl(userName, educationLatest?.schoolLogoAssetId);

  if (loading) {
    return (
      <div className={`pf-root ${preview ? "is-preview" : ""}`}>
        <PortfolioLoader />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`pf-root ${preview ? "is-preview" : ""}`}>
        <main id="content" className="page">
          <ErrorState
            message={error}
            onRetry={() => {
              setLoading(true);
              setAttempt((value) => value + 1);
            }}
          />
        </main>
      </div>
    );
  }

  if (!portfolio || !admin) {
    return (
      <div className={`pf-root ${preview ? "is-preview" : ""}`}>
        <PortfolioLoader />
      </div>
    );
  }

  return (
    <div className={`pf-root ${preview ? "is-preview" : ""}`}>
      <header className="pf-nav">
        <div className="pf-nav-start">
          <Wordmark href={logoHref} />
          <button
            type="button"
            className="pf-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="pf-section-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
        </div>
        <div className={`pf-nav-drawer ${menuOpen ? "is-open" : ""}`}>
          <nav id="pf-section-nav" className="pf-section-nav" aria-label="Portfolio sections">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="pf-nav-link"
                aria-current={active === item.id ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="pf-nav-tools">
          <PortfolioThemeToggle preview={preview} />
        </div>
      </header>

      <main id="content" className="pf-shell">
          <section id="home" className="pf-home">
            <div className="pf-home-inner">
              <Reveal className="pf-home-copy">
                <div className="pf-home-identity">
                  <h1>{name || "Portfolio"}</h1>
                  {admin.currentPosition?.trim() ? (
                    <p className="pf-home-position">{admin.currentPosition}</p>
                  ) : null}
                  {admin.headLine?.trim() ? <p className="pf-home-headline">{admin.headLine}</p> : null}
                </div>
                <blockquote className="pf-home-quote">
                  <p>
                    {HOME_QUOTE_LINE_1}
                    <br />
                    {HOME_QUOTE_LINE_2}
                  </p>
                </blockquote>
              </Reveal>
              <Reveal className="pf-home-visual">
                {portrait ? (
                  <img className="pf-portrait" src={portrait} alt={name ? `${name} profile photo` : "Profile photo"} />
                ) : (
                  <div className="pf-monogram" aria-hidden="true">
                    {initials(admin.firstName, admin.lastName)}
                  </div>
                )}
              </Reveal>
            </div>
          </section>

          <div className="pf-layout">
            <div className="pf-main">
              {bodyOrder.map((sectionId) => {
                if (!sectionAllowed(sectionId) || sectionId === "contact") return null;

                if (sectionId === "profile") {
                  return (
                    <SectionBlock key="about" id="about" title="About">
                      {admin.about?.trim() ? (
                        <p className="pf-prose">{admin.about}</p>
                      ) : (
                        <p className="muted">About details coming soon.</p>
                      )}
                    </SectionBlock>
                  );
                }

                if (sectionId === "experience") {
                  if (!portfolio.experience?.length) return null;
                  return (
                    <SectionBlock key="experience" id="experience" title="Experience">
                      <ExperienceTimeline userName={userName} items={portfolio.experience} />
                    </SectionBlock>
                  );
                }

                if (sectionId === "projects") {
                  if (!portfolio.project?.length) return null;
                  return (
                    <SectionBlock key="projects" id="projects" title="Projects">
                      <ProjectShowcase userName={userName} projects={portfolio.project} />
                    </SectionBlock>
                  );
                }

                if (sectionId === "skills") {
                  if (!skills.length) return null;
                  return (
                    <SectionBlock key="skills" id="skills" title="Skills">
                      <div className="pf-skill-grid">
                        {skills.map((category) => (
                          <Reveal key={category.id}>
                            <article className="pf-skill-card">
                              <h3>{category.category?.trim() || "Skills"}</h3>
                              <ul className="pf-skill-chips">
                                {(category.skills ?? [])
                                  .map((skill) => ({ id: skill.id, name: skill.skill?.trim() ?? "" }))
                                  .filter((skill) => skill.name)
                                  .map((skill) => (
                                    <SkillChip key={skill.id} name={skill.name} />
                                  ))}
                              </ul>
                            </article>
                          </Reveal>
                        ))}
                      </div>
                    </SectionBlock>
                  );
                }

                if (sectionId === "credentials") {
                  if (!portfolio.licenseAndCertification?.length) return null;
                  return (
                    <SectionBlock key="credentials" id="credentials" title="Licenses and certifications">
                      <div className="pf-entry-stack">
                        {portfolio.licenseAndCertification.map((item) => {
                          const logo = publicAssetUrl(userName, item.orgLogoAssetId);
                          const certificate = publicAssetUrl(userName, item.certificateAssetId);
                          return (
                            <article key={item.id} className="pf-entry reveal-child">
                              <div className="pf-entry-head">
                                {logo ? <img className="pf-logo" src={logo} alt="" /> : null}
                                <div>
                                  <h3>{item.name}</h3>
                                  <p className="pf-subhead">{item.issuingOrganisation}</p>
                                  <p className="muted">
                                    {formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear)}
                                  </p>
                                  {item.credentialId ? <p>Credential ID: {item.credentialId}</p> : null}
                                  {certificate ? (
                                    <a href={certificate} target="_blank" rel="noreferrer">
                                      View certificate
                                    </a>
                                  ) : null}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </SectionBlock>
                  );
                }

                if (sectionId === "activities") {
                  if (!portfolio.activity?.length) return null;
                  return (
                    <SectionBlock key="activities" id="activities" title="Activities">
                      <div className="pf-entry-stack">
                        {portfolio.activity.map((item) => (
                          <article key={item.id} className="pf-entry reveal-child">
                            {item.activityDescription?.trim() ? <p className="pf-prose">{item.activityDescription}</p> : null}
                            {(item.mediaAssetIds ?? []).map((assetId) => (
                              <PublicAssetMedia key={assetId} userName={userName} assetId={assetId} />
                            ))}
                          </article>
                        ))}
                      </div>
                    </SectionBlock>
                  );
                }

                if (sectionId === "education") {
                  if (!portfolio.education?.length) return null;
                  return (
                    <SectionBlock key="education" id="education" title="Education">
                      <div className="pf-entry-stack">
                        {portfolio.education.map((item) => {
                          const logo = publicAssetUrl(userName, item.schoolLogoAssetId);
                          return (
                            <article key={item.id} className="pf-entry reveal-child">
                              <div className="pf-entry-head">
                                {logo ? <img className="pf-logo" src={logo} alt="" /> : null}
                                <div>
                                  <h3>{item.degree || item.school}</h3>
                                  <p className="pf-subhead">
                                    {[item.school, item.university, item.fieldOfStudy].filter(Boolean).join(" · ")}
                                  </p>
                                  <p className="muted">
                                    {formatPeriod(item.startMonth, item.startYear, item.endMonth, item.endYear)}
                                  </p>
                                  {item.grade?.trim() ? <p>Grade: {item.grade}</p> : null}
                                  {item.description?.trim() ? <p className="pf-prose">{item.description}</p> : null}
                                  {splitList(item.skills).length ? (
                                    <ul className="pills">
                                      {splitList(item.skills).map((skill) => (
                                        <li key={skill}>{skill}</li>
                                      ))}
                                    </ul>
                                  ) : null}
                                  {item.activities?.trim() ? <p className="pf-prose">{item.activities}</p> : null}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </SectionBlock>
                  );
                }

                return null;
              })}
            </div>

            <aside className="pf-aside" aria-label="Supporting details">
              <Reveal>
                <div className="pf-aside-card pf-aside-profile">
                  <p className="pf-aside-name-row">
                    {name ? <span className="pf-aside-name">{name}</span> : null}
                    {admin.pronoun?.trim() ? <span className="pf-aside-pronoun">{admin.pronoun}</span> : null}
                  </p>
                  {admin.currentPosition?.trim() ? <p className="pf-aside-position">{admin.currentPosition}</p> : null}
                  {location || portfolio.contact?.phone || portfolio.contact?.email ? (
                    <div className="pf-aside-contact-stack">
                      {location ? (
                        <p className="pf-aside-detail is-location">
                          <span className="pf-aside-detail-icon" aria-hidden="true">
                            <LocationPinIcon />
                          </span>
                          <span>{location}</span>
                        </p>
                      ) : null}
                      {portfolio.contact?.phone ? (
                        <CopyContactRow
                          value={portfolio.contact.phone}
                          href={`tel:${portfolio.contact.phone}`}
                          label="mobile"
                          icon={<PhoneIcon />}
                          tone="muted"
                        />
                      ) : null}
                      {portfolio.contact?.email ? (
                        <CopyContactRow
                          value={portfolio.contact.email}
                          href={`mailto:${portfolio.contact.email}`}
                          label="email"
                          icon={<MailIcon />}
                          tone="muted"
                        />
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Reveal>

              {educationLatest ? (
                <Reveal>
                  <div className="pf-aside-card pf-aside-media-card">
                    {educationLogo ? (
                      <img className="pf-aside-thumb" src={educationLogo} alt="" />
                    ) : (
                      <span className="pf-aside-thumb pf-aside-thumb-fallback" aria-hidden="true" />
                    )}
                    <div className="pf-aside-media-copy">
                      {educationLatest.degree?.trim() ? <p className="pf-aside-degree">{educationLatest.degree}</p> : null}
                      {educationLatest.school?.trim() ? <p className="pf-aside-school">{educationLatest.school}</p> : null}
                      {educationLatest.university?.trim() || educationLatest.endYear ? (
                        <div className="pf-aside-edu-meta">
                          {educationLatest.university?.trim() ? (
                            <p className="muted pf-aside-university">{educationLatest.university}</p>
                          ) : null}
                          {educationLatest.endYear ? (
                            <p className="muted pf-aside-year">{educationLatest.endYear}</p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              ) : null}

              {portfolio.link?.length && sectionAllowed("links") ? (
                <Reveal>
                  <div className="pf-aside-card">
                    <h3>Links</h3>
                    <ul className="pf-aside-links">
                      {portfolio.link.map((item) => {
                        const href = safeHttpUrl(item.url);
                        const label = linkLabel(item.url);
                        const logo = publicAssetUrl(userName, item.platformLogoAssetId);
                        return (
                          <li key={item.id}>
                            {href ? (
                              <a href={href} target="_blank" rel="noreferrer" className="pf-aside-link">
                                {logo ? <img src={logo} alt="" /> : <span aria-hidden="true">{label.slice(0, 1)}</span>}
                                <span>{label}</span>
                              </a>
                            ) : (
                              <span className="pf-aside-link">{label}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </Reveal>
              ) : null}

              {portfolio.resume && sectionAllowed("resume") ? (
                <Reveal>
                  <div className="pf-aside-card">
                    <h3>Resume</h3>
                    <div className="pf-resume-row">
                      <a
                        className="pf-resume-file"
                        href={publicResumeUrl(userName)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {portfolio.resume.fileName?.trim() || "Resume"}
                      </a>
                      <button
                        type="button"
                        className="pf-resume-icon-btn"
                        aria-label="Download resume"
                        onClick={() => {
                          void fetch(publicResumeUrl(userName))
                            .then((response) => {
                              if (!response.ok) throw new Error("unavailable");
                              return response.blob();
                            })
                            .then((blob) => downloadBlob(blob, portfolio.resume?.fileName || "resume.pdf"))
                            .catch(() => {
                              window.open(publicResumeUrl(userName), "_blank", "noopener,noreferrer");
                            });
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M12 3v10.5M8.5 10.5 12 14l3.5-3.5M6 18h12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </Reveal>
              ) : null}
            </aside>
          </div>

          {sectionAllowed("contact") ? (
            <section id="contact" className="pf-contact">
              <Reveal>
                <header className="pf-section-head">
                  <h2 id="contact-title">Contact</h2>
                </header>
                <div className="pf-contact-grid">
                  <article className="pf-contact-info">
                    <p className="pf-contact-lead">Feel free to get in touch anytime.</p>
                    <div className="pf-contact-info-cols">
                      {location ? (
                        <div className="pf-contact-info-col">
                          <h3 className="pf-contact-info-heading">Location:</h3>
                          <p className="pf-contact-detail">
                            <span className="pf-contact-icon" aria-hidden="true">
                              <LocationPinIcon />
                            </span>
                            <span>{location}</span>
                          </p>
                        </div>
                      ) : null}
                      {portfolio.contact?.phone || portfolio.contact?.email ? (
                        <div className="pf-contact-info-col">
                          <h3 className="pf-contact-info-heading">Contact:</h3>
                          {portfolio.contact?.phone ? (
                            <p className="pf-contact-detail">
                              <span className="pf-contact-icon" aria-hidden="true">
                                <PhoneIcon />
                              </span>
                              <a href={`tel:${portfolio.contact.phone}`}>{portfolio.contact.phone}</a>
                            </p>
                          ) : null}
                          {portfolio.contact?.email ? (
                            <p className="pf-contact-detail">
                              <span className="pf-contact-icon" aria-hidden="true">
                                <MailIcon />
                              </span>
                              <a href={`mailto:${portfolio.contact.email}`}>{portfolio.contact.email}</a>
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </article>
                  <ContactForm userName={userName} />
                </div>
              </Reveal>
            </section>
          ) : null}
        </main>

      <SiteFooter className="pf-footer" />
    </div>
  );
}
