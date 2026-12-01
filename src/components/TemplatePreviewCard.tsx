import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import type { TemplateDefinition } from "@/data/templates";

type Props = {
  template: Pick<TemplateDefinition, "slug" | "title" | "description"> & Partial<Pick<TemplateDefinition, "origin" | "creator">>;
  preview: ReactNode;
  heading?: "h2" | "h3";
};

export default function TemplatePreviewCard({ template, preview, heading: Heading = "h2" }: Props) {
  return (
    <article className="template-preview-card">
      <Link className="template-preview-link" href={`/templates/${template.slug}`} aria-label={`Preview ${template.title} template`}>
        <div className="template-preview-art" aria-hidden="true" inert>{preview}</div>
        <div className="template-preview-copy">
          <div>
            <Heading>{template.title}</Heading>
            {template.origin && <span className="template-origin-label">{template.origin === "builtin" ? "Built by LinkTag" : `Community sample · ${template.creator}`}</span>}
            <p>{template.description}</p>
          </div>
          <ArrowUpRightIcon size={18} aria-hidden="true" />
        </div>
      </Link>
    </article>
  );
}
