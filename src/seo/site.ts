import { FIELDS, FIELD_IDS } from "../data/fields";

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
    title: "Free Career Quiz for Students: Find What You're Great At | Smartroots",
    description:
      "Answer 27 quick statements and a model trained on 532 real careers shows your strengths, the career fields that fit, and the stream and exams to know in India. Free, private, no sign-up.",
    h1: "Find out what you are great at, and where it can take you",
    summary:
      "Smartroots is a free career quiz for students in Class 8 to 12. Answer 27 quick statements about what you enjoy, your school strengths and how you like to work. A model trained on 532 real occupations shows your strengths, the career fields that fit you, matching careers and a roadmap with streams and entrance exams for India. Your answers stay on your device.",
    changefreq: "weekly",
    priority: "1.0",
  },
  {
    path: "/assessment",
    title: "Free Career Quiz: 27 Quick Statements, About 5 Minutes | Smartroots",
    description:
      "Tell us what you enjoy, how strong you are at school subjects and how you like to work. Get your career fields, matching careers and a roadmap. No sign-up.",
    h1: "Free career quiz for students",
    summary:
      "27 short statements in three parts: what you enjoy, your school strengths and how you like to work. Answer on a scale from 1 to 5. Nothing leaves your device while you take it.",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/careers",
    title: "10 Career Fields and 532 Careers Explained for Indian Students | Smartroots",
    description:
      "Explore technology, engineering, science, healthcare, business, creative, education, law, skilled trades and agriculture, with streams, subjects, courses and entrance exams for India.",
    h1: "Ten career fields, 532 real careers",
    summary:
      "Browse ten career fields with the stream to choose, subjects to focus on, courses after school and the entrance exams to know. Search 532 real careers described by the O*NET occupational database.",
    changefreq: "monthly",
    priority: "0.8",
  },
  {
    path: "/about",
    title: "About Smartroots: How the Career Model Works | Smartroots",
    description:
      "How Smartroots turns a short quiz into career guidance: real O*NET occupation data, a trained model that runs on your device, an optional Gemini AI mentor and a fallback ladder. With honest accuracy numbers.",
    h1: "About Smartroots",
    summary:
      "Smartroots helps students find their strengths and see where they could lead. It uses real occupation data from O*NET, a model trained to place students in ten career fields, and an optional Gemini AI mentor, with built-in fallbacks. The page explains the data, the accuracy and the limits.",
    changefreq: "monthly",
    priority: "0.7",
  },
  {
    path: "/privacy",
    title: "Privacy and How We Use Your Data | Smartroots Discovery",
    description:
      "Your answers are processed in your browser. Data leaves your device only if you ask the optional AI mentor, and you see exactly what is sent first.",
    h1: "Privacy and how we use your data",
    summary:
      "Answers are processed on your device and stored only in your browser. The optional AI mentor receives a short summary, never your name or individual answers.",
    changefreq: "yearly",
    priority: "0.3",
  },
];

export const faq = [
  {
    q: "How does the quiz work?",
    a: "You rate 27 short statements from 1 to 5 about what you enjoy, how strong you are at school subjects and how you like to work. A trained model compares the pattern with 532 real occupations and scores ten career fields, then a matching step finds the careers whose profile looks most like yours.",
  },
  {
    q: "Is it free, and do I need to sign in?",
    a: "It is free and needs no account. The result is kept in your own browser.",
  },
  {
    q: "How accurate is it?",
    a: "It is a good guide to a short list, not a single answer. On careers the model had never seen, the right field was in its top three about 86% of the time, and its top pick was right about 56% of the time, because career fields overlap and self-ratings are noisy. That is why you see three fields and a reminder to explore.",
  },
  {
    q: "What is the AI mentor, and is it safe?",
    a: "It is optional. If you press the button, Google's Gemini reads a short summary of your result (class, stream, an optional note, your strongest areas and a few career titles) and writes a personal roadmap. Your name and individual answers are never sent, and you can see exactly what is sent first. If it is unavailable, a built-in roadmap is shown.",
  },
  {
    q: "Where does the career data come from?",
    a: "From O*NET, the US Department of Labor's database that describes occupations by their interests, knowledge and work styles. The Indian streams, courses and exams were written by hand, so please confirm them on official websites.",
  },
  {
    q: "Does the result decide my future?",
    a: "No. It is a starting point for exploring and for talking with a teacher, parent or counsellor. Interests grow and change, so retake it every year.",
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

  if (path === "/careers") {
    graph.push({
      "@type": "ItemList",
      name: "Career fields",
      itemListElement: FIELD_IDS.map((id, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: FIELDS[id].name,
        description: FIELDS[id].tagline,
        url: `${absoluteUrl("/careers")}#${id}`,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
