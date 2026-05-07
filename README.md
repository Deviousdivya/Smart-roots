# Smartroots Discovery

Smartroots Discovery is an AI-powered assessment engine designed to help parents find the optimal learning path for their children. It uses Gemini AI to analyze child interests and developmental stages, providing personalized course recommendations.

## 🚀 Setup Instructions

### 1. Environment Variables
Create a `.env` file in the root directory and add the following keys (you can find these in your Firebase and Google AI Studio settings):

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_DATABASE_ID="(default)"

GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
```

### 2. Firebase Configuration
- **Auth**: Enable **Google Sign-In** in the Firebase Console under Authentication > Sign-in method.
- **Firestore**: Create a Firestore database in **Native Mode**.
- **Authorized Domains**: Add your deployment domain (e.g., `vercel.app`) to the "Authorized domains" list in Firebase Auth settings.

### 3. Installation
```bash
npm install
npm run dev
```

## 🏗️ Architecture Decisions

- **Framework**: Built with **React 18** and **Vite** for high-performance frontend delivery.
- **Styling**: Utilizes **Tailwind CSS** with a custom design system focused on "Glassmorphism" and high precision for a premium educational feel.
- **State Management**: Uses React Hooks (`useState`, `useEffect`, `useRef`) for local state and Firebase Auth for global user state.
- **Backend (Serverless)**: 
  - **Firebase**: Handles authentication and the "Registry" (Firestore) for storing discovery reports.
  - **Vercel Functions**: A proxy API (`/api/index.ts`) handles sensitive operations like sending emails via Resend to keep API keys secure.
- **AI Integration**: Direct integration with **Gemini 1.5 Flash** for rapid, intelligent course mapping and report generation.

## 🤖 AI Tools Used

- **Gemini 1.5 Flash**: The core engine for generating personalized reports based on parent input.
- **Google AI Studio SDK**: Used for seamless communication with Google's latest LLMs.
- **Framer Motion**: Powering all UI transitions and "breathable" animations.

## 🧠 Challenges Faced

- **Auth Redirects**: Handling the identity flow within nested iframes in development environments required careful `signInWithPopup` implementation.
- **Report Consistency**: Ensuring the AI consistently returns structured data for the "Discovery Registry" while maintaining a conversational and helpful tone in the email reports.
- **Deployment Synchronization**: Synchronizing environment variables across Vercel, Firebase, and local development to ensure the "Discovery Engine" remains stable.

## 📈 Future Improvements

- **Predictive Analytics**: Use historical data to suggest common learning paths based on child age cohorts.
- **Interactive Graphs**: D3.js integration to visualize child developmental strengths (e.g., a "Skill Radar" chart).
- **Multi-Child Profiles**: Allow parents to manage multiple reports under a single dashboard.
- **Offline Assessment**: Implement PWA (Progressive Web App) capabilities for assessments in low-connectivity areas.
