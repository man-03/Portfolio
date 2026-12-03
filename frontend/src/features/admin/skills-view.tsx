"use client";

import { useEffect, useState } from "react";
import { Button, TextField } from "@/components/ui/controls";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, FormBanner, LoadingBlock } from "@/components/ui/feedback";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/hooks/use-toast";
import { errorMessage } from "@/lib/errors";
import { adminApi } from "@/services/admin-api";
import type { SkillsRequest } from "@/types/portfolio";

type DraftSkill = { key: string; id?: number; skill: string };
type DraftCategory = { key: string; id?: number; category: string; skills: DraftSkill[] };

function newKey() {
  return crypto.randomUUID();
}

function emptyCategory(): DraftCategory {
  return { key: newKey(), category: "", skills: [{ key: newKey(), skill: "" }] };
}

export function SkillsView() {
  const session = useSession();
  const toast = useToast();
  const [categories, setCategories] = useState<DraftCategory[]>([]);
  const [mode, setMode] = useState<"create" | "update">("create");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!session) return;
    let active = true;
    adminApi
      .getSkills(session.userName)
      .then((skills) => {
        if (!active) return;
        const next = (skills.categories ?? []).map((category) => ({
          key: newKey(),
          id: category.id,
          category: category.category ?? "",
          skills: (category.skills ?? []).map((skill) => ({
            key: newKey(),
            id: skill.id,
            skill: skill.skill ?? "",
          })),
        }));
        setCategories(next);
        setMode(next.length ? "update" : "create");
        setStatus("ready");
      })
      .catch((caught) => {
        if (!active) return;
        setStatus("error");
        setError(errorMessage(caught, "Skills could not be loaded."));
      });
    return () => {
      active = false;
    };
  }, [session, reloadKey]);

  if (!session) return null;

  function payload(): SkillsRequest {
    return {
      categories: categories.map((category) => ({
        id: category.id,
        category: category.category.trim(),
        skills: category.skills
          .filter((skill) => skill.skill.trim())
          .map((skill) => ({ id: skill.id, skill: skill.skill.trim() })),
      })),
    };
  }

  function validate() {
    if (categories.some((category) => !category.category.trim())) {
      return "Every domain needs a name.";
    }
    if (categories.some((category) => category.skills.every((skill) => !skill.skill.trim()))) {
      return "Every domain needs at least one skill.";
    }
    return null;
  }

  async function save(nextMode = mode) {
    if (!session) return;
    const validation = categories.length ? validate() : null;
    if (validation) {
      setFormError(validation);
      return;
    }
    if (!categories.length && nextMode === "create") {
      setFormError("Add a domain before saving.");
      return;
    }
    setPending(true);
    setFormError(null);
    try {
      const body = payload();
      const saved = nextMode === "create"
        ? await adminApi.createSkills(session.userName, body)
        : await adminApi.updateSkills(session.userName, body);
      const next = (saved.categories ?? []).map((category) => ({
        key: newKey(),
        id: category.id,
        category: category.category ?? "",
        skills: (category.skills ?? []).map((skill) => ({ key: newKey(), id: skill.id, skill: skill.skill ?? "" })),
      }));
      setCategories(next);
      setMode(next.length ? "update" : "create");
      setConfirmClear(false);
      toast.success("Skills saved.");
    } catch (caught) {
      setFormError(errorMessage(caught, "Skills could not be saved."));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="stack">
      <header className="page-intro spread">
        <div>
          <h1>Skills</h1>
          <p>Domains and skills are saved together. Removing a domain here deletes it on the next save.</p>
        </div>
        <Button onClick={() => setCategories((current) => [...current, emptyCategory()])}>Add domain</Button>
      </header>
      {status === "loading" ? <LoadingBlock label="Loading skills" /> : null}
      {status === "error" ? <ErrorState message={error ?? "Skills could not be loaded."} onRetry={() => { setStatus("loading"); setReloadKey((value) => value + 1); }} /> : null}
      {status === "ready" ? (
        <>
          <FormBanner message={formError} />
          {categories.length === 0 ? (
            <EmptyState title="No skill domains yet" description="Add a domain to show skills on the portfolio." />
          ) : (
            <div className="skill-editor">
              {categories.map((category, categoryIndex) => {
                const rows = category.skills.length ? category.skills : [{ key: `${category.key}-empty`, skill: "" }];
                return (
                <article key={category.key} className="panel clay stack">
                  <TextField
                    id={`category-${category.key}`}
                    label="Domain"
                    value={category.category}
                    onChange={(value) =>
                      setCategories((current) =>
                        current.map((item, index) => (index === categoryIndex ? { ...item, category: value } : item)),
                      )
                    }
                    required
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
                                  setCategories((current) =>
                                    current.map((item, index) => {
                                      if (index !== categoryIndex) return item;
                                      const skills = item.skills.length
                                        ? item.skills.map((entry, entryIndex) =>
                                            entryIndex === skillIndex ? { ...entry, skill: value } : entry,
                                          )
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
                                  setCategories((current) =>
                                    current.map((item, index) => {
                                      if (index !== categoryIndex) return item;
                                      const next = item.skills.filter((entry) => entry.key !== skill.key);
                                      return { ...item, skills: next.length ? next : [{ key: newKey(), skill: "" }] };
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
                                  setCategories((current) =>
                                    current.map((item, index) =>
                                      index === categoryIndex
                                        ? {
                                            ...item,
                                            skills: [
                                              ...(item.skills.length ? item.skills : [{ key: skill.key, skill: skill.skill }]),
                                              { key: newKey(), skill: "" },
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
                    <Button
                      variant="ghost"
                      onClick={() => setCategories((current) => current.filter((item) => item.key !== category.key))}
                    >
                      Remove domain
                    </Button>
                  </div>
                </article>
              );
              })}
            </div>
          )}
          <div className="row">
            <Button
              onClick={() => {
                if (!categories.length && mode === "update") {
                  setConfirmClear(true);
                  return;
                }
                void save();
              }}
              disabled={pending}
            >
              {pending ? "Saving..." : "Save skills"}
            </Button>
          </div>
        </>
      ) : null}
      <ConfirmDialog
        open={confirmClear}
        title="Remove all skills?"
        description="Saving an empty list removes every skill domain from the portfolio."
        confirmLabel="Remove skills"
        pending={pending}
        onConfirm={() => void save("update")}
        onClose={() => {
          if (!pending) setConfirmClear(false);
        }}
      />
    </section>
  );
}
