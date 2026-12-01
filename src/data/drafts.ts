import { sectionDefinition, templateSections, type CustomSectionKind, type DraftField, type SectionDefinition, type SectionKind } from "./draftSections";
import { getTemplate, type TemplateDefinition } from "./templates";

export const draftLimits = { name: 60, title: 80, text: 1200, url: 2048, rows: 12, decorations: 3 };
export const presets = ["template", "paper", "charcoal"] as const;
export const shapes = ["circle", "rectangle", "star"] as const;
export const placements = ["top-left", "top-right", "bottom-right"] as const;
export type DraftRow = { id: string; values: Record<string, string> };
export type DraftSection = {
  id: string;
  slot?: string;
  kind: SectionKind;
  title: string;
  hidden: boolean;
  background?: string;
  values: Record<string, string>;
  rows: DraftRow[];
};
export type Decoration = {
  id: string;
  kind: "shape" | "image";
  shape: typeof shapes[number];
  position: typeof placements[number];
  color?: string;
  asset?: string;
};
export type DraftDesign = {
  preset: typeof presets[number];
  accent?: string;
  background?: string;
  backgroundImage?: string;
  decorations: Decoration[];
};
export type DemoDraft = {
  id: string;
  name: string;
  templateSlug: string;
  version: 2;
  mode: "follow" | "creative";
  sections: DraftSection[];
  design: DraftDesign;
};

export function makeSection(definition: SectionDefinition, id = definition.id): DraftSection {
  return {
    id, slot: definition.id || undefined, kind: definition.kind,
    title: definition.id ? definition.title : "", hidden: false, values: {}, rows: [],
  };
}

export function makeDraft(template: TemplateDefinition, id: string, name: string): DemoDraft {
  return {
    id, name, templateSlug: template.slug, version: 2, mode: "follow",
    sections: templateSections(template.renderer).map(definition => makeSection(definition)),
    design: { preset: "template", decorations: [] },
  };
}

export function createLocalId() {
  return window.crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function nextDraftName(template: TemplateDefinition, drafts: DemoDraft[]) {
  const base = `${template.title} draft`;
  const names = new Set(drafts.map(draft => draft.name.toLowerCase()));
  let number = 2;
  let name = base;
  while (names.has(name.toLowerCase())) name = `${base} ${number++}`;
  return name;
}

export function draftEditorHref({ id, templateSlug }: Pick<DemoDraft, "id" | "templateSlug">, view?: "preview") {
  const query = new URLSearchParams({ template: templateSlug, draft: id });
  if (view) query.set("view", view);
  return `/dashboard/editor?${query}`;
}

export function draftPublicIdentity(draft: DemoDraft) {
  const heading = draft.sections.find(section => section.slot === "heading" && !section.hidden)?.values;
  const bio = draft.sections.find(section => section.slot === "bio" && !section.hidden)?.values.bio ?? "";
  const name = heading?.name?.trim() || draft.name;
  return { name, initials: name.slice(0, 2), role: heading?.role?.trim() ?? "", bio, email: "", availability: "", location: "" };
}

export function publicLinkHref(value: string) {
  const text = value.trim();
  if (!/^https?:\/\//i.test(text)) return null;
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function validColor(value: unknown) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : undefined;
}

export function fieldLimit(field: DraftField) {
  if (field.kind === "url") return draftLimits.url;
  if (field.kind === "paragraph") return draftLimits.text;
  return field.key === "name" ? draftLimits.name : 200;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.slice(0, maxLength) : "";
}

function member<T extends string>(value: unknown, choices: readonly T[], fallback: T): T {
  return choices.find(choice => choice === value) ?? fallback;
}

function valuesFrom(value: unknown, fields: readonly DraftField[]) {
  const input = record(value);
  return Object.fromEntries(fields.map(field => [field.key, text(input[field.key], fieldLimit(field))]));
}

function uniqueRecords(value: unknown, max: number): (Record<string, unknown> & { id: string })[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  return value.map(record).filter(item => {
    if (typeof item.id !== "string" || !item.id || ids.has(item.id)) return false;
    ids.add(item.id);
    return true;
  }).slice(0, max).map(item => ({ ...item, id: item.id as string }));
}

export function normalizeDraft(value: unknown): DemoDraft | undefined {
  const input = record(value);
  if (typeof input.id !== "string" || typeof input.name !== "string" || typeof input.templateSlug !== "string") return;
  const template = getTemplate(input.templateSlug);
  if (!template) return;
  const draft = makeDraft(template, input.id, input.name);
  if (input.version !== 2 || !Array.isArray(input.sections)) {
    if (template.renderer !== "campus-notes" || input.version === 2) return draft;
    const legacy = record(input.content);
    draft.sections.find(section => section.slot === "heading")!.values.name = text(legacy.displayName, draftLimits.name).trim() || text(draft.name, draftLimits.name);
    draft.sections.find(section => section.slot === "bio")!.values.bio = text(legacy.bio, draftLimits.text);
    draft.sections.find(section => section.slot === "links")!.rows = uniqueRecords(legacy.links, draftLimits.rows).map(row => ({
      id: row.id, values: { label: text(row.label, 200), url: text(row.url, draftLimits.url) },
    }));
    return draft;
  }

  const design = record(input.design);
  const designSettings: DraftDesign = {
    preset: member(design.preset, presets, "template"),
    accent: validColor(design.accent),
    background: validColor(design.background),
    backgroundImage: text(design.backgroundImage, 200) || undefined,
    decorations: uniqueRecords(design.decorations, draftLimits.decorations).map(item => ({
      id: item.id,
      kind: item.kind === "image" ? "image" : "shape",
      shape: member(item.shape, shapes, "circle"),
      position: member(item.position, placements, "top-right"),
      color: validColor(item.color),
      asset: text(item.asset, 200) || undefined,
    })),
  };
  const mode = input.mode === "creative" ? "creative" : "follow";
  const saved = uniqueRecords(input.sections, Number.MAX_SAFE_INTEGER);
  const readSection = (item: ReturnType<typeof uniqueRecords>[number], definition: SectionDefinition): DraftSection => ({
    ...makeSection(definition, item.id),
    title: typeof item.title === "string" ? text(item.title, draftLimits.title) : definition.id ? definition.title : "",
    hidden: !definition.required && item.hidden === true,
    background: validColor(item.background),
    values: valuesFrom(item.values, definition.fields),
    rows: uniqueRecords(item.rows, draftLimits.rows).map(row => ({ id: row.id, values: valuesFrom(row.values, definition.fields) })),
  });
  const sections = mode === "creative" ? saved.flatMap(item => {
    const slot = typeof item.slot === "string" ? item.slot : undefined;
    const definition = sectionDefinition(template.renderer, slot, item.kind as CustomSectionKind);
    return definition ? [readSection(item, definition)] : [];
  }) : templateSections(template.renderer).map(definition => {
    const item = saved.find(section => section.slot === definition.id);
    return item ? readSection(item, definition) : makeSection(definition);
  });

  return { ...draft, mode, design: designSettings, sections };
}
