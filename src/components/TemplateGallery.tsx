"use client";

import { useState, type ReactNode } from "react";
import { templateCategories, type TemplateCategory, type TemplateDefinition } from "@/data/templates";
import TemplatePreviewCard from "./TemplatePreviewCard";

type GalleryItem = Pick<TemplateDefinition, "slug" | "title" | "description" | "category" | "origin" | "creator"> & { preview: ReactNode };

const categories = ["All", ...templateCategories] as const;
const origins = [{ id: "all", label: "All" }, { id: "builtin", label: "Built by LinkTag" }, { id: "community-sample", label: "Community" }] as const;

export default function TemplateGallery({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState<TemplateCategory | "All">("All");
  const [origin, setOrigin] = useState<(typeof origins)[number]["id"]>("all");
  const visible = items.filter(item => (category === "All" || item.category === category) && (origin === "all" || item.origin === origin));

  return (
    <>
      <div className="catalog-filters template-origin-filters" role="group" aria-label="Filter templates by origin">
        {origins.map(value => (
          <button key={value.id} type="button" aria-pressed={origin === value.id} aria-controls="template-results" onClick={() => setOrigin(value.id)}>
            {value.label}
          </button>
        ))}
      </div>
      <div className="catalog-filters" role="group" aria-label="Filter templates by audience">
        {categories.map(value => (
          <button key={value} type="button" aria-pressed={category === value} aria-controls="template-results" onClick={() => setCategory(value)}>
            {value}
          </button>
        ))}
      </div>
      <p className="catalog-count" role="status">{visible.length} {visible.length === 1 ? "template" : "templates"}</p>
      {visible.length === 0 && <p>No templates match these filters.</p>}
      <div id="template-results" className="template-preview-grid">
        {visible.map(template => <TemplatePreviewCard key={template.slug} template={template} preview={template.preview} />)}
      </div>
    </>
  );
}
