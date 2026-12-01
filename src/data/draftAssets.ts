import { sectionDefinition } from "./draftSections";
import type { DemoDraft } from "./drafts";
import { getTemplate } from "./templates";

export function mapDraftAssets(draft: DemoDraft, map: (id: string) => string, visibleOnly = false): DemoDraft {
  const template = getTemplate(draft.templateSlug);
  const mapId = (id?: string) => id ? map(id) || undefined : undefined;
  return {
    ...draft,
    design: {
      ...draft.design,
      backgroundImage: visibleOnly && draft.mode !== "creative" ? undefined : mapId(draft.design.backgroundImage),
      decorations: visibleOnly && draft.mode !== "creative" ? [] : draft.design.decorations.map(item => ({ ...item, asset: item.kind === "image" ? mapId(item.asset) : undefined })),
    },
    sections: draft.sections.filter(section => !visibleOnly || !section.hidden).map(section => {
      const definition = template && sectionDefinition(template.renderer, section.slot, section.kind);
      const fields = definition?.fields.filter(field => field.kind === "image") ?? [];
      if (!fields.length) return section;
      const mapValues = (values: Record<string, string>) => ({
        ...values,
        ...Object.fromEntries(fields.map(({ key }) => [key, mapId(values[key]) ?? ""])),
      });
      return {
        ...section,
        values: visibleOnly && section.kind === "list" ? {} : mapValues(section.values),
        rows: visibleOnly && section.kind !== "list" ? [] : section.rows.map(row => ({ ...row, values: mapValues(row.values) })),
      };
    }),
  };
}

export function draftAssetIds(draft: DemoDraft) {
  const ids = new Set<string>();
  mapDraftAssets(draft, id => { ids.add(id); return id; });
  return [...ids];
}
