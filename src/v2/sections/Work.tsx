import type { Project } from "../../data/site";
import {
  allProjects,
  archiveProjects,
  featuredProjects,
  identity,
  projectNumber,
  projectPath,
  sentence,
} from "../content";
import { Link } from "../Router";

function Shot({ project, eager = false }: { project: Project; eager?: boolean }) {
  return (
    <img
      src={project.heroImage.src}
      alt={project.heroImage.description}
      width={2400}
      height={1028}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="block aspect-[2400/1028] w-full bg-ink/7 object-cover"
    />
  );
}

/** The cover story: full-bleed image, then kicker / name / dek / body in three decks. */
function LeadFeature({ project }: { project: Project }) {
  return (
    <article>
      <Link
        to={projectPath(project.slug)}
        aria-label={`${project.name} case study`}
        className="v2-plate"
      >
        <Shot project={project} />
      </Link>
      <div className="v2-pad flex flex-wrap gap-x-14 gap-y-6 pt-[18px] pb-[clamp(40px,4.5vw,64px)]">
        <div className="min-w-0 flex-[1_1_240px]">
          <p className="v2-kicker">
            Feature {projectNumber(project.slug)} — {project.role}
          </p>
          <h3 className="v2-caps mt-2.5 -ml-[.03em] text-[length:clamp(56px,6.7vw,96px)] leading-[.88]">
            <Link to={projectPath(project.slug)} className="hover:text-spot">
              {project.name}
            </Link>
          </h3>
        </div>
        <p className="max-w-[520px] min-w-0 flex-[2_1_320px] text-[length:clamp(21px,1.8vw,26px)] leading-tight font-light text-pretty italic">
          {sentence(project.summary)}
        </p>
        <div className="max-w-[460px] min-w-0 flex-[2_1_340px]">
          <p className="text-pretty">{sentence(project.outcome)}</p>
          <p className="v2-label mt-4 leading-[1.6] text-ink-soft">
            {project.tags.join(", ")}
          </p>
          <Link
            to={projectPath(project.slug)}
            className="v2-label v2-link inline-block py-3.5"
          >
            Read the full story
          </Link>
        </div>
      </div>
    </article>
  );
}

/** A ruled grid cell. `large` is the two-up tier; the three-up tier runs smaller and plainer. */
function FeatureCell({ project, large }: { project: Project; large: boolean }) {
  return (
    <Link to={projectPath(project.slug)} className="group v2-plate bg-paper">
      <Shot project={project} />
      <span className="v2-pad block pt-4 pb-6">
        <span className="v2-kicker block">
          {large ? "Feature " : ""}
          {projectNumber(project.slug)} — {project.role}
        </span>
        <span
          className={`v2-caps mt-2 -ml-[.02em] block leading-none group-hover:text-spot ${
            large
              ? "text-[length:clamp(30px,2.8vw,40px)] tracking-[-.05em]"
              : "text-[28px] tracking-[-.045em]"
          }`}
        >
          {project.name}
        </span>
        <span
          className={`mt-2 block text-pretty ${
            large
              ? "max-w-[560px] text-[19px] leading-[1.35] font-light italic"
              : "text-[17px] leading-[1.4]"
          }`}
        >
          {sentence(project.summary)}
        </span>
        {large ? (
          <span className="v2-label mt-2.5 block text-ink-soft">
            {project.tags.slice(0, 5).join(", ")}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

export function Work() {
  const [lead, ...rest] = featuredProjects;
  const twoUp = rest.slice(0, 2);
  const threeUp = rest.slice(2);

  return (
    <section id="work" data-analytics-section="work">
      <div className="v2-pad">
        <div className="v2-label flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-ink pt-[18px]">
          <span className="text-spot">Features</span>
          <span className="text-ink-soft">
            {String(allProjects.length).padStart(2, "0")} projects, {identity.since}—
            {new Date().getFullYear()}
          </span>
        </div>
        <h2 className="mt-3.5 mb-[clamp(20px,2.2vw,32px)] -ml-[.03em] text-[length:clamp(48px,10.4vw,150px)] leading-[.92] font-normal">
          <span className="v2-caps">Selected</span>{" "}
          <em className="text-[1.12em] tracking-[-.035em]">work.</em>
        </h2>
      </div>

      {lead ? <LeadFeature project={lead} /> : null}

      {twoUp.length > 0 ? (
        <div className="grid gap-px border-t border-ink bg-ink md:grid-cols-2">
          {twoUp.map((project) => (
            <FeatureCell key={project.slug} project={project} large />
          ))}
        </div>
      ) : null}

      {threeUp.length > 0 ? (
        <div className="grid gap-px border-y border-ink bg-ink md:grid-cols-3">
          {threeUp.map((project) => (
            <FeatureCell key={project.slug} project={project} large={false} />
          ))}
        </div>
      ) : null}

      <div className="v2-pad pt-7 pb-[clamp(48px,6.1vw,88px)]">
        <p className="v2-kicker mb-5">Also in the archive</p>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          {archiveProjects.map((project) => (
            <article key={project.slug}>
              <h3 className="v2-caps -ml-[.02em] text-2xl leading-none tracking-[-.045em]">
                <Link to={projectPath(project.slug)} className="hover:text-spot">
                  {project.name}
                </Link>
              </h3>
              <p className="v2-label mt-1.5 text-ink-soft">
                {projectNumber(project.slug)} — {project.role}
              </p>
              <p className="mt-2.5 text-base text-pretty">{sentence(project.summary)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
