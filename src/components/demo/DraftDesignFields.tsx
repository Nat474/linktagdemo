"use client";

import { useId } from "react";
import type { DraftField } from "@/data/draftSections";
import { sectionDefinition } from "@/data/draftSections";
import { createLocalId, draftLimits, placements, shapes, type Decoration, type DemoDraft, type DraftDesign, type DraftSection } from "@/data/drafts";
import type { TemplateRenderer } from "@/data/templates";
import DraftImageField from "./DraftImageField";

type Props = {
  draft: DemoDraft;
  renderer: TemplateRenderer;
  updateDraft: (update: (draft: DemoDraft) => DemoDraft) => boolean;
};

export default function DraftDesignFields({ draft, renderer, updateDraft }: Props) {
  const controlId = useId();
  const { design, sections } = draft;
  const creative = draft.mode === "creative";
  const templatePalettes: Record<TemplateRenderer, string> = {
    "campus-notes": "#3158dc", stack: "#a8edbc", aperture: "#5b6451", "sunday-cafe": "#a2472e",
    momentum: "#ee5729", "after-hours": "#f598d2", portfolio: "#123d30", student: "#123d30", business: "#123d30",
  };
  const accent = design.accent ?? templatePalettes[renderer];

  function updateDesign(change: (design: DraftDesign) => DraftDesign) {
    return updateDraft(current => {
      const design = change(current.design);
      return design === current.design ? current : { ...current, design };
    });
  }

  function addDecoration(kind: Decoration["kind"]) {
    const decoration: Decoration = { id: createLocalId(), kind, shape: "star", position: "top-right" };
    updateDesign(current => current.decorations.length >= draftLimits.decorations ? current
      : { ...current, decorations: [...current.decorations, decoration] });
  }

  function updateDecoration(id: string, patch: Partial<Decoration>) {
    return updateDesign(current => current.decorations.some(item => item.id === id)
      ? { ...current, decorations: current.decorations.map(item => item.id === id ? { ...item, ...patch } : item) }
      : current);
  }

  function changeTemplateImage(sectionId: string, field: DraftField, asset: string, rowId?: string) {
    return updateDraft(current => {
      const index = current.sections.findIndex(section => section.id === sectionId);
      if (index < 0) return current;
      const section = current.sections[index];
      if (rowId && !section.rows.some(row => row.id === rowId)) return current;
      const sections = [...current.sections];
      sections[index] = rowId
        ? { ...section, rows: section.rows.map(row => row.id === rowId ? { ...row, values: { ...row.values, [field.key]: asset } } : row) }
        : { ...section, values: { ...section.values, [field.key]: asset } };
      return { ...current, sections };
    });
  }

  const templateImages = sections.flatMap(section => {
    const fields = sectionDefinition(renderer, section.slot, section.kind)?.fields.filter(field => field.kind === "image") ?? [];
    return fields.flatMap<{ section: DraftSection; field: DraftField; label: string; asset?: string; rowId?: string }>(field => (section.kind === "list"
      ? section.rows.map((row, i) => ({ section, field, label: `${section.title} image ${i + 1}`, asset: row.values[field.key], rowId: row.id }))
      : [{ section, field, label: section.title || field.label, asset: section.values[field.key], rowId: undefined }]));
  });

  return (
    <div className="editor-field-list">
      <fieldset>
        <legend>Page style</legend>
        <div className="draft-field">
          <label htmlFor={`${controlId}-palette`}>Palette</label>
          <select id={`${controlId}-palette`} value={design.preset} onChange={event => {
            const preset = event.target.value as DraftDesign["preset"];
            updateDesign(current => ({ ...current, preset }));
          }}>
            <option value="template">Template default</option>
            <option value="paper">Paper</option>
            <option value="charcoal">Charcoal</option>
          </select>
        </div>
        <ColorField label="Accent color" color={design.accent} fallback={accent} onChange={accent => updateDesign(current => ({ ...current, accent }))} />
        {creative && (
          <>
            <ColorField label="Page background color" color={design.background} fallback="#fbf6eb" onChange={background => updateDesign(current => ({ ...current, background }))} />
            <DraftImageField label="Page background image" asset={design.backgroundImage} onChange={backgroundImage => updateDesign(current => ({ ...current, backgroundImage }))} />
          </>
        )}
      </fieldset>
      {templateImages.length > 0 && (
        <fieldset>
          <legend>Section images</legend>
          {templateImages.map(({ section, field, label, asset, rowId }) => <DraftImageField key={`${section.id}-${rowId ?? field.key}`} label={label} asset={asset} onChange={image => changeTemplateImage(section.id, field, image, rowId)} />)}
        </fieldset>
      )}
      {creative && (
        <>
          {sections.length > 0 && (
            <fieldset>
              <legend>Section backgrounds</legend>
              {sections.map((section, index) => (
                <ColorField key={section.id} label={`${section.title || `Section ${index + 1}`} background`} color={section.background} fallback="#fbf6eb"
                  onChange={background => updateDraft(current => ({
                    ...current, sections: current.sections.map(item => item.id === section.id ? { ...item, background } : item),
                  }))} />
              ))}
            </fieldset>
          )}
          <fieldset>
            <legend>Decorations</legend>
            {design.decorations.map((item, index) => (
              <div className="editor-entry" key={item.id}>
                <div className="workspace-row">
                  <strong>{item.kind === "shape" ? "Shape" : "Image"} {index + 1}</strong>
                  <button type="button" className="demo-button secondary" onClick={() => updateDesign(current => ({ ...current, decorations: current.decorations.filter(value => value.id !== item.id) }))}>Remove decoration</button>
                </div>
                {item.kind === "shape" ? (
                  <>
                    <div className="draft-field">
                      <label htmlFor={`${controlId}-${item.id}-shape`}>Shape</label>
                      <select id={`${controlId}-${item.id}-shape`} value={item.shape} onChange={event => updateDecoration(item.id, { shape: event.target.value as Decoration["shape"] })}>
                        {shapes.map(shape => <option key={shape} value={shape}>{shape === "rectangle" ? "Rounded rectangle" : shape === "star" ? "Four-point star" : "Circle"}</option>)}
                      </select>
                    </div>
                    <ColorField label="Shape color" color={item.color} fallback={accent} onChange={color => updateDecoration(item.id, { color })} />
                  </>
                ) : <DraftImageField label="Decoration image" asset={item.asset} onChange={asset => updateDecoration(item.id, { asset })} />}
                <div className="draft-field">
                  <label htmlFor={`${controlId}-${item.id}-placement`}>Placement</label>
                  <select id={`${controlId}-${item.id}-placement`} value={item.position} onChange={event => updateDecoration(item.id, { position: event.target.value as Decoration["position"] })}>
                    {placements.map(position => <option key={position} value={position}>{position === "top-left" ? "Top left" : position === "top-right" ? "Top right" : "Bottom right"}</option>)}
                  </select>
                </div>
              </div>
            ))}
            <div className="workspace-actions">
              <button type="button" className="demo-button secondary" disabled={design.decorations.length >= draftLimits.decorations} onClick={() => addDecoration("shape")}>Add shape</button>
              <button type="button" className="demo-button secondary" disabled={design.decorations.length >= draftLimits.decorations} onClick={() => addDecoration("image")}>Add decorative image</button>
            </div>
          </fieldset>
        </>
      )}
    </div>
  );
}

function ColorField({ label, color, fallback, onChange }: {
  label: string;
  color?: string;
  fallback: string;
  onChange: (color?: string) => void;
}) {
  return (
    <div className="editor-color-field">
      <label>{label}<input type="color" value={color ?? fallback} onChange={event => onChange(event.target.value)} /></label>
      {color && <button type="button" className="demo-button secondary" aria-label={`Reset ${label.toLowerCase()}`} onClick={() => onChange(undefined)}>Reset</button>}
    </div>
  );
}
