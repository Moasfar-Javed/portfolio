import {
  contact,
  experience,
  freelance,
  metrics,
  moreProjects,
  projects,
  testimonials,
  type Project,
} from "../data/site";

/**
 * Copy and derived data for the current site. Facts (projects, roles, dates,
 * testimonials) come from `data/site.ts`, which the archived /v1 site also reads;
 * only the voice that is specific to this design lives here.
 */

export const identity = {
  name: "Moasfar Javed",
  role: "Full stack engineer",
  since: 2023,
  title: "Moasfar Javed — Full stack engineer",
};

/** One line of status, shown in the hero. */
export const availability = "Open to senior roles and freelance";

export const sections = [
  { id: "work", label: "Work" },
  { id: "record", label: "Record" },
  { id: "clients", label: "For hire" },
  { id: "contact", label: "Contact" },
] as const;

/** Every home section with an id, in page order. The header highlights the one being read. */
export const homeSectionIds: readonly string[] = [
  "top",
  "about",
  ...sections.map((section) => section.id),
];

/** First path segments from the old URL scheme (and friendly aliases) → section ids here. */
export const legacySectionAliases: Record<string, string> = {
  hero: "top",
  impact: "top",
  about: "about",
  projects: "work",
  portfolio: "work",
  work: "work",
  journey: "record",
  record: "record",
  // The tools section is gone; old links land on the record.
  stack: "record",
  tools: "record",
  freelance: "clients",
  testimonials: "clients",
  clients: "clients",
  contact: "contact",
};

export type Portrait = { src: string; alt: string; caption: string };

export const hero: {
  headlineCaps: string;
  headlineItalic: string;
  dek: string;
  facts: { label: string; value: string }[];
  /** Set to `null` to run the hero without a photo. */
  portrait: Portrait | null;
} = {
  headlineCaps: "I build the",
  headlineItalic: "whole thing.",
  dek: "A full stack engineer embedded with teams and clients from first sketch to production: web and mobile frontends, the APIs, data and AI behind them, and the cloud they run on.",
  facts: [
    { label: "Currently", value: experience[0]?.org ?? "" },
    { label: "Status", value: availability },
  ],
  portrait: {
    src: "/assets/pic.png",
    alt: "Portrait of Moasfar Javed",
    caption: "Fig. 1 — The author.",
  },
};

/**
 * How a piece of the intro statement is set: heavy caps, italic serif, the oxblood
 * highlight, or plain serif.
 */
export type StatementTone = "caps" | "italic" | "mark" | "plain";

export const intro = {
  kicker: "Introduction",
  /** The opening paragraph, set as one large statement. Read in order, it is plain text. */
  statement: [
    { tone: "caps", text: "I’m a" },
    { tone: "mark", text: "full stack engineer." },
    { tone: "plain", text: "I build systems that bring value to" },
    { tone: "caps", text: "the business" },
    { tone: "italic", text: "and" },
    { tone: "caps", text: "the user," },
    {
      tone: "plain",
      text: "equally at home in mobile apps, backend services, web platforms and cloud infrastructure.",
    },
  ] as { tone: StatementTone; text: string }[],
  /** The rest of the introduction, set small as numbered notes under the statement. */
  notes: [
    "I partner with teams and clients to ship software end to end and take ownership of the process: from interaction design and app architecture to APIs, data models and production operations.",
    "My experience spans startup products, freelance client builds and large cross-functional teams. I’ve shipped consumer apps, real-time systems, admin platforms, 3D scanning workflows, fintech features and cloud-backed solutions.",
  ],
  /** Three running banners under the notes: what I build, how I work, what I care about. */
  banners: [
    [
      "Mobile apps",
      "Web apps",
      "APIs",
      "Services",
      "Cloud infra",
      "Real-time systems",
      "Admin platforms",
      "AI features",
    ],
    [
      "Agile + async teams",
      "Team leadership",
      "Code reviews",
      "Mentorship",
      "Consultation",
      "End-to-end ownership",
    ],
    [
      "Product thinking",
      "Design systems",
      "Testing",
      "CI/CD",
      "Performance",
      "Accessibility",
      "Observability",
      "Security",
    ],
  ],
};

export { metrics };

/** An excerpt of the second testimonial, set large between the intro and the work. */
export const pullQuote = {
  text: "He played an essential role on my team and was a big part of getting the product to where it is today.",
  /** Words in `text` set in heavy caps for emphasis. */
  emphasis: "essential role",
  name: testimonials[1]?.name ?? "",
  role: testimonials[1]?.role ?? "",
};

export const featuredProjects: Project[] = projects;
export const archiveProjects: Project[] = moreProjects;
export const allProjects: Project[] = [...projects, ...moreProjects];

export function findProject(slug: string) {
  return allProjects.find((p) => p.slug === slug) ?? null;
}

/** "01"-style running number across featured and archive work. */
export function projectNumber(slug: string) {
  const index = allProjects.findIndex((p) => p.slug === slug);
  return String(index + 1).padStart(2, "0");
}

export function projectPath(slug: string) {
  return `/work/${slug}`;
}

/** Make sure a line from the data file reads as a finished sentence. */
export function sentence(text: string) {
  const trimmed = text.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

const monthNames = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

/**
 * First day of the earliest role in the experience list ("Jul 2023 — Sep 2023" gives
 * 1 July 2023). Falls back to 1 January of `identity.since` if no period parses.
 */
export const careerStart: Date = (() => {
  let earliest: Date | null = null;
  for (const item of experience) {
    const match = /^([A-Za-z]{3})\w*\s+(\d{4})/.exec(item.period);
    if (!match) continue;
    const month = monthNames.indexOf(match[1]!.toLowerCase());
    if (month < 0) continue;
    const date = new Date(Number(match[2]), month, 1);
    if (!earliest || date < earliest) earliest = date;
  }
  return earliest ?? new Date(identity.since, 0, 1);
})();

export const record = experience.map((item) => ({
  ...item,
  period: item.period || "Ongoing",
  description: sentence(item.description),
}));

export const clients = {
  quote: testimonials[0] ?? null,
  title: freelance.title,
  body: "I’ve partnered with founders, agencies and product leads. Expect crisp communication, proactive ownership and code you can hand off without regret.",
  // Not just mobile: the shared data file (also read by /v1) predates the full stack framing.
  bullets: freelance.bullets.map((bullet) =>
    bullet.startsWith("Mobile, backend")
      ? "Web, mobile, backend and admin development"
      : bullet,
  ),
  cta: freelance.cta,
  email: contact.email,
  success:
    metrics.find((metric) => /success/i.test(metric.label))?.value ?? "100%",
};

export const correspondence = {
  kicker: "Correspondence",
  headlineCaps: "Write",
  headlineItalic: "to me.",
  dek: sentence(contact.subtitle),
  email: contact.email,
  links: [
    ...contact.socials.filter((link) => !("download" in link)),
    { label: "Upwork", href: freelance.cta.href },
    ...contact.socials.filter((link) => "download" in link),
  ] as { label: string; href: string; download?: string }[],
};
