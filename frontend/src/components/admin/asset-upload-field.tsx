"use client";

import { useEffect, useRef, useState } from "react";
import { adminApi } from "@/services/admin-api";
import { errorMessage } from "@/lib/errors";
import type { AssetMeta } from "@/types/portfolio";

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 13h8l1-13" />
    </svg>
  );
}

type Props = {
  userName: string;
  label: string;
  assetId: number | null;
  fileName?: string | null;
  accept?: string;
  onChange: (assetId: number | null, meta?: AssetMeta | null) => void;
  disabled?: boolean;
};

export async function openAdminAsset(userName: string, assetId: number) {
  const file = await adminApi.viewAsset(userName, assetId);
  const url = URL.createObjectURL(file.blob);
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function AssetUploadField({
  userName,
  label,
  assetId,
  fileName,
  accept = "image/jpeg,image/png,image/webp,image/gif,application/pdf",
  onChange,
  disabled,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localName, setLocalName] = useState(fileName ?? null);

  useEffect(() => {
    if (fileName) {
      setLocalName(fileName);
      return;
    }
    if (assetId == null) {
      setLocalName(null);
      return;
    }
    let active = true;
    adminApi
      .getAssetMeta(userName, assetId)
      .then((meta) => {
        if (active) setLocalName(meta.fileName?.trim() || null);
      })
      .catch(() => {
        if (active) setLocalName(null);
      });
    return () => {
      active = false;
    };
  }, [fileName, assetId, userName]);

  async function onFile(file: File | null) {
    if (!file) return;
    setPending(true);
    setError(null);
    try {
      const meta = await adminApi.uploadAsset(userName, file);
      setLocalName(meta.fileName);
      onChange(meta.id, meta);
    } catch (caught) {
      setError(errorMessage(caught, "Upload failed."));
    } finally {
      setPending(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function view() {
    if (assetId == null) return;
    setPending(true);
    try {
      await openAdminAsset(userName, assetId);
    } catch (caught) {
      setError(errorMessage(caught, "Could not open file."));
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (assetId == null) return;
    setPending(true);
    setError(null);
    try {
      // Clear reference first via parent; physical delete may fail if still referenced.
      onChange(null, null);
      setLocalName(null);
      try {
        await adminApi.deleteAsset(userName, assetId);
      } catch {
        // Reference cleared; orphan cleanup can be ignored if FK still held elsewhere.
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="field">
      <span className="field-label-text">{label}</span>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept={accept}
        disabled={disabled || pending}
        onChange={(event) => void onFile(event.target.files?.[0] ?? null)}
      />
      <div className="resume-file-card" style={{ marginTop: 0 }}>
        {assetId != null ? (
          <>
            <button type="button" className="resume-file-name" onClick={() => void view()} disabled={pending}>
              {localName || fileName || "Uploaded file"}
            </button>
            <div className="resume-file-actions">
              <button
                type="button"
                className="resume-action resume-action-download"
                disabled={pending}
                onClick={() => inputRef.current?.click()}
                title="Replace"
                aria-label="Replace file"
              >
                ↻
              </button>
              <button
                type="button"
                className="resume-action resume-action-delete"
                disabled={pending}
                onClick={() => void remove()}
                title="Remove"
                aria-label="Remove file"
              >
                <TrashIcon />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            className="resume-file-name"
            disabled={disabled || pending}
            onClick={() => inputRef.current?.click()}
          >
            {pending ? "Uploading…" : "Choose file"}
          </button>
        )}
      </div>
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
}

type MediaProps = {
  userName: string;
  label: string;
  assetIds: number[];
  accept?: string;
  onChange: (assetIds: number[]) => void;
  disabled?: boolean;
};

export function MediaAssetsField({
  userName,
  label,
  assetIds,
  accept = "image/jpeg,image/png,image/webp,image/gif,application/pdf",
  onChange,
  disabled,
}: MediaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [names, setNames] = useState<Record<number, string>>({});

  useEffect(() => {
    let active = true;
    const missing = assetIds.filter((id) => !names[id]);
    if (!missing.length) return;
    void Promise.all(
      missing.map(async (id) => {
        try {
          const meta = await adminApi.getAssetMeta(userName, id);
          return [id, meta.fileName?.trim() || "Uploaded file"] as const;
        } catch {
          return [id, "Uploaded file"] as const;
        }
      }),
    ).then((entries) => {
      if (!active) return;
      setNames((current) => {
        const next = { ...current };
        for (const [id, name] of entries) next[id] = name;
        return next;
      });
    });
    return () => {
      active = false;
    };
    // intentionally omit `names` so resolved ids are not re-fetched in a loop
  }, [assetIds, userName]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setPending(true);
    setError(null);
    try {
      const metas = await adminApi.uploadAssets(userName, Array.from(files));
      setNames((current) => {
        const next = { ...current };
        for (const meta of metas) next[meta.id] = meta.fileName?.trim() || "Uploaded file";
        return next;
      });
      onChange([...assetIds, ...metas.map((meta) => meta.id)]);
    } catch (caught) {
      setError(errorMessage(caught, "Upload failed."));
    } finally {
      setPending(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function view(assetId: number) {
    setPending(true);
    try {
      await openAdminAsset(userName, assetId);
    } catch (caught) {
      setError(errorMessage(caught, "Could not open file."));
    } finally {
      setPending(false);
    }
  }

  async function remove(assetId: number) {
    setPending(true);
    setError(null);
    try {
      onChange(assetIds.filter((id) => id !== assetId));
      setNames((current) => {
        const next = { ...current };
        delete next[assetId];
        return next;
      });
      try {
        await adminApi.deleteAsset(userName, assetId);
      } catch {
        // Reference cleared; orphan cleanup can be ignored if FK still held elsewhere.
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="field" style={{ gridColumn: "1 / -1" }}>
      <span className="field-label-text">{label}</span>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept={accept}
        multiple
        disabled={disabled || pending}
        onChange={(event) => void onFiles(event.target.files)}
      />
      <div className="stack" style={{ gap: "0.5rem", marginTop: 0 }}>
        {assetIds.map((assetId) => (
          <div key={assetId} className="resume-file-card" style={{ marginTop: 0 }}>
            <button type="button" className="resume-file-name" onClick={() => void view(assetId)} disabled={pending}>
              {names[assetId] || "Uploaded file"}
            </button>
            <div className="resume-file-actions">
              <button
                type="button"
                className="resume-action resume-action-delete"
                disabled={pending}
                onClick={() => void remove(assetId)}
                title="Remove"
                aria-label="Remove file"
              >
                <TrashIcon />
              </button>
            </div>
          </div>
        ))}
        <div className="resume-file-card" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="resume-file-name"
            disabled={disabled || pending}
            onClick={() => inputRef.current?.click()}
          >
            {pending ? "Uploading…" : assetIds.length ? "Add files" : "Choose files"}
          </button>
        </div>
      </div>
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
}
