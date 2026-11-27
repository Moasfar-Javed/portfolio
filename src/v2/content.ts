import {
  about,
  contact,
  experience,
  freelance,
  metrics,
  moreProjects,
  projects,
  skillGroups,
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
  role: "Full stack forward deployed engineer",
  since: 2023,
  title: "Moasfar Javed — Full stack forward deployed engineer",
};

/** One line of status, shown in the hero. */
export const availability = "Open to senior roles and freelance";

export const sections = [
  { id: "work", label: "Work" },
  { id: "record", label: "Record" },
  { id: "tools", label: "Tools" },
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
  stack: "tools",
  tools: "tools",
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

export const intro = {
  kicker: "Introduction",
  headlineCaps: "Full-stack execution,",
  headlineItalic: "strong product mindset.",
  paragraphs: [
    "I’m a full stack forward deployed engineer. I build systems that bring value to the business and the user, staying equally comfortable in mobile apps, backend services, web platforms and cloud infrastructure.",
    "I partner with teams and clients to ship software end to end and take ownership of the process: from interaction design and app architecture to APIs, data models and production operations.",
    "My experience spans startup products, freelance client builds and large cross-functional teams. I’ve shipped consumer apps, real-time systems, admin platforms, 3D scanning workflows, fintech features and cloud-backed solutions.",
  ],
  specialities: about.highlights,
};

export { metrics };

/** An excerpt of the second testimonial, set large between the intro and the work. */
export const pullQuote = {
  text: "He played an essential role on my team and was a big part of getting the product to where it is today.",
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

export const record = experience.map((item) => ({
  ...item,
  period: item.period || "Ongoing",
  description: sentence(item.description),
}));

const toolTitles: Record<string, string> = {
  "Data & infra": "Data & infrastructure",
  "Tools & delivery": "Delivery",
};

const toolItems: Record<string, string> = {
  "Fire/Supa base": "Firebase, Supabase",
  "AI Code Gen": "AI code generation",
};

export const tools = skillGroups.map((group) => ({
  title: toolTitles[group.title] ?? group.title,
  items: group.items.map((item) => toolItems[item] ?? item),
}));

export const clients = {
  quote: testimonials[0] ?? null,
  title: freelance.title,
  body: "I’ve partnered with founders, agencies and product leads. Expect crisp communication, proactive ownership and code you can hand off without regret.",
  bullets: freelance.bullets,
  cta: freelance.cta,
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
