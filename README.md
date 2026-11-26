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

