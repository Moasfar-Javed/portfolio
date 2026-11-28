import type { CSSProperties } from "react";
import { careerStart, clients } from "../content";

/** Deterministic barcode widths from a string, so it doesn't change between renders. */
function barcode(seed: string) {
  return Array.from({ length: 46 }, (_, index) => {
    const code = seed.charCodeAt(index % seed.length) + index * 7;
    return { width: (code % 3) + 1, gap: ((code >> 2) % 2) + 1 };
  });
}

/** When each beat of the reveal lands, after the ticket has been fed out (v2.css). */
const SCAN = 1100;
const PUNCHES = [1650, 1820];
const STAMP = 2100;

/**
 * An admit-one ticket with a tear-off stub. On first view it's fed out of a machine in
 * one smooth slide, the barcode is scanned, the stub is punched twice and an ADMITTED stamp lands.
 */
export function ClientsTicket() {
  const { quote } = clients;
  const bars = barcode(clients.cta.href);
  return (
    <div className="v2-dispense mx-auto flex max-w-[1180px] -rotate-[1.5deg] flex-col sm:flex-row">
      {/* Main body. */}
      <div className="relative flex flex-1 bg-paper text-ink">
        <p
          aria-hidden
          className="v2-caps flex shrink-0 rotate-180 items-center justify-center bg-spot px-2 text-[clamp(18px,2vw,26px)] tracking-[-.02em] text-paper [writing-mode:vertical-rl] max-sm:hidden"
        >
          Admit one · Admit one
        </p>
        <div className="min-w-0 flex-1 p-[clamp(16px,2.6vw,36px)]">
          <div className="flex justify-between border-b-2 border-ink pb-2">
            <span className="v2-label">Freelance engineering</span>
            <span className="v2-label">
              Season {careerStart.getFullYear()} — Now
            </span>
          </div>
          <h2 className="mt-4 text-[length:clamp(56px,9vw,136px)] leading-[.82] font-normal">
            <span className="v2-caps block tracking-[-.06em]">Admit one</span>
            <em className="block text-[.52em] leading-[1] tracking-[-.03em]">
              ambitious product team.
            </em>
          </h2>

          <dl className="mt-6 grid grid-cols-2 border-t-2 border-l-2 border-ink md:grid-cols-4">
            {[
              ["Feature", "Software, end to end"],
              ["Venue", "Remote"],
              ["Showtimes", "Your time zone"],
              ["Rating", `${clients.success} · ★★★★★`],
            ].map(([term, value]) => (
              <div
                key={term}
                className="border-r-2 border-b-2 border-ink px-3 py-2"
              >
                <dt className="v2-label text-ink-soft">{term}</dt>
                <dd className="v2-caps mt-1 text-[clamp(15px,1.3vw,19px)] leading-tight tracking-[-.03em]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 grid gap-x-8 gap-y-4 md:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="v2-label mb-1.5 text-spot">Programme</p>
              <ol className="space-y-1">
                {clients.bullets.map((bullet, index) => (
                  <li key={bullet} className="text-[16px] leading-snug">
                    <span className="v2-label mr-2 text-spot">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {bullet}
                  </li>
                ))}
              </ol>
            </div>
            {quote ? (
              <figure>
                <p className="v2-label mb-1.5 text-spot">Critics say</p>
                <blockquote className="text-[17px] leading-[1.35] text-pretty italic">
                  “{quote.quote}”
                </blockquote>
                <figcaption className="v2-label mt-2">
                  {quote.name}{" "}
                  <span className="text-ink-soft">— {quote.role}</span>
                </figcaption>
              </figure>
            ) : null}
          </div>
        </div>
        {/* Gate stamp. */}
        <span
          aria-hidden
          className="v2-stamp absolute top-[clamp(52px,6.4vw,92px)] right-[clamp(16px,4%,48px)] rotate-[-11deg] border-[3px] border-spot px-3 py-1.5 text-center text-spot z-10 bg-paper shadow-[0_0_0_3px_var(--color-paper),0_0_0_5px_var(--color-spot)]"
          style={{ "--d": `${STAMP}ms` } as CSSProperties}
        >
          <span className="v2-caps block text-[clamp(22px,2.4vw,34px)] leading-none tracking-[-.04em]">
            Admitted
          </span>
          <span className="v2-label mt-1 block">
            {clients.success} job success
          </span>
        </span>
        {/* Punched notches where the stub tears off. */}
        <span
          aria-hidden
          className="absolute -top-4 -right-4 size-8 rounded-full bg-ink max-sm:hidden"
        />
        <span
          aria-hidden
          className="absolute -right-4 -bottom-4 size-8 rounded-full bg-ink max-sm:hidden"
        />
      </div>

      {/* Stub. It swings away on hover, as if being torn off. */}
      <div className="relative flex origin-bottom-left flex-col justify-between gap-5 border-ink/50 bg-paper p-[clamp(16px,2vw,28px)] text-ink transition-transform duration-300 ease-out hover:translate-x-3 hover:rotate-[5deg] max-sm:border-t-4 max-sm:border-dotted sm:w-[clamp(180px,19vw,250px)] sm:border-l-4 sm:border-dotted motion-reduce:transition-none">
        {/* Conductor's punch holes: the wall shows through. */}
        {PUNCHES.map((delay, index) => (
          <span
            key={delay}
            aria-hidden
            className="v2-punch absolute top-[clamp(16px,2vw,28px)] size-4 rounded-full bg-ink"
            style={
              {
                "--d": `${delay}ms`,
                right: `calc(clamp(16px, 2vw, 28px) + ${index * 24}px)`,
              } as CSSProperties
            }
          />
        ))}
        <div>
          <p className="v2-label">No. 0001</p>
          <p className="v2-caps mt-2 text-[28px] leading-[.9] tracking-[-.04em]">
            Keep this stub
          </p>
        </div>
        <div aria-hidden className="relative flex h-12 sm:h-20">
          {/* Scanner beam. */}
          <span
            className="v2-scan absolute -inset-y-2 w-0.5 bg-spot shadow-[0_0_8px_2px_var(--color-spot)]"
            style={{ "--d": `${SCAN}ms` } as CSSProperties}
          />
          {bars.slice(0, 30).map((bar, index) => (
            <span
              key={index}
              className="h-full bg-ink"
              style={{ width: bar.width * 2, marginRight: bar.gap * 2 }}
            />
          ))}
        </div>
        <div className="grid gap-2">
          <a
            href={clients.cta.href}
            target="_blank"
            rel="noreferrer"
            className="v2-label flex justify-between bg-ink px-3 py-2.5 text-paper transition-colors hover:bg-spot"
          >
            Book on Upwork{" "}
            {/* U+FE0E keeps the arrow as text: iOS otherwise draws ↗ as an emoji. */}
            <span aria-hidden>{"\u2197\uFE0E"}</span>
          </a>
          <a
            href={`mailto:${clients.email}`}
            className="v2-label flex justify-between border-2 border-ink px-3 py-2 transition-colors hover:bg-ink hover:text-paper"
          >
            Box office <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
