import { PROGRAM_CATALOG } from "../data/programCatalog";

export const site = {
  url: "https://smart-roots.vercel.app",
  name: "Smartroots Discovery",
  ogImage: "/og-image.png",
  themeColor: "#1F6F54",
};

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  h1: string;
  summary: string;
  changefreq: string;
  priority: string;
}

export const pages: PageMeta[] = [
  {
    path: "/",
    title: "Child Strengths Assessment & Best-Fit Learning Path | Smartroots",
    description:
      "A free 3-minute assessment that maps your child's strengths in maths, science, language, focus, curiosity and teamwork, then suggests the best-fit learning program.",
    h1: "Discover what your child is naturally good at",
    summary:
      "Answer 12 short questions about everyday moments with your child. Smartroots Discovery turns them into a strengths profile and recommends the learning program that fits best, with a clear match strength and the reasons behind it. Free, no sign-up needed.",
    changefreq: "weekly",
    priority: "1.0",
  },
  {
    path: "/assessment",
    title: "Free Child Strengths Assessment (3 Minutes) | Smartroots",
    description:
      "Take the free 12-question assessment for children in Grades 1 to 10. See strengths, areas to nurture and the best-fit learning program in minutes.",
    h1: "Free child strengths assessment",
    summary:
      "Twelve everyday-situation questions for parents of children in Grades 1 to 10. No sign-up needed, and your answers stay in your browser.",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/programs",
    title: "Learning Programs for Every Kind of Child | Smartroots Discovery",
    description:
      "Explore four learning programs: Elite Scholars, Innovation & Design Lab, Collaborative Leaders and Foundation Mastery, and see which children each suits best.",
    h1: "Four learning programs, one for every kind of child",
    summary:
      "Smartroots matches children to Elite Scholars, Innovation & Design Lab, Collaborative Leaders Track or Foundation Mastery Course based on their strengths.",
    changefreq: "monthly",
    priority: "0.8",
  },
  {
    path: "/privacy",
    title: "Privacy and How We Use Your Data | Smartroots Discovery",
    description:
      "Your answers are processed in your browser. Data is stored or emailed only if you choose to sign in or request an emailed report.",
    h1: "Privacy and how we use your data",
    summary:
      "Answers are processed on your device. Nothing is stored unless you sign in to save a result, and nothing is emailed unless you ask for a report.",
    changefreq: "yearly",
    priority: "0.3",
  },
];

export const faq = [
  {
    q: "How does the assessment work?",
    a: "You answer 12 short questions about everyday moments, such as how your child reacts to a tricky puzzle or a group activity. Your answers become six ratings (maths, science, language, focus, curiosity and teamwork) that a small machine-learning model turns into a recommended program with a match strength.",
  },
  {
    q: "Is it free, and do I need to sign in?",
    a: "It is free and needs no sign-in. Signing in with Google is optional and only used to save your result to a private registry.",
  },
  {
    q: "How accurate is the recommendation?",
    a: "Treat it as guidance, not a diagnosis or an exam. The model was trained offline on a synthetic dataset built from our program criteria, so it reflects how our programs are defined rather than outcomes for real children. The match strength shows how clear the fit is, and a close second place means more than one path suits your child.",
  },
  {
    q: "What happens to my answers?",
    a: "They stay in your browser. They only leave your device if you choose to email yourself the report, or sign in to save the result.",
  },
  {
    q: "Which grades is it for?",
    a: "Children in Grades 1 to 10.",
  },
  {
    q: "Does the result decide my child's future?",
    a: "No. It is a starting point for a conversation with your child and their teachers. Children grow and change, so retake it any time.",
  },
];

export function absoluteUrl(path: string): string {
  return site.url + (path === "/" ? "/" : path);
}

export function getPage(path: string): PageMeta | undefined {
  return pages.find((p) => p.path === path);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Head tags shared by the prerenderer (build time) and the client hook (runtime). */
export function buildHeadTags(path: string, opts: { noindex?: boolean } = {}): string {
  const page = getPage(path) ?? pages[0];
  const url = absoluteUrl(page.path);
  const image = site.url + site.ogImage;
  return [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="${opts.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join("\n    ");
}

export function buildJsonLd(path: string): object {
  const graph: object[] = [
    {
      "@type": "Organization",
      "@id": `${site.url}/#org`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/favicon.svg`,
    },
    {
      "@type": "WebApplication",
      "@id": `${site.url}/#app`,
      name: site.name,
      url: site.url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "en",
      description: pages[0].description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      publisher: { "@id": `${site.url}/#org` },
    },
  ];

  if (path === "/") {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  } else {
    const page = getPage(path);
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: page?.h1 ?? "Page", item: absoluteUrl(path) },
      ],
    });
  }

  if (path === "/programs") {
    graph.push({
      "@type": "ItemList",
      name: "Smartroots learning programs",
      itemListElement: PROGRAM_CATALOG.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.title,
        description: p.description,
        url: `${absoluteUrl("/programs")}#${p.slug}`,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
