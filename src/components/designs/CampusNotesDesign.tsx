import Image from "next/image";
import { AsteriskSimpleIcon } from "@phosphor-icons/react/dist/ssr/AsteriskSimple";
import { MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { campus } from "@/data/designs";
import { SampleProfileText } from "../demo/SampleProfileText";

export default function CampusNotesDesign({ compact = false, demo = false }: { compact?: boolean; demo?: boolean }) {
  const Heading = compact ? "h3" : "h1";
  const SectionHeading = compact ? "h4" : "h2";
  const ProjectHeading = compact ? "h5" : "h3";

  return (
    <div className={`signature-design${compact ? " signature-mini" : ""}`} data-design="campus-notes">
      <div className="signature-content">
        <div className="campus-sheet">
          <div className="campus-topline"><span>Campus Notes</span><span>{campus.degree} · {campus.years}</span></div>
          <div className="campus-hero">
            <div>
              <Heading className="signature-name"><SampleProfileText demo={demo} field="headline">{campus.name}</SampleProfileText><span className="campus-period">.</span></Heading>
              <p className="campus-intro"><SampleProfileText demo={demo} field="intro">{campus.bio}</SampleProfileText></p>
              <span className="campus-location"><MapPinIcon size={15} aria-hidden="true" />{campus.location}</span>
            </div>
            <div className="campus-sticker" aria-hidden="true"><AsteriskSimpleIcon size={50} weight="light" /></div>
          </div>
          <section className="campus-projects" aria-label="Selected work">
            <SectionHeading>Selected work</SectionHeading>
            {campus.projects.map(project => (
              <article className="campus-project" key={project.title}>
                <Image src={project.image} alt={compact ? "" : project.alt} width={1000} height={750} sizes={compact ? "330px" : "(max-width: 700px) 90vw, (max-width: 1200px) 45vw, 520px"} />
                <p className="campus-project-category">{project.category}</p>
                <ProjectHeading>{project.title}</ProjectHeading>
                {!compact && <><p>{project.text}</p><p className="campus-project-note">{project.note}</p></>}
              </article>
            ))}
          </section>
          {!compact && <CampusLearning />}
        </div>
      </div>
    </div>
  );
}

function CampusLearning() {
  return (
    <>
      <div className="campus-columns">
        <section className="campus-learning">
          <h2>Education</h2>
          <h3>{campus.school}</h3>
          <p>{campus.degree}<br />{campus.years}</p>
          <h3 className="campus-toolkit-label">Things in my toolkit</h3>
          <div className="campus-skills">{campus.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
        </section>
        <section className="campus-learning">
          <h2>Learning notes</h2>
          <div className="campus-timeline">
            {campus.timeline.map(item => (
              <div key={item.year}>
                <span>{item.year}</span>
                <div><h3>{item.title}</h3><p>{item.text}</p></div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="campus-bottom">
        <span>{campus.availability}</span>
        <span>{campus.email}</span>
      </div>
    </>
  );
}
