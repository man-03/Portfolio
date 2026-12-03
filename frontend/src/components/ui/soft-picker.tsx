"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SoftPickerOption = { value: string; label: string };

type SoftPickerProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SoftPickerOption[];
  placeholder?: string;
  required?: boolean;
  span?: "full";
};

/** Soft listbox flush against the trigger — no gap between field and panel. */
export function SoftPicker({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Select",
  required,
  span,
}: SoftPickerProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const display = selected?.label || placeholder;

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`field soft-picker ${span === "full" ? "span-2" : ""}`.trim()} ref={rootRef}>
      <label htmlFor={id}>
        {label}
        {required ? (
          <span className="required-mark" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>
      <div className={`soft-picker-shell${open ? " is-open" : ""}`}>
        <button
          type="button"
          id={id}
          className="soft-picker-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((current) => !current)}
        >
          <span className={!selected || !selected.value ? "soft-picker-placeholder" : undefined}>{display}</span>
          <span className="soft-picker-chevron" aria-hidden="true">
            ▾
          </span>
        </button>
        {open ? (
          <ul id={listId} className="soft-picker-panel" role="listbox" aria-label={label}>
            {options.map((option) => {
              const isActive = option.value === value;
              return (
                <li key={option.value || "empty"} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    className={`soft-picker-option${isActive ? " is-active" : ""}`}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
