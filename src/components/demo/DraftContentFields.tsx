"use client";

import { useId, useState } from "react";
import { customSections, sectionDefinition, type DraftField, type SectionDefinition } from "@/data/draftSections";
import { createLocalId, draftLimits, fieldLimit, makeSection, publicLinkHref, type DemoDraft, type DraftSection } from "@/data/drafts";
import type { TemplateRenderer } from "@/data/templates";
import DraftImageField from "./DraftImageField";

type Props = {
  draft: DemoDraft;
  renderer: TemplateRenderer;
  updateDraft: (update: (draft: DemoDraft) => DemoDraft) => boolean;
};

export default function DraftContentFields({ draft, renderer, updateDraft }: Props) {
  const [lastAdded, setLastAdded] = useState<string>();
  const creative = draft.mode === "creative";

  function updateSection(id: string, update: (section: DraftSection) => DraftSection) {
    return updateDraft(current => {
      const index = current.sections.findIndex(section => section.id === id);
      if (index === -1) return current;
      const section = update(current.sections[index]);
      if (section === current.sections[index]) return current;
      const sections = [...current.sections];
      sections[index] = section;
      return { ...current, sections };
    });
  }

  function moveSection(id: string, step: number) {
    updateDraft(current => {
      const sections = [...current.sections];
      const index = sections.findIndex(section => section.id === id);
      if (index < 0 || !sections[index + step]) return current;
      [sections[index], sections[index + step]] = [sections[index + step], sections[index]];
      return { ...current, sections };
    });
  }

  function addSection(kind: keyof typeof customSections) {
    const section = makeSection(customSections[kind], createLocalId());
    updateDraft(current => ({ ...current, sections: [...current.sections, section] }));
    setLastAdded(section.id);
  }

  return (
    <div className="editor-field-list">
      {draft.sections.map((section, index) => {
        const definition = sectionDefinition(renderer, section.slot, section.kind);
        if (!definition) return null;
        return (
          <details key={section.id} className="editor-section" data-draft-slot={section.slot} open={section.slot === "heading" || section.slot === "bio" || section.id === lastAdded || undefined}>
            <summary>{section.title.trim() || definition.title}{section.hidden && <span>Hidden</span>}</summary>
            <div className="editor-section-body">
              {creative && (
                <div className="workspace-actions section-structure-actions">
                  <button type="button" className="demo-button secondary" disabled={index === 0} onClick={() => moveSection(section.id, -1)}>Move up</button>
                  <button type="button" className="demo-button secondary" disabled={index === draft.sections.length - 1} onClick={() => moveSection(section.id, 1)}>Move down</button>
                  <button type="button" className="demo-button secondary" onClick={() => updateDraft(current => ({ ...current, sections: current.sections.filter(item => item.id !== section.id) }))}>Remove section</button>
                </div>
              )}
              {creative && !section.slot && (
                <label>Section title
                  <input value={section.title} maxLength={draftLimits.title} onChange={event => {
                    const title = event.target.value;
                    updateSection(section.id, current => ({ ...current, title }));
                  }} />
                </label>
              )}
              {!definition.required && (
                <label className="editor-toggle">
                  <input type="checkbox" checked={section.hidden} onChange={event => {
                    const hidden = event.target.checked;
                    updateSection(section.id, current => ({ ...current, hidden }));
                  }} />
                  Hide section
                </label>
              )}
              <SectionFields section={section} definition={definition} update={update => updateSection(section.id, update)} />
            </div>
          </details>
        );
      })}
      {creative && (
        <div className="workspace-actions" aria-label="Add a section">
          <button type="button" className="demo-button secondary" onClick={() => addSection("text")}>Add text</button>
          <button type="button" className="demo-button secondary" onClick={() => addSection("image")}>Add image</button>
          <button type="button" className="demo-button secondary" onClick={() => addSection("links")}>Add links</button>
        </div>
      )}
    </div>
  );
}

function SectionFields({ section, definition, update }: {
  section: DraftSection;
  definition: SectionDefinition;
  update: (change: (section: DraftSection) => DraftSection) => boolean;
}) {
  if (section.kind !== "list" && section.kind !== "links") {
    return <Fields fields={definition.fields} values={section.values} setValue={(key, value) => update(current => ({
      ...current, values: { ...current.values, [key]: value },
    }))} />;
  }

  const label = section.kind === "links" ? "link" : definition.id === "gallery" ? "photo" : "entry";
  return (
    <>
      {section.rows.map((row, index) => (
        <div className="editor-entry" key={row.id}>
          <div className="workspace-row">
            <strong>{label === "link" ? "Link" : label === "photo" ? "Photo" : "Entry"} {index + 1}</strong>
            <button type="button" className="demo-button secondary" onClick={() => update(current => ({
              ...current, rows: current.rows.filter(item => item.id !== row.id),
            }))}>Remove {label}</button>
          </div>
          <Fields fields={definition.fields} values={row.values} setValue={(key, value) => update(current => {
            if (!current.rows.some(item => item.id === row.id)) return current;
            return {
              ...current,
              rows: current.rows.map(item => item.id === row.id ? { ...item, values: { ...item.values, [key]: value } } : item),
            };
          })} />
        </div>
      ))}
      <button type="button" className="demo-button secondary" disabled={section.rows.length >= draftLimits.rows} onClick={() => {
        const id = createLocalId();
        update(current => current.rows.length >= draftLimits.rows ? current : { ...current, rows: [...current.rows, { id, values: {} }] });
      }}>Add {label}</button>
    </>
  );
}

function Fields({ fields, values, setValue }: {
  fields: readonly DraftField[];
  values: Record<string, string>;
  setValue: (key: string, value: string) => boolean;
}) {
  return fields.map(field => <Field key={field.key} field={field} value={values[field.key] ?? ""} onChange={value => setValue(field.key, value)} />);
}

function Field({ field, value, onChange }: {
  field: DraftField;
  value: string;
  onChange: (value: string) => boolean;
}) {
  const id = useId();
  if (field.kind === "image") return <DraftImageField label={field.label} asset={value} onChange={onChange} />;
  const invalid = field.kind === "url" && Boolean(value.trim()) && !publicLinkHref(value);
  return (
    <div className="draft-field">
      <label htmlFor={id}>{field.label}</label>
      {field.kind === "paragraph"
        ? <textarea id={id} value={value} maxLength={fieldLimit(field)} rows={3} onChange={event => onChange(event.target.value)} />
        : <input id={id} value={value} maxLength={fieldLimit(field)} inputMode={field.kind === "url" ? "url" : undefined}
            aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-error` : undefined}
            onChange={event => onChange(event.target.value)} />}
      {invalid && <p id={`${id}-error`}>Enter a full URL beginning with https:// or http://.</p>}
    </div>
  );
}
