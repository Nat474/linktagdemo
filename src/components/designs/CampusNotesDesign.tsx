import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { AsteriskSimpleIcon } from "@phosphor-icons/react/dist/ssr/AsteriskSimple";
import { MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { campus } from "@/data/designs";

export default function CampusNotesDesign({ compact = false }: { compact?: boolean }) {
  const Heading = compact ? "h3" : "h1";

  return (
    <div className={`signature-design${compact ? " signature-mini" : ""}`} data-design="campus-notes">
      <div className="signature-content">
        <div className="campus-sheet">
          <div className="campus-topline"><span>THE NOTEBOOK OF</span><span>Always a work in progress.</span></div>
          <div className="campus-hero">
            <div>
              <p className="signature-kicker">Design student. Curious human.</p>
              <Heading className="signature-name">Hi, I’m Jamie<span className="campus-period">.</span></Heading>
              <p className="campus-intro">{campus.bio}</p>
              <span className="campus-location"><MapPinIcon size={15} />{campus.location}</span>
            </div>
            <div className="campus-sticker"><AsteriskSimpleIcon size={43} weight="light" /><span>Learning<br />as I go.</span></div>
          </div>
          <CampusSampleSections compact={compact} />
        </div>
      </div>
    </div>
  );
}

function CampusSampleSections({ compact }: { compact: boolean }) {
  return (
    <>
      <div className="campus-columns">
        <section className="campus-learning">
          <h2>Currently learning</h2>
          <h3>{campus.school}</h3>
          <p>{campus.degree}<br />Class of 2028</p>
          <div className="campus-timeline">
            {campus.timeline.map(item => (
              <div key={item.year}>
                <span>{item.year}</span>
                <div><h4>{item.title}</h4><p>{item.text}</p></div>
              </div>
            ))}
          </div>
          <h3 className="campus-toolkit-label">Things in my toolkit</h3>
          <div className="campus-skills">{campus.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
        </section>
        <section className="campus-projects">
          <h2>Pages from my practice</h2>
          {campus.projects.map(project => (
            <article className="campus-project" key={project.number}>
              <div className={`campus-project-art campus-project-${project.number}`}>
                <span>{project.number}</span>
                <strong>{project.title === "The Common Table" ? <>THE<br />COMMON<br />TABLE</> : <>small<br /><i>steps.</i></>}</strong>
                <AsteriskSimpleIcon size={37} weight="light" />
              </div>
              <p>{project.category}</p>
              <h3>{project.title}</h3>
              {!compact && <p>{project.text}</p>}
            </article>
          ))}
        </section>
      </div>
      <div className="campus-bottom">
        <span>{campus.availability}</span>
        <span className="signature-action" aria-disabled="true">Let’s make something<ArrowUpRightIcon size={19} /></span>
      </div>
      {!compact && <p className="signature-email">{campus.email}</p>}
    </>
  );
}
