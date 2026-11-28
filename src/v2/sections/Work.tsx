import { useState } from "react";
import type { Project } from "../../data/site";
import {
  allProjects,
  archiveProjects,
  featuredProjects,
  projectNumber,
  projectPath,
  sentence,
} from "../content";
import { Link } from "../Router";

/** A project image, with the border that draws around it on hover (`.v2-frame`). */
function Shot({ project, eager = false }: { project: Project; eager?: boolean }) {
  return (
    <span className="v2-frame block">
      <img
      src={project.heroImage.src}
      alt={project.heroImage.description}
      width={2400}
      height={1028}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
        className="block aspect-[2400/1028] w-full bg-ink/7 object-cover"
      />
    </span>
  );
}

/** The cover story: image on the left inside the page margins, the decks beside it. */
function LeadFeature({ project }: { project: Project }) {
  return (
    <article className="v2-pad grid items-start gap-x-[clamp(24px,3.4vw,56px)] gap-y-6 pb-[clamp(40px,4.5vw,64px)] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <Link
        to={projectPath(project.slug)}
        aria-label={`${project.name} case study`}
        className="v2-plate"
      >
        <Shot project={project} eager />
      </Link>
      <div className="min-w-0">
        <p className="v2-kicker">
          Feature {projectNumber(project.slug)} — {project.role}
        </p>
        <h3 className="v2-caps mt-2.5 -ml-[.03em] text-[length:clamp(56px,6.7vw,96px)] leading-[.88]">
          <Link to={projectPath(project.slug)} className="hover:text-spot">
            {project.name}
          </Link>
        </h3>
        <p className="mt-4 text-[length:clamp(21px,1.8vw,26px)] leading-tight font-light text-pretty italic">
          {sentence(project.summary)}
        </p>
        <p className="mt-4 text-pretty">{sentence(project.outcome)}</p>
        <p className="v2-label mt-4 leading-[1.6] text-ink-soft">{project.tags.join(", ")}</p>
        <Link to={projectPath(project.slug)} className="v2-label v2-link inline-block py-3.5">
          Read the full story
        </Link>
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
  const [showMore, setShowMore] = useState(false);
  const [lead, ...rest] = featuredProjects;
  const twoUp = rest.slice(0, 2);
  // Everything after the first three sits behind the "See more" bar.
  const moreProjects = [...rest.slice(2), ...archiveProjects];

  return (
    <section id="work" data-analytics-section="work">
      <div className="v2-pad">
        <div className="v2-label flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-ink pt-[18px]">
          <span className="text-spot">Projects</span>
          <span className="text-ink-soft">
            {String(allProjects.length).padStart(2, "0")} projects
          </span>
        </div>
        <h2 className="mt-3.5 mb-[clamp(20px,2.2vw,32px)] -ml-[.03em] text-[length:clamp(48px,10.4vw,150px)] leading-[.92] font-normal">
          <span className="v2-caps">Featured</span>{" "}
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


      {moreProjects.length > 0 ? (
        <>
          {/*
            Opens by animating the row's height (grid rows 0fr → 1fr) so the projects slide
            into view, and the cards rise in one after another. Closed, it is `inert`, so its
            links are skipped by keyboard and screen readers.
          */}
          <div
            id="more-work"
            inert={!showMore}
            className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${
              showMore ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="grid gap-px border-y border-ink bg-ink md:grid-cols-3">
                {moreProjects.map((project, index) => (
                  <div
                    key={project.slug}
                    className={`grid transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
                      showMore ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                    }`}
                    style={{ transitionDelay: showMore ? `${150 + index * 70}ms` : "0ms" }}
                  >
                    <FeatureCell project={project} large={false} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-expanded={showMore}
            aria-controls="more-work"
            onClick={() => setShowMore((open) => !open)}
            className="group v2-pad flex w-full items-center justify-between gap-6 border-b-2 border-ink bg-ink py-[clamp(16px,2vw,28px)] text-left text-paper hover:bg-spot"
          >
            <span className="v2-caps text-[length:clamp(28px,4vw,56px)] leading-none tracking-[-0.05em]">
              {showMore ? "Show less" : "See more"}
            </span>
            {/* Drawn plus, centred in a square so it spins in place; its upright folds away to a minus when open. */}
            <span
              aria-hidden
              className="relative size-[clamp(28px,3.4vw,48px)] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.77,0,0.18,1)] group-hover:rotate-90 motion-reduce:transition-none"
            >
              <span className="absolute inset-x-0 top-1/2 h-[18%] -translate-y-1/2 bg-current" />
              <span
                className={`absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-current transition-transform duration-300 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${
                  showMore ? "scale-y-0" : "scale-y-100"
                }`}
              />
            </span>
          </button>
        </>
      ) : null}
      <div className="pb-[clamp(48px,6.1vw,88px)]" />
    </section>
  );
}
