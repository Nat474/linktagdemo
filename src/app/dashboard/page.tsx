import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import TemplatePreviewCard from "@/components/TemplatePreviewCard";
import TemplateThumbnail from "@/components/TemplateThumbnail";
import AppShell from "@/components/demo/AppShell";
import { getTemplate } from "@/data/templates";
import { afterDarkProfile, campusProfile } from "@/data/workspace";

export const metadata = { title: "Home · LinkTag", description: "Explore personal pages and find a template to make your own." };

const featuredTemplates = ["campus-notes", "aperture"];
const examples = [
  { ...campusProfile, art: "/images/campus-notes/table.webp", label: "Design sketchbook" },
  { ...afterDarkProfile, label: "Retro gaming journal" },
];

export default function Dashboard() {
  return (
    <AppShell>
      <section className="home-feature" aria-labelledby="dashboard-heading">
        <div className="home-feature-intro">
          <h1 id="dashboard-heading">
            One person.
            <span className="home-headline-line">
              More than one page.
            </span>
          </h1>
          <p>Make a page for your work, your hobbies, or whatever side of yourself you want to share.</p>
          <Link className="demo-button" href="/templates">Choose a template <ArrowRightIcon size={18} aria-hidden="true" /></Link>
        </div>
        <section className="home-examples" aria-labelledby="home-examples-heading">
          <h2 id="home-examples-heading">Two pages by Jamie Park</h2>
          <div className="home-examples-grid">
            {examples.map(example => <Link className="home-spotlight" href={`/p/${example.slug}`} key={example.slug}>
              <figure>
                <div className="home-spotlight-art"><Image src={example.art} alt="" fill sizes="(max-width: 767px) 46vw, 26vw" /></div>
                <figcaption className="home-spotlight-credit">
                  <div><strong>{example.name}</strong><span>{example.label}</span></div>
                  <ArrowRightIcon size={17} aria-hidden="true" />
                </figcaption>
              </figure>
            </Link>)}
          </div>
        </section>
      </section>

      <section className="home-search-section" aria-labelledby="home-search-heading">
        <h2 id="home-search-heading">Explore profiles</h2>
        <form action="/explore" className="home-search" role="search">
          <label>
            <MagnifyingGlassIcon size={20} aria-hidden="true" />
            <input type="search" name="q" aria-label="Search profiles" placeholder="Search by name or interest" />
          </label>
          <button type="submit">Search</button>
        </form>
      </section>

      <section className="home-templates" aria-labelledby="home-templates-heading">
        <div className="catalog-heading">
          <h2 id="home-templates-heading">Start with a template</h2>
          <Link href="/templates">All templates <ArrowRightIcon size={16} aria-hidden="true" /></Link>
        </div>
        <div className="template-preview-grid home-template-grid">
          {featuredTemplates.map(slug => {
            const template = getTemplate(slug);
            if (!template) return null;
            return <TemplatePreviewCard key={slug} heading="h3" template={template} preview={<TemplateThumbnail template={template} />} />;
          })}
        </div>
      </section>
    </AppShell>
  );
}
