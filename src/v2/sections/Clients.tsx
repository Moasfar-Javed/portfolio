import { clients } from "../content";

export function Clients() {
  const { quote } = clients;

  return (
    <section
      id="clients"
      data-analytics-section="clients"
      className="v2-dark bg-ink text-paper"
    >
      <div className="v2-pad flex flex-wrap justify-between gap-x-20 gap-y-12 py-[clamp(48px,6.1vw,88px)]">
        {quote ? (
          <figure className="max-w-[820px] min-w-0 flex-[6_1_420px]">
            <blockquote className="text-[length:clamp(24px,2.5vw,36px)] leading-[1.18] font-light tracking-[-.01em] text-pretty italic">
              “{quote.quote}”
            </blockquote>
            <figcaption className="v2-label mt-6">
              {quote.name} <span className="opacity-70">— {quote.role}</span>
            </figcaption>
          </figure>
        ) : null}

        <div className="max-w-[460px] min-w-0 flex-[4_1_340px]">
          <p className="v2-label mb-3 opacity-70">For hire</p>
          <h2 className="v2-caps -ml-[.02em] text-[length:clamp(24px,2vw,28px)] leading-none tracking-[-.045em]">
            {clients.title}.
          </h2>
          <p className="mt-3.5 text-[17px] leading-[1.55] text-pretty opacity-90">
            {clients.body}
          </p>
          <ul className="v2-label mt-[18px] border-b border-paper/30">
            {clients.bullets.map((bullet) => (
              <li key={bullet} className="border-t border-paper/30 py-[11px]">
                {bullet}
              </li>
            ))}
          </ul>
          <a
            href={clients.cta.href}
            target="_blank"
            rel="noreferrer"
            className="v2-label v2-link inline-block py-[15px]"
          >
            {clients.cta.label}
          </a>
        </div>
      </div>
    </section>
  );
}
