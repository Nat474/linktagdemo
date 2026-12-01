import { makeDraft, type DemoDraft } from "./drafts";
import type { TemplateDefinition } from "./templates";

export function communitySample(template: TemplateDefinition): DemoDraft {
  const draft = makeDraft(template, template.slug, template.title);
  const header = draft.sections.find(section => section.slot === "heading")!;
  header.values = { name: template.identity.name, role: template.identity.role };
  draft.sections.find(section => section.slot === "bio")!.values.bio = template.identity.bio;

  if (template.renderer === "campus-notes") {
    const projects = draft.sections.find(section => section.slot === "projects")!;
    projects.rows.push({ id: "print-fair", values: {
      name: "The Foldout Fair", category: "Zines", description: "A tiny table for trading self-published work.",
    } });
  } else {
    const releases = draft.sections.find(section => section.slot === "releases")!;
    releases.rows.push({ id: "night-mix", values: { title: "Last Train Home", type: "DJ mix", year: "2026" } });
  }
  return draft;
}
