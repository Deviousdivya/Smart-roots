<div align="center">

# 🌱 Smartroots

### A career quiz that finds a student's strengths and shows where they could lead

[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

🌐 **Live:** [smart-roots.vercel.app](https://smart-roots.vercel.app)

</div>

---

## 📌 Overview

At 15, most students are asked to choose a stream, and soon a career, with very little information about themselves. **Smartroots** asks 27 quick statements, reads the answers with a **model trained on real occupation data**, and shows:

- **Your strengths**: what you enjoy, where you are strong at school, how you like to work.
- **Career fields that fit you**: ten fields, scored by the trained model, with the reasons.
- **Real careers that match**: from 532 occupations in the US Department of Labor's O*NET database.
- **A roadmap for India**: the stream, subjects, courses and entrance exams for each field.
- **A personal plan**, written by an optional **Gemini AI mentor**, or by a built-in roadmap if the AI is unavailable.

Everything except the optional AI mentor runs **on the student's own device**.

---

## 🪜 The fallback ladder

The app always gives an answer. Each layer is independent, and a failure only moves it down one rung.

```
 Quiz answers (27 statements, in the browser)
        │
        ▼
 1. Trained model  ── field probabilities ──► careers matched against 532 real occupations
        │ fails or returns something unusable
        ▼
 2. Rule-based comparison with each field's average profile (no learning)
        │ career table cannot load
        ▼
 3. Fields only, with the curated example careers for each field

 On top of that, for the personal plan:
 A. Gemini AI mentor (optional, server-side)  ──► validated JSON roadmap
        │ no key, rate limit, timeout, bad answer
        ▼
 B. Built-in roadmap written from the pathway guides in src/data/fields.ts
```

| Layer | Where it runs | Needs |
| :--- | :--- | :--- |
| Trained model + career matching | The student's browser | Nothing (a 24 KB model file and a 170 KB career table) |
| AI mentor | A Vercel function that calls Gemini | `GEMINI_API_KEY` |

---

## 🧠 The model

| | |
| :--- | :--- |
| **Data** | [O*NET 31.0](https://www.onetcenter.org/database.html): 923 occupations, of which 532 usually need training or a degree and fit one of ten fields |
| **Features (21)** | 6 interest types, 11 school-subject strengths, 4 work styles, all taken from measured O*NET values |
| **Targets** | Ten career fields: Technology & Data, Engineering & Architecture, Science & Research, Healthcare & Medicine, Business & Finance, Creative/Media/Design, Education & Social Impact, Law & Public Service, Skilled Trades, Agriculture & Environment |
| **Training examples** | 30,000 *simulated students* sampled around real occupation profiles, with realistic exaggeration, noise and generous or harsh rating habits |
| **Model** | A small neural network (also compared with logistic regression and gradient boosting), exported to JSON and run in the browser |

**Honest evaluation.** The split is by *occupation*, so the model is tested on careers it has never seen:

| | Right field in top 3 | Top pick right |
| :--- | ---: | ---: |
| **Chosen model (neural network)** | **86%** | **56%** |
| Simple "nearest field average" (no learning) | 87% | 56% |
| Gradient boosting (not shipped) | 87% | 56% |
| Chosen model with **noise-free** answers | 100% | 77% |

Career fields overlap, and self-ratings are noisy, so every model lands at the same ceiling. That is why the app shows a **short list of three fields**, careers with a match score and a reminder to explore, rather than a single "answer". No public dataset records which careers real students *should* choose, so the data is simulated around real occupation profiles. The model has not been validated against real students' later lives.

Matching careers use cosine similarity between the student's relative profile and each occupation, blended with the model's field probability. Answers are **centred per person** so someone who rates everything high looks the same as someone who rates everything low.

Full details, and how to retrain, are in [`ml/README.md`](ml/README.md).

---

## 🏗️ Project structure

```
Smart-roots/
├── api/index.ts           # Express app = Vercel function: /api/health and /api/mentor (Gemini)
├── ml/
│   ├── build_careers.py   # O*NET -> data/occupations.csv (532 occupations x 21 features)
│   ├── train.py           # simulates students, trains, evaluates, exports the model
│   ├── data/occupations.csv
│   └── reports/           # metrics.json, parity_fixtures.json
├── src/
│   ├── ml/                # careerModel.json, careers.json, runtime.ts (the browser model)
│   ├── lib/               # analysis.ts (answers -> result, fallback ladder), mentor.ts, session.ts
│   ├── data/              # questions.ts, features.ts, fields.ts (India pathway guides)
│   ├── pages/             # Home, Assessment, Result, Careers, About, Privacy
│   └── components/        # Layout, Bars, Ring, icons ...
├── scripts/prerender.mjs  # one real HTML page per route + sitemap, for search engines
└── server.ts              # local dev server (Vite + the same API)
```

---

## 🚀 Getting started

```bash
npm install
npm run dev          # http://localhost:3000 (set PORT to change it)
npm test             # 124 tests (also run by GitHub Actions on every push)
npm run build        # production build + prerendered pages
```

### Features beyond the quiz
- **Career search** on `/careers` ranks title matches first and can be filtered by field and education level.
- **Shortlist**: star careers to keep a private list in this browser.
- **Download my results** saves a JSON snapshot (no raw answers) from the results page.
- **Installable**: a web app manifest lets phones add the quiz to the home screen.
- **Similar careers and compare**: from the shortlist, see five careers with the closest profile, or compare two side by side.
- **Result history**: the last five results are kept in the browser, with a note on whether your top field changed.
- **Copy a summary**: a plain-text version of the result for a message or note.
- **What to build**: each matched career shows up to three interests, subjects or work styles it leans on more than you do now.
- **Keyboard answers**: focus a statement and press 1 to 5.
- **Career search API**: `GET /api/careers?q=nurse&field=health&zone=4&limit=10` searches the 532 careers (no student data involved).
- **Study plan**: each field's roadmap has a weekly plan (3, 5, 8 or 12 hours) that rotates through its subjects.
- **Shortlist export**: copy the shortlist as text or download it as CSV.
- **Retake reminder**: returning students are nudged after about six months.
- **Fields API**: `GET /api/fields` and `/api/fields/:id` serve the stream, subjects, courses and exams for each field.
- **Data validator**: `python ml/validate_data.py` checks the generated career table and model with no packages.
- **Error boundary**: a crash shows a recovery screen instead of a blank page; answers stay saved.

### Environment variables (optional)

| Variable | Purpose |
| :--- | :--- |
| `GEMINI_API_KEY` | Switches on the AI mentor. Without it the app works fully and shows the built-in roadmap. Get a key at [aistudio.google.com](https://aistudio.google.com/app/apikey). |
| `GEMINI_MODEL` | Overrides the first model to try. Default order: `gemini-2.5-flash`, then `gemini-2.0-flash`. |

Set them in a local `.env`, or in your Vercel project under **Settings → Environment Variables**. The key is read only on the server and is never sent to the browser.

### Retrain the model

```bash
pip install -r ml/requirements.txt
python ml/build_careers.py     # downloads O*NET 31.0 (13 MB) the first time
python ml/train.py             # writes src/ml/careerModel.json, careers.json and reports/
npm test                       # proves the TypeScript runtime matches scikit-learn
```

---

## 🔌 API

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | `{ ok: true, mentor: boolean }`: whether the AI mentor is configured. |
| `POST` | `/api/mentor` | Turns a short, anonymous result summary into a personal roadmap with Gemini. |

`POST /api/mentor` accepts only class, stream, an optional 240-character note, the three-letter interest code, up to six strengths, up to three career fields and up to six career titles. Everything is validated and length-limited, the note is passed to the model as data (not instructions), the response is checked field by field before it is returned, and requests are rate-limited. Status codes: `400` invalid, `429` rate-limited, `502` Gemini failed, `503` not configured. The app treats any failure as a cue to show the built-in roadmap.

---

## 🔒 Privacy

- Name (optional), class, stream and answers are processed in the browser and kept only in `localStorage`.
- The AI mentor is **opt-in**, and the result page shows the exact data before it is sent. It never receives your name or individual answers, and nothing is stored or logged.
- No accounts, advertising or tracking cookies.

---

## 🛠️ Technology stack

| Area | Technologies |
| :--- | :--- |
| **Front end** | React 19, TypeScript, Vite 6, React Router 7, Tailwind CSS 4, Motion, Lucide |
| **ML** | Python, scikit-learn, pandas, NumPy (training); plain TypeScript (inference) |
| **AI mentor** | Google Gemini REST API with structured JSON output |
| **Server** | Express as a single Vercel serverless function |
| **Quality** | `node:test` through tsx: model parity with scikit-learn, personas, every fallback step, API validation |

---

## ⚠️ Limits

This is guidance, not a psychometric test, a diagnosis or an admission guarantee. Occupation titles are standard US names. The Indian streams, courses and exams were written by hand and change over time, so the app tells students to confirm them on official websites.

---

## 🙏 Attribution

This project uses information from the **O\*NET 31.0 Database** by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O\*NET® is a trademark of USDOL/ETA. Smartroots has modified the information (selected occupations, combined and rescaled measures). USDOL/ETA has not approved, endorsed or tested these modifications.

Built by [Divya Bharat](https://github.com/Deviousdivya).
