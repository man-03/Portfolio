"use client";

import { useState } from "react";
import { resolveSkillIconSlug, skillIconUrl } from "@/lib/skill-icons";

function GenericSkillIcon() {
  return (
    <svg className="pf-skill-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" opacity="0.16" />
      <path
        d="M8.5 15.5 12 8l3.5 7.5M10 13h4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SkillChip({ name }: { name: string }) {
  const slug = resolveSkillIconSlug(name);
  const [failed, setFailed] = useState(!slug);

  return (
    <li className="pf-skill-chip">
      {failed || !slug ? (
        <GenericSkillIcon />
      ) : (
        <img
          className="pf-skill-icon"
          src={skillIconUrl(slug)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      <span>{name}</span>
    </li>
  );
}
