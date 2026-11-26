<div align="center">

# 🌱 Smartroots Discovery
### A Course-Matching Engine for Parents, Powered by a Trained Machine-Learning Model

[![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

<p align="center">
  <b>Parents rate their child on six skills. A small trained model returns the best-fit program, how strong the match is, and why.</b>
</p>

<p align="center">
  🌐 <b>Live app:</b> <a href="https://smart-roots.vercel.app">smart-roots.vercel.app</a>
</p>

[Key Features](#-key-features) • [How It Works](#-how-it-works) • [The ML Model](#-the-ml-model) • [Quick Start](#-quick-start-guide) • [Deploy](#-deploy-on-vercel) • [Technology Stack](#-technology-stack)

---

</div>

## 📌 Overview

Choosing a learning path for a child is guesswork for most parents. **Smartroots Discovery** turns it into a short, guided assessment. A parent signs in, describes their child (grade, maths, science and language confidence, focus, curiosity, social skills) and receives a recommendation among four programs, with a match percentage, the traits that drove it and a runner-up when the call is close.

The recommendation is produced by a **trained model that runs in the browser**, not by hand-written `if` statements and not by a call to a hosted LLM. It is a 1.3 KB set of weights, so results appear instantly and need no extra network request.

```
   Parent rates the child (6 skills + grade)
                    │
                    ▼
   ┌──────────────────────────────────┐
   │  src/ml/predict.ts               │   standardise → linear layer → softmax
   │  model.json (trained offline)    │   no ML runtime, no network call
   └────────────────┬─────────────────┘
                    ▼
   Program · match % · top reasons · runner-up
                    │
        ┌───────────┴────────────┐
        ▼                        ▼
  Firestore "responses"     POST /api/send-report
  (signed-in parents)       Vercel function → Resend email
```

---

## ✨ Key Features

- **🎯 Trained recommendation model**: four programs scored with real probabilities instead of fixed cut-offs, so borderline children get an honest "close second".
- **🔍 Explainable results**: every recommendation lists the traits that mattered most, found by resetting each input to average and measuring the drop.
- **📊 Match strength meter**: shows how confident the model is and surfaces the runner-up when the margin is small.
- **✅ Verified in code**: unit tests plus a parity check prove the in-browser model reproduces scikit-learn's output to within 1e-6.
- **🔐 Google sign-in and a private registry**: assessments are saved to Firestore, with rules that allow create-only writes for signed-in users.
- **📄 PDF and email report**: download the report or deliver it by email through Resend.
- **🎨 Polished UI**: glassmorphism design with Motion animations, responsive from phones to desktops.

---

## 🧩 How It Works

| Step | What happens |
| :--- | :--- |
| **1. Welcome and sign in** | Google sign-in through Firebase Auth. |
| **2. Basic details** | Parent name, child name and grade. |
| **3. Academic and traits** | Six 1–5 sliders for maths, science, language, focus, curiosity and social skills. |
| **4. Analysis** | The profile is passed to `predict()` in `src/ml/predict.ts`. The response is stored in Firestore. |
| **5. Result** | Program, match strength, reasons, runner-up. Download as PDF or deliver by email. |

---

## 🏗️ Project Structure

```
Smart-roots/
├── api/index.ts               # Vercel function: sends reports via Resend
├── ml/                        # Dataset generator, training script, parity check, docs
│   ├── generate_dataset.py
│   ├── train.py
│   ├── check_parity.mjs
│   ├── data/profiles.csv
│   └── reports/
├── src/
│   ├── App.tsx                # Assessment flow and result screen
│   ├── ml/
│   │   ├── model.json         # Trained weights (exported by ml/train.py)
│   │   ├── predict.ts         # In-browser inference and explanations
│   │   ├── predict.test.ts    # Unit tests
│   │   └── programs.ts        # Program descriptions, icons and colours
│   └── lib/firebase.ts        # Firebase client
├── server.ts                  # Local Express + Vite dev server
├── firestore.rules            # Create-only rules for the registry
└── vercel.json                # Rewrites for /api and the SPA
```

---

## 🤖 The ML Model

| | |
| :--- | :--- |
| **Task** | 4-class classification: Elite Scholars, Innovation & Design Lab, Collaborative Leaders, Foundation Mastery |
| **Inputs** | Maths, science, language, focus, curiosity, social skills (1–5) and grade (1–10) |
| **Model** | Multinomial logistic regression, chosen over a neural network and gradient boosting by cross-validated log-loss |
| **Test accuracy** | **82.8 %** on 6,000 held-out profiles (the labelling rubric's own ceiling is 82.7 %) |
| **High-confidence slice** | 74 % of profiles reach ≥ 70 % confidence, and 92.5 % of those are correct |
| **Size** | 1.3 KB of weights, run in plain TypeScript |

### ⚠️ Read this before trusting the numbers

No public dataset exists for this task. Smartroots' four programs are its own catalogue and the inputs are parent-rated scores, so there are no real "child → program" records to download. The web search and the reasons each candidate was rejected are written up in [`ml/README.md`](ml/README.md).

The model is therefore trained on a **synthetic dataset** whose labels come from a written rubric of the product's original logic, sampled with deliberate overlap so the model learns calibrated probabilities. It is a smooth, explainable, testable replacement for hand-written rules. **It is not evidence of what actually helps a child learn**, and the accuracy is measured against the rubric, not real enrolment outcomes. When real placements exist, drop them into `ml/data/profiles.csv` and retrain; nothing else in the app changes.

### Retrain

```bash
pip install -r ml/requirements.txt
python ml/generate_dataset.py     # writes ml/data/profiles.csv
python ml/train.py                # trains, evaluates, exports src/ml/model.json
node ml/check_parity.mjs          # TypeScript vs scikit-learn
npm test                          # unit tests
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js 20+** and **npm**
- A **Firebase** project with Google sign-in and Firestore (Native mode)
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
| `VITE_FIREBASE_API_KEY` … `VITE_FIREBASE_APP_ID` | Yes | Web app config from Firebase Project Settings. |
| `VITE_FIREBASE_DATABASE_ID` | No | Firestore database id (defaults to `(default)`). |
| `RESEND_API_KEY` | For email | Server-side only. Never prefix it with `VITE_`. |

In Firebase, enable **Google** under Authentication → Sign-in method, add your deployment domain (for example `vercel.app`) to **Authorized domains**, and deploy [`firestore.rules`](firestore.rules).

### Step 3: Run

```bash
npm run dev          # http://localhost:3000 (Express + Vite, includes /api)
```

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Dev server with the email API. |
| `npm run build` | Production build in `dist/`. |
| `npm test` | Unit tests for the model runtime. |
| `npm run lint` | Type-check with `tsc`. |
| `npm run ml:data` / `ml:train` / `ml:check` | Regenerate data, retrain, verify parity. |

---

## ☁️ Deploy on Vercel

1. Import the repository in Vercel (the **Vite** preset is detected).
2. Add the `VITE_FIREBASE_*` variables and `RESEND_API_KEY` under **Settings → Environment Variables**.
3. Deploy. [`vercel.json`](vercel.json) routes `/api/*` to the serverless function and everything else to the SPA.

> With Resend's free test sender (`onboarding@resend.dev`) mail can only be delivered to your own Resend account address. Verify a domain to send to parents.

---

## 🔌 API Reference

### `GET /api/health`
Returns `{ "status": "ok" }`.

### `POST /api/send-report`
Sends the report email to the parent and a notification to the admin address.

| Field | Description |
| :--- | :--- |
| `email` | Parent's address. |
| `userName` | Parent's name. |
| `reportData` | HTML fragment with the summary and recommendation. |
| `adminEmail` | Optional address that receives a notification. |

Responses: `200` on success, `400` if Resend rejects the message, `500` if `RESEND_API_KEY` is missing or delivery fails.

---

## 🛠️ Technology Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, lucide-react |
| **Machine learning** | scikit-learn (training), plain TypeScript (inference), Node test runner |
| **Auth and data** | Firebase Auth (Google), Cloud Firestore |
| **Email** | Resend, through a Vercel serverless function |
| **Reports** | html2canvas, jsPDF |
| **Deployment** | Vercel |

---

## 📈 Future Improvements

- Train on **real placement and completion data** once Smartroots has it, and compare against the rubric baseline.
- **Multi-child profiles** under a single parent dashboard.
- A **skill radar** chart on the result screen.
- **Offline-first PWA** for low-connectivity areas.

---

## 🤝 Contributing

Suggestions and bug reports are welcome. Fork the repository, create a feature branch, commit your changes and open a Pull Request.

---

<div align="center">

© Divya Bharat · [GitHub](https://github.com/Deviousdivya) · [LinkedIn](https://www.linkedin.com/in/divya-bharat-348868276)

</div>
