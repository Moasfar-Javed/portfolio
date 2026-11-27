import { correspondence } from "../content";

export function Contact() {
  return (
    <section
      id="contact"
      data-analytics-section="contact"
      className="v2-pad pt-8 pb-[clamp(56px,6.7vw,96px)]"
    >
      <p className="v2-kicker mb-[18px]">{correspondence.kicker}</p>
      <h2 className="-ml-[.03em] text-[length:clamp(52px,11.6vw,168px)] leading-[.95] font-normal">
        <span className="v2-caps">{correspondence.headlineCaps}</span>{" "}
        <em className="text-[1.12em] tracking-[-.035em] text-spot">
          {correspondence.headlineItalic}
        </em>
      </h2>

      <div className="mt-[clamp(24px,2.6vw,36px)] flex flex-wrap items-end justify-between gap-x-16 gap-y-7">
        <p className="max-w-[560px] flex-[1_1_340px] text-[length:clamp(21px,1.95vw,28px)] leading-[1.22] font-light text-pretty italic">
          {correspondence.dek}
        </p>
        <div className="min-w-0">
          <a
            href={`mailto:${correspondence.email}`}
            className="v2-link text-[length:clamp(26px,3.1vw,44px)] leading-tight tracking-[-.02em]"
          >
            {correspondence.email}
          </a>
          <ul className="v2-label mt-1.5 flex flex-wrap gap-x-7">
            {correspondence.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  {...(link.download
                    ? { download: link.download }
                    : { target: "_blank", rel: "noreferrer" })}
                  className="inline-block py-[15px] hover:text-spot"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
