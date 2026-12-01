import type { Metadata } from "next";
import AppShell from "@/components/demo/AppShell";
import TemplateThumbnail from "@/components/TemplateThumbnail";
import TemplateGallery from "@/components/TemplateGallery";
import { templates } from "@/data/templates";

export const metadata: Metadata = {
  title: "Templates · LinkTag",
  description: "Browse starting layouts from LinkTag and fictional community examples.",
};

export default function TemplatesPage() {
  return (
    <AppShell>
      <header className="catalog-title">
        <h1>Templates</h1>
        <p>Choose a starting layout for your page.</p>
      </header>
      <TemplateGallery items={templates.map(template => ({
        slug: template.slug,
        title: template.title,
        description: template.description,
        category: template.category,
        origin: template.origin,
        creator: template.creator,
        preview: <TemplateThumbnail template={template} />,
      }))} />
    </AppShell>
  );
}
