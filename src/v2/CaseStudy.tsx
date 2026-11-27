import type { Project, ProjectScreenshot } from "../data/site";
import { allProjects, projectNumber, projectPath, sentence } from "./content";
import { Link } from "./Router";

/** Phone captures are tall transparent PNGs; everything else is a landscape screen. */
function isPhoneShot(shot: ProjectScreenshot) {
  return /\/phone\d*\.[a-z]+$/i.test(shot.src);
}

function Plate({
  shot,
  number,
  phone,
}: {
  shot: ProjectScreenshot;
  number: number;
  phone: boolean;
}) {
  return (
    <figure>
      <a
        href={shot.src}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open full size: ${shot.description}`}
        className={`block ${phone ? "bg-ink/5 px-[12%] py-6" : "border border-hair"}`}
      >
        <img
          src={shot.src}
          alt={shot.description}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
      </a>
      <figcaption className="mt-2.5 text-[15px] leading-snug text-ink-soft italic">
        <span className="v2-label mr-2 text-ink">
          Plate {String(number).padStart(2, "0")}
        </span>
        {shot.description}
      </figcaption>
    </figure>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  const index = allProjects.findIndex((p) => p.slug === project.slug);
  const next = allProjects[(index + 1) % allProjects.length] ?? project;
  const paragraphs = project.description.split(/\n{2,}/).filter(Boolean);
  const phones = project.screenshots.filter(isPhoneShot);
  const screens = project.screenshots.filter((shot) => !isPhoneShot(shot));
  // Long names ("Prints on Pendants") step down a size so they do not run to four lines.
  const nameSize =
    project.name.length > 10
      ? "text-[length:clamp(44px,8.4vw,120px)]"
      : "text-[length:clamp(56px,11.6vw,168px)]";

  return (
    <article>
      <header className="v2-pad pt-5 pb-[clamp(28px,3vw,44px)]">
        <Link to="/#work" className="v2-label v2-link inline-block py-3">
          ← All work
        </Link>
        <p className="v2-kicker mt-4 mb-[18px]">
          Feature {projectNumber(project.slug)} — {project.role}
        </p>
        <h1
          className={`v2-caps -ml-[.03em] leading-[.86] text-balance ${nameSize}`}
        >
          {project.name}
        </h1>
        <p className="mt-[clamp(20px,2.4vw,32px)] max-w-[820px] text-[length:clamp(21px,1.95vw,28px)] leading-[1.22] font-light text-pretty italic">
          {sentence(project.summary)}
        </p>
      </header>

      <img
        src={project.heroImage.src}
        alt={project.heroImage.description}
        width={2400}
        height={1028}
        decoding="async"
        className="block aspect-[2400/1028] w-full bg-ink/7 object-cover"
      />

      <div className="v2-pad flex flex-wrap gap-x-16 gap-y-10 py-[clamp(40px,5.2vw,72px)]">
        <dl className="max-w-[400px] flex-[1_1_280px]">
          <div className="border-t border-ink py-3">
            <dt className="v2-label text-ink-soft">Role</dt>
            <dd className="mt-1">{project.role}</dd>
          </div>
          <div className="border-t border-hair py-3">
            <dt className="v2-label text-ink-soft">Outcome</dt>
            <dd className="mt-1 text-pretty">{sentence(project.outcome)}</dd>
          </div>
          <div className="border-t border-hair py-3">
            <dt className="v2-label text-ink-soft">Built with</dt>
            <dd className="v2-label mt-1.5 leading-[1.9]">{project.tags.join(", ")}</dd>
          </div>
        </dl>

        <div className="max-w-[760px] min-w-0 flex-[999_1_480px] text-[19px] leading-[1.55] text-pretty">
          {paragraphs.map((paragraph, i) => (
            <p key={paragraph} className={i === 0 ? "v2-lede" : "indent-[1.4em]"}>
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {project.screenshots.length > 0 ? (
        <section aria-label="Screens" className="v2-pad pb-[clamp(48px,6.1vw,88px)]">
          <div className="v2-label flex flex-wrap justify-between gap-x-6 border-t border-ink pt-[18px] pb-7">
            <h2 className="text-spot">Plates</h2>
            <span className="text-ink-soft">
              {String(project.screenshots.length).padStart(2, "0")} screens
            </span>
          </div>

          {screens.length > 0 ? (
            <div className="grid gap-x-8 gap-y-10 md:grid-cols-2">
              {screens.map((shot, i) => (
                <Plate key={shot.src} shot={shot} number={i + 1} phone={false} />
              ))}
            </div>
          ) : null}

          {phones.length > 0 ? (
            <div
              className={`grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-4 ${
                screens.length > 0 ? "mt-12" : ""
              }`}
            >
              {phones.map((shot, i) => (
                <Plate
                  key={shot.src}
                  shot={shot}
                  number={screens.length + i + 1}
                  phone
                />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <Link
        to={projectPath(next.slug)}
        className="group v2-pad block border-t border-ink pt-[18px] pb-[clamp(40px,5vw,72px)]"
      >
        <span className="v2-kicker block">
          Next — Feature {projectNumber(next.slug)}
        </span>
        <span className="mt-3 -ml-[.03em] block text-[length:clamp(40px,8.4vw,120px)] leading-[.92] group-hover:text-spot">
          <span className="v2-caps">{next.name}</span>{" "}
          <em className="text-[1.12em] font-normal tracking-[-.035em]">→</em>
        </span>
      </Link>
    </article>
  );
}
