import type { TemplateRenderer } from "./templates";

export type FieldKind = "text" | "paragraph" | "url" | "image";
export type SectionKind = "content" | "list" | "text" | "image" | "links";
export type DraftField = { key: string; label: string; kind: FieldKind };
export type SectionDefinition = {
  id: string;
  title: string;
  kind: SectionKind;
  fields: readonly DraftField[];
  required?: boolean;
};

function field(key: string, label: string, kind: FieldKind = "text"): DraftField {
  return { key, label, kind };
}

function section(id: string, title: string, fields: DraftField[], kind: SectionKind = "content"): SectionDefinition {
  return { id, title, kind, fields };
}

const imageFields = [
  field("image", "Image", "image"),
  field("alt", "Alt text"),
  field("caption", "Caption"),
];
const heading: SectionDefinition = {
  ...section("heading", "Profile header", [field("name", "Display name"), field("role", "Subtitle")]),
  required: true,
};
const bio = section("bio", "Bio", [field("bio", "Bio", "paragraph")]);
export const linkFields = [field("label", "Link label"), field("url", "URL", "url")];
const links = section("links", "Links", linkFields, "links");
const photo = section("cover", "Cover image", imageFields, "image");
const projects = section("projects", "Projects", [
  field("name", "Project name"), field("description", "Description", "paragraph"),
  field("category", "Category"), field("year", "Year"), field("url", "Project URL", "url"),
], "list");
const services = section("services", "Services", [
  field("title", "Service name"), field("description", "Description", "paragraph"),
], "list");
const address = section("address", "Address", [field("location", "Address", "paragraph")]);
const hours = section("hours", "Hours", [field("days", "Days"), field("time", "Hours")], "list");
const contact = section("contact", "Contact", [
  field("email", "Email"), field("phone", "Phone"), field("website", "Website", "url"),
]);
const education = section("education", "Education", [
  field("school", "School"), field("degree", "Degree or course"), field("years", "Years"),
]);

const specialSections: Record<TemplateRenderer, readonly SectionDefinition[]> = {
  "campus-notes": [
    section("projects", "Selected work", [...projects.fields, ...imageFields], "list"),
    education,
    section("learning", "Learning notes", [field("title", "Note title"), field("text", "What you’re learning", "paragraph")], "list"),
  ],
  stack: [
    section("projects", "Projects", [
      ...projects.fields, field("technologies", "Project technologies"),
    ], "list"),
    section("technologies", "Technologies", [field("technology", "Technology")], "list"),
  ],
  aperture: [section("gallery", "Gallery", [...imageFields], "list"), contact],
  "sunday-cafe": [
    photo,
    section("menu", "Menu", [field("name", "Item name"), field("description", "Description"), field("price", "Price")], "list"),
    address, hours,
  ],
  momentum: [
    section("programs", "Programs", [
      field("title", "Program name"), field("description", "Description", "paragraph"), field("duration", "Duration"),
    ], "list"),
    section("testimonial", "Testimonial", [field("quote", "Quote", "paragraph"), field("credit", "Credit")]),
  ],
  "after-hours": [
    photo,
    section("releases", "Releases", [
      field("title", "Release title"), field("type", "Release type"), field("year", "Year"), field("url", "Listen URL", "url"),
    ], "list"),
    section("shows", "Shows", [
      field("date", "Date"), field("venue", "Venue"), field("city", "City"), field("url", "Tickets URL", "url"),
    ], "list"),
  ],
  portfolio: [
    section("projects", "Projects", [...projects.fields, ...imageFields], "list"),
    services,
  ],
  student: [
    education,
    section("skills", "Skills", [field("skill", "Skill")], "list"),
    projects,
    section("activities", "Activities", [field("title", "Activity name"), field("detail", "Details", "paragraph")], "list"),
  ],
  business: [services, address, hours, contact],
};

export function templateSections(renderer: TemplateRenderer) {
  return [heading, bio, ...specialSections[renderer], links];
}

export const customSections = {
  text: section("", "Text", [field("text", "Text", "paragraph")], "text"),
  image: section("", "Image", imageFields, "image"),
  links: section("", "Links", linkFields, "links"),
};
export type CustomSectionKind = keyof typeof customSections;

export function sectionDefinition(renderer: TemplateRenderer, slot: string | undefined, kind: SectionKind) {
  if (slot) return templateSections(renderer).find(definition => definition.id === slot);
  return kind === "text" || kind === "image" || kind === "links" ? customSections[kind] : undefined;
}
