<div align="center">

# 🌱 Smartroots Discovery
### See What Your Child Is Naturally Good At in About a Minute, Powered by a Trained Machine-Learning Model

[![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

<p align="center">
  <b>Six quick taps become a clear learning profile: your child's key strengths, one focused way to help them grow, and the program that fits best.</b>
</p>

<p align="center">
  🌐 <b>Live app:</b> <a href="https://smart-roots.vercel.app">smart-roots.vercel.app</a>
</p>

[Key Features](#-key-features) • [How It Works](#-how-it-works) • [The ML Model](#-the-ml-model) • [SEO and Performance](#-seo-and-performance) • [Quick Start](#-quick-start-guide) • [Deploy](#-deploy-on-vercel)

---

</div>

## 📌 Overview

Choosing a learning path for a child is guesswork for most parents. **Smartroots Discovery** makes it a one-minute, tap-only quiz. A parent answers **six one-line questions**, one for each strength (maths, science, language, focus, curiosity and teamwork), by tapping from 1 (*Not yet*) to 5 (*Always*). A small trained model then shows the child's **learning style** (The Analytical Thinker, The Creative Builder, The Collaborative Leader or The Steady Achiever), their **key strengths**, **one thing to try this week**, and the **learning program** that fits best, with an honest match strength and a runner-up when the call is close.

There is **no sign-in wall**. The whole quiz and the recommendation run in the browser. Signing in with Google is optional and only saves the result to a private registry. The model is 1.3 KB of weights, so results are instant and nothing is uploaded while you answer.

```
   6 one-line questions, tapped on a 1-5 scale  ──►  six 1-5 ratings + grade
                                                              │
                                                              ▼
                                      ┌──────────────────────────────────┐
                                      │ src/ml/predict.ts + model.json   │  standardise → linear layer → softmax
                                      └────────────────┬─────────────────┘
                                                       ▼
   Learning style · key strengths · trait bars · focus-area tip · best program · match strength
                                                       │
                  ┌────────────────────────────────────┼─────────────────────────────┐
                  ▼                                    ▼                             ▼
          Save as PDF (print)               Email report (Resend)      Firestore registry (optional sign-in)
```

---

## ✨ Key Features

- **Six taps, about a minute**: one short question per strength, personalised with the child's name and answered on one simple 1 to 5 scale. No typing, no reading walls. Progress survives a refresh and number keys 1 to 5 work.
- **🎯 Trained recommendation model**: four programs scored with real probabilities, with an honest "close second" when more than one path fits.
- **A clear reveal, not a long report**: the result opens with the child's learning style and an animated match ring, then their key strengths, animated trait bars for all six areas, and a single "try this week" tip for the focus area.
- **A modern, professional design**: an animated gradient hero, scroll-triggered reveals, count-ups, a cursor-following card highlight, glass surfaces and a refined indigo palette in light and dark themes.
- **🚫 No sign-in required**: sign-in is optional, and a failed or blocked registry save never hides the result.
- **📄 Save as PDF or email it**: browser print stylesheet for PDF, and a server-rendered email report through Resend.
- **🔎 Built for search**: a prerendered page per route, structured data, sitemap and social previews.
- **♿ Accessible**: semantic landmarks, skip link, labelled form controls, keyboard-first quiz, visible focus and reduced-motion support.
- **🌗 Light and dark themes** that follow the device setting.
- **✅ Verified in code**: 20 tests, plus a parity check that proves the in-browser model matches scikit-learn to within 1e-6.

---

## 🧩 How It Works

| Step | What happens |
| :--- | :--- |
| **1. About the child** | First name and grade (1 to 10). |
| **2. Six taps** | One question per trait, answered from 1 (Not yet) to 5 (Always). Each answer is used directly as the rating the model was trained on. |
| **3. Prediction** | `predict()` returns probabilities for the four programs, a confidence band and the traits that mattered most. |
| **4. Result** | Learning style, key strengths, trait bars, focus-area tip, and the best-fit program with a plain-language match. |
| **5. Share** | Save as PDF, email the report, or (optionally) sign in to keep it in the registry. |

---

## 🏗️ Project Structure

```
Smart-roots/
├── api/
│   ├── index.ts               # Express app: /api/health and /api/send-report (Vercel function)
│   └── _report.ts             # Validates the payload and renders the escaped HTML email
├── ml/                        # Dataset generator, training script, parity check, methodology
├── scripts/prerender.mjs      # Writes a real HTML file per route plus sitemap.xml after the build
├── public/                    # robots.txt, favicon, social preview image
├── src/
│   ├── pages/                 # Home, Assessment, Result, Programs, Privacy, NotFound
│   ├── components/            # Layout, PowerBars, Ring, Reveal, CountUp, SpotlightCard, Logo
│   ├── data/                  # questions, traits and the program catalogue (pure data)
│   ├── lib/                   # scoring, session storage, registry save, email client
│   ├── ml/                    # model.json, predict.ts, tests
│   ├── seo/                   # page metadata, JSON-LD, runtime head updates
│   └── auth/                  # Optional Google sign-in (Firebase is loaded lazily)
├── server.ts                  # Local Express + Vite dev server
├── firestore.rules            # Create-only rules for the registry
└── vercel.json                # Rewrites, caching and security headers
```

---

## 🤖 The ML Model

| | |
| :--- | :--- |
| **Task** | 4-class classification: Elite Scholars, Innovation & Design Lab, Collaborative Leaders, Foundation Mastery |
| **Inputs** | Maths, science, language, focus, curiosity, teamwork (1 to 5) and grade (1 to 10) |
| **Model** | Multinomial logistic regression, chosen over a neural network and gradient boosting by cross-validated log-loss |
| **Test accuracy** | **82.8 %** on 6,000 held-out profiles (the labelling rubric's own ceiling is 82.7 %) |
| **High-confidence slice** | 74 % of profiles reach ≥ 70 % confidence, and 92.5 % of those are correct |
| **Size** | 1.3 KB of weights, run in plain TypeScript |

### ⚠️ Read this before trusting the numbers

No public dataset exists for this task. Smartroots' four programs are its own catalogue and the inputs are parent-reported, so there are no real "child → program" records to download. The web search and the reasons each candidate was rejected are written up in [`ml/README.md`](ml/README.md).

The model is therefore trained on a **synthetic dataset** whose labels come from a written rubric of the product's original logic, sampled with deliberate overlap so the model learns calibrated probabilities. It is a smooth, explainable, testable replacement for hand-written rules. **It is not evidence of what actually helps a child learn**, and the accuracy is measured against the rubric, not real enrolment outcomes. The app says so on the home page, the FAQ, the privacy page and every result. When real placements exist, drop them into `ml/data/profiles.csv` and retrain; nothing else in the app changes.

### Retrain

```bash
pip install -r ml/requirements.txt
python ml/generate_dataset.py     # writes ml/data/profiles.csv
python ml/train.py                # trains, evaluates, exports src/ml/model.json
node ml/check_parity.mjs          # TypeScript vs scikit-learn
npm test                          # unit tests
```

---

## 🔎 SEO and Performance

- **One prerendered HTML file per public route** (`/`, `/assessment`, `/programs`, `/privacy`), each with its own title, description, canonical URL, Open Graph and Twitter tags, JSON-LD and a plain-text copy of the content, so crawlers that do not run JavaScript see the right page.
- **Structured data**: Organization, WebApplication, FAQPage on the home page, ItemList on the programs page and breadcrumbs.
- **`sitemap.xml` and `robots.txt`** are generated at build time. The private `/result` page is `noindex`.
- **Fast first load**: the entry bundle dropped from about 1.4 MB to about 0.42 MB (136 KB gzipped). Firebase loads lazily after the page is interactive and only when needed. PDF export uses the browser's print engine, so no PDF library ships to visitors.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js 20+** and **npm**
- A **Firebase** project with Google sign-in and Firestore (Native mode), only if you want the optional registry
- A free **[Resend](https://resend.com/api-keys)** API key for email reports
- Python 3.10+ only if you want to retrain the model

### Step 1: Clone and install

```bash
git clone https://github.com/Deviousdivya/Smart-roots.git
cd Smart-roots
npm install
```

### Step 2: Configure

```bash
cp .env.example .env     # then fill in your own values
```

| Name | Required | Description |
| :--- | :--- | :--- |
| `VITE_FIREBASE_API_KEY` … `VITE_FIREBASE_APP_ID` | For the registry | Web app config from Firebase Project Settings. |
| `VITE_FIREBASE_DATABASE_ID` | No | Firestore database id (defaults to `(default)`). |
| `RESEND_API_KEY` | For email | Server-side only. Never prefix it with `VITE_`. |
| `REPORT_FROM_EMAIL` | No | Sender on a domain verified in Resend. Defaults to Resend's test sender. |

For the registry, enable **Google** under Firebase Authentication, add your deployment domain (for example `vercel.app`) to **Authorized domains**, and deploy [`firestore.rules`](firestore.rules).

### Step 3: Run

```bash
npm run dev          # http://localhost:3000 (Express + Vite, includes /api)
```

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Dev server with the email API. |
| `npm run build` | Production build, then prerender every route and write the sitemap. |
| `npm test` | 20 tests: model, scoring, program profiles and email safety. |
| `npm run lint` | Strict type-check with `tsc`. |
| `npm run ml:data` / `ml:train` / `ml:check` | Regenerate data, retrain, verify parity. |

---

## ☁️ Deploy on Vercel

1. Import the repository in Vercel (the **Vite** preset is detected).
2. Add `RESEND_API_KEY` and, for the registry, the `VITE_FIREBASE_*` variables under **Settings → Environment Variables**.
3. Deploy. [`vercel.json`](vercel.json) routes `/api/*` to the serverless function, serves each prerendered page as static HTML, and falls back to the single-page app for everything else.

> With Resend's free test sender (`onboarding@resend.dev`) mail can only be delivered to your own Resend account address. Verify a domain to send to parents.

---

## 🔌 API Reference

### `GET /api/health`
Returns `{ "status": "ok" }`.

### `POST /api/send-report`
Sends one report email to the parent. The browser sends structured data and the server validates it and renders the email itself, with every value HTML-escaped. It does not accept arbitrary HTML.

| Field | Rules |
| :--- | :--- |
| `email` | Required, valid address, up to 200 characters. |
| `parentName` | Required, up to 100 characters. |
| `childName` | Required, 2 to 40 characters. |
| `grade` | Required, e.g. `Grade 6`. |
| `program` | Must be one of the four program names. |
| `probability` | Number from 0 to 1. |
| `traits` | Integers 1 to 5 for `math`, `science`, `language`, `focus`, `curiosity`, `social`. |
| `runnerUp` | Optional `{ program, probability }`. |
| `website` | Hidden honeypot. If filled, the request is accepted and silently dropped. |

Responses: `200` sent, `400` invalid input, `500` email not configured, `502` the email provider rejected or could not send the message.

---

## 🛠️ Technology Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript (strict), Vite 6, Tailwind CSS 4, React Router 7, Motion, lucide-react, Plus Jakarta Sans and Inter fonts |
| **Machine learning** | scikit-learn (training), plain TypeScript (inference), Node test runner |
| **Auth and data** | Firebase Auth (Google) and Cloud Firestore, both optional and lazy-loaded |
| **Email** | Resend, through a Vercel serverless function |
| **SEO** | Build-time prerendering, JSON-LD, sitemap, Open Graph |
| **Deployment** | Vercel |

---

## 📈 Future Improvements

- Train on **real placement and completion data** once Smartroots has it, and compare against the rubric baseline.
- **Multi-child profiles** under a single parent dashboard.
- Optional **localised questions** for more languages.
- **Offline-first PWA** for low-connectivity areas.

---

## 🤝 Contributing

Suggestions and bug reports are welcome. Fork the repository, create a feature branch, commit your changes and open a Pull Request.

---

<div align="center">

© Divya Bharat · [GitHub](https://github.com/Deviousdivya) · [LinkedIn](https://www.linkedin.com/in/divya-bharat-348868276)

</div>
