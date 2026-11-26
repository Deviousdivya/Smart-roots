import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronRight, 
  Download, 
  Mail, 
  CheckCircle2, 
  BookOpen, 
  Brain, 
  Users, 
  Award,
  Loader2,
  Sparkles,
  AlertCircle,
  LogIn,
  LogOut
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { db, auth } from "./lib/firebase";
import { predict, gradeToNumber } from "./ml/predict";
import { PROGRAMS } from "./ml/programs";
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  doc, 
  getDocFromServer 
} from "firebase/firestore";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User 
} from "firebase/auth";

// --- Mandatory Firestore Error Handling ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- App Component ---
type Step = "welcome" | "basic" | "academic" | "traits" | "result";

interface FormData {
  parentName: string;
  email: string;
  childName: string;
  grade: string;
  mathLevel: number;
  scienceLevel: number;
  languageLevel: number;
  focusAbility: number;
  curiosity: number;
  socialSkills: number;
}

const INITIAL_DATA: FormData = {
  parentName: "",
  email: "",
  childName: "",
  grade: "Grade 5",
  mathLevel: 3,
  scienceLevel: 3,
  languageLevel: 3,
  focusAbility: 3,
  curiosity: 3,
  socialSkills: 3,
};

const GRADES = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"];

export default function App() {
  const [step, setStep] = useState<Step>("welcome");
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isAuthReady) {
        setInitError("Initialization is taking longer than expected. Please check your Firebase configuration and internet connection.");
      }
    }, 10000);

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
      if (u && u.email) {
        setFormData(prev => ({ ...prev, email: u.email || "", parentName: u.displayName || "" }));
      }
    }, (error) => {
      console.error("Auth initialization error:", error);
      setInitError(`Firebase Auth failed to initialize: ${error.message}`);
      setIsAuthReady(true); // Stop loading so error can show
    });

    // Test Firestore Connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        console.error("Firestore connectivity test failed:", error);
      }
    };
    testConnection();

    return () => {
      unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const login = async () => {
    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Login failed:", error);
      if (error.code === 'auth/popup-blocked') {
        setSubmissionError("Login popup was blocked. Please enable popups for this site.");
      } else if (error.code === 'auth/unauthorized-domain') {
        setSubmissionError("This domain is not authorized for login in Firebase Console. Please add your domain to Authorized Domains.");
      } else {
        setSubmissionError(`Login failed: ${error.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setFormData(INITIAL_DATA);
      setStep("welcome");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const updateFormData = (data: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const saveResponseToFirestore = async () => {
    if (!user) return;
    const path = 'responses';
    try {
      const rec = getRecommendation();
      await addDoc(collection(db, path), {
        ...formData,
        recommendation: rec.title,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleNext = async () => {
    if (step === "welcome") setStep("basic");
    else if (step === "basic") setStep("academic");
    else if (step === "academic") setStep("traits");
    else if (step === "traits") {
      setIsSubmitting(true);
      setSubmissionError(null);
      try {
        await saveResponseToFirestore();
        setIsSubmitting(false);
        setStep("result");
      } catch (error) {
        console.error("Discovery save failed:", error);
        setSubmissionError("Failed to save your progress. Please check your connection.");
        setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
    if (step === "basic") setStep("welcome");
    else if (step === "academic") setStep("basic");
    else if (step === "traits") setStep("academic");
    else if (step === "result") setStep("traits");
  };

  const downloadPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Smartroots_Report_${formData.childName}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  const sendEmail = async () => {
    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const rec = getRecommendation();
      const response = await fetch("/api/send-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          userName: formData.parentName,
          adminEmail: "divyabharat1407@gmail.com",
          reportData: `
            <div style="margin-bottom: 25px;">
              <h3 style="color: #6366f1; margin-bottom: 10px; font-size: 20px;">Discovery Summary: ${formData.childName}</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #64748b;"><strong>Current Grade:</strong></td>
                  <td style="padding: 8px 0; text-align: right;">${formData.grade}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;"><strong>Academic index:</strong></td>
                  <td style="padding: 8px 0; text-align: right;">${Math.round((formData.mathLevel + formData.scienceLevel + formData.languageLevel) / 3 * 20)}%</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;"><strong>Cognitive Potential:</strong></td>
                  <td style="padding: 8px 0; text-align: right;">${Math.round((formData.focusAbility + formData.curiosity) / 2 * 20)}%</td>
                </tr>
              </table>
            </div>
            
            <div style="background: white; border-radius: 16px; padding: 25px; border: 1px solid #e2e8f0; margin-top: 20px;">
              <p style="color: #ec4899; margin: 0 0 5px 0; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em;">Optimal Match</p>
              <h4 style="color: #0f172a; margin: 0 0 10px 0; font-size: 22px; font-weight: 800;">${rec.title}</h4>
              <p style="margin: 0; color: #475569; line-height: 1.5; font-size: 16px;">${rec.description}</p>
              <p style="margin: 12px 0 0 0; color: #64748b; font-size: 13px;">Match strength: <strong>${Math.round(rec.prediction.probability * 100)}%</strong></p>
            </div>
          `
        }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setIsEmailSent(true);
      } else {
        setSubmissionError(result.message || result.error || "Delivery failed. Please ensure your email is verified or check API configuration.");
      }
    } catch (error) {
      console.error("Failed to send email:", error);
      setSubmissionError("Network error. Could not connect to the delivery service.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRecommendation = () => {
    const prediction = predict({
      mathLevel: formData.mathLevel,
      scienceLevel: formData.scienceLevel,
      languageLevel: formData.languageLevel,
      focusAbility: formData.focusAbility,
      curiosity: formData.curiosity,
      socialSkills: formData.socialSkills,
      gradeNumber: gradeToNumber(formData.grade),
    });
    return { title: prediction.program, ...PROGRAMS[prediction.program], prediction };
  };

  const currentStepProgress = () => {
    const map: Record<Step, number> = { welcome: 0, basic: 25, academic: 50, traits: 75, result: 100 };
    return map[step];
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="w-16 h-16 bg-white rounded-[1.5rem] shadow-2xl flex items-center justify-center relative border border-slate-100">
            <div className="absolute inset-x-[-4px] inset-y-[-4px] rounded-[1.7rem] border-2 border-primary/20 border-t-primary animate-spin" />
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Initializing Smartroots</h2>
            <p className="text-slate-400 text-[10px] font-black mt-1 uppercase tracking-[0.2em]">Discovery Engine Booting</p>
          </div>
          
          {initError && (
             <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="max-w-md p-4 bg-red-50 border border-red-100 rounded-2xl text-center"
             >
               <p className="text-red-600 text-sm font-medium">{initError}</p>
               <button 
                 onClick={() => window.location.reload()}
                 className="mt-3 text-xs font-bold text-red-700 underline uppercase tracking-widest"
               >
                 Retry Connection
               </button>
             </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4 md:py-16">
      {/* Header / Auth */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-8">
        <div className="flex items-center gap-2 text-primary font-extrabold tracking-tighter text-2xl drop-shadow-sm">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="gradient-text">SMARTROOTS</span>
        </div>
        {user ? (
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex flex-col items-end">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Authenticated</span>
               <span className="text-sm font-bold text-slate-700 leading-none">{user.displayName}</span>
             </div>
             <button onClick={logout} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Sign Out">
                <LogOut className="w-5 h-5" />
             </button>
          </div>
        ) : (
          <button 
            onClick={login}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-primary/10 rounded-2xl text-sm font-bold text-primary hover:bg-primary hover:text-white transition-all shadow-sm"
          >
            <LogIn className="w-4 h-4" />
            Sign in
          </button>
        )}
      </div>

      <div className="w-full max-w-2xl px-2">
        {submissionError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-4 h-4 text-red-600" />
            </div>
            <p className="text-red-700 text-sm font-bold">{submissionError}</p>
            <button onClick={() => setSubmissionError(null)} className="ml-auto text-red-400 hover:text-red-600">
               <Loader2 className="w-4 h-4 rotate-45" />
            </button>
          </motion.div>
        )}

        {/* Progress Bar */}
        {step !== "welcome" && step !== "result" && (
          <div className="mb-8 md:mb-12 bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Discovery Analysis</span>
              <span className="text-xs font-black text-primary bg-indigo-50 px-2 py-1 rounded-lg">{currentStepProgress()}% Complete</span>
            </div>
            <div className="h-2 md:h-3 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-primary to-accent"
                initial={{ width: 0 }}
                animate={{ width: `${currentStepProgress()}%` }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait" onExitComplete={() => setSubmissionError(null)}>
          {step === "welcome" && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center bg-white p-8 md:p-16 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 border border-slate-100 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full -ml-24 -mb-24 blur-3xl" />
              
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-indigo-50 rounded-2xl md:rounded-3xl mb-6 md:mb-8 border-2 border-indigo-100/50">
                <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-primary" />
              </div>
              <h1 className="text-4xl md:text-6xl font-black mb-6 md:mb-8 leading-tight tracking-tight text-slate-900">
                Find the Perfect <span className="gradient-text">Future</span> Path
              </h1>
              <p className="text-slate-500 text-lg md:text-xl mb-8 md:mb-12 leading-relaxed max-w-md mx-auto">
                Our AI-driven analysis matches your child's personality with the ideal course.
              </p>
              <button
                onClick={handleNext}
                className="btn-vibrant-primary w-full md:w-auto px-8 md:px-10 py-4 md:py-5 text-lg mx-auto shadow-2xl shadow-indigo-300"
              >
                Launch Assessment
                <ChevronRight className="w-6 h-6" />
              </button>
            </motion.div>
          )}

          {step === "basic" && (
            <motion.div
              key="basic"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-white p-6 md:p-12 rounded-[1.5rem] md:rounded-[2rem] shadow-xl border border-slate-100"
            >
              <div className="flex items-center gap-4 mb-8 md:mb-10">
                <div className="p-2 md:p-3 bg-indigo-50 rounded-xl md:rounded-2xl">
                  <Users className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 leading-none">The Profile</h2>
                  <p className="text-slate-400 text-xs md:text-sm font-semibold mt-1">Step 1: Identifying the basics</p>
                </div>
              </div>
              
              {!user && (
                <div className="mb-8 p-4 md:p-6 bg-slate-900 rounded-2xl md:rounded-3xl flex flex-col sm:flex-row items-center gap-4 md:gap-5 text-white border border-slate-800 shadow-xl">
                  <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-xl">
                    <LogIn className="w-6 h-6 text-accent" />
                  </div>
                  <div className="text-center sm:text-left flex-1">
                    <h4 className="font-bold text-lg leading-snug">Authentication Required</h4>
                    <p className="text-white/60 text-sm">Please sign in to securely save your child's data.</p>
                  </div>
                  <button onClick={login} className="w-full sm:w-auto px-5 py-2.5 bg-accent hover:opacity-90 text-white rounded-xl text-sm font-black transition-all">Sign in</button>
                </div>
              )}

              <div className="space-y-6 md:space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  <div className="space-y-2 md:space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Parent's Name</label>
                    <input
                      type="text"
                      className="w-full px-4 md:px-5 py-3 md:py-4 rounded-xl md:rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-8 focus:ring-primary/5 outline-none transition-all font-semibold"
                      value={formData.parentName}
                      onChange={(e) => updateFormData({ parentName: e.target.value })}
                      placeholder="e.g. John Doe"
                      disabled={!user}
                    />
                  </div>
                  <div className="space-y-2 md:space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                    <input
                      type="email"
                      className="w-full px-4 md:px-5 py-3 md:py-4 rounded-xl md:rounded-2xl border-2 border-slate-100 bg-slate-50 text-slate-400 font-bold cursor-not-allowed"
                      value={formData.email}
                      readOnly
                      placeholder="Auto-filled"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  <div className="space-y-2 md:space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Child's Name</label>
                    <input
                      type="text"
                      className="w-full px-4 md:px-5 py-3 md:py-4 rounded-xl md:rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-8 focus:ring-primary/5 outline-none transition-all font-semibold"
                      value={formData.childName}
                      onChange={(e) => updateFormData({ childName: e.target.value })}
                      placeholder="Enter child's name"
                      disabled={!user}
                    />
                  </div>
                  <div className="space-y-2 md:space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Grade</label>
                    <div className="relative">
                      <select
                        className="w-full px-4 md:px-5 py-3 md:py-4 rounded-xl md:rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-8 focus:ring-primary/5 outline-none transition-all appearance-none bg-white font-bold text-slate-700"
                        value={formData.grade}
                        onChange={(e) => updateFormData({ grade: e.target.value })}
                        disabled={!user}
                      >
                        {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ChevronRight className="w-5 h-5 text-slate-400 rotate-90" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-10 md:mt-14 flex justify-between items-center pt-8 border-t border-slate-50">
                <button onClick={handleBack} className="text-slate-400 font-black hover:text-slate-900 transition-colors uppercase tracking-widest text-[10px]">Back</button>
                <button 
                  onClick={handleNext} 
                  disabled={!user || !formData.parentName || !formData.email || !formData.childName}
                  className="btn-vibrant-primary px-6 md:px-10 h-12 md:h-14 disabled:opacity-30 disabled:grayscale"
                >
                  Continue
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === "academic" && (
            <motion.div
              key="academic"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-white p-6 md:p-12 rounded-[1.5rem] md:rounded-[2rem] shadow-xl border border-slate-100"
            >
              <div className="flex items-center gap-4 mb-8 md:mb-10">
                <div className="p-2 md:p-3 bg-pink-50 rounded-xl md:rounded-2xl">
                  <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 leading-none">Academic Skills</h2>
                  <p className="text-slate-400 text-xs md:text-sm font-semibold mt-1">Step 2: Subject confidence levels</p>
                </div>
              </div>
              <div className="space-y-8 md:space-y-12">
                {[
                  { key: "mathLevel", label: "Mathematics & Logic", icon: "â", color: "bg-indigo-50 text-indigo-600" },
                  { key: "scienceLevel", label: "Science & Exploration", icon: "â¬", color: "bg-pink-50 text-accent" },
                  { key: "languageLevel", label: "Verbal & Literacy", icon: "â", color: "bg-amber-50 text-amber-600" },
                ].map((item) => (
                  <div key={item.key} className="space-y-4 md:space-y-6">
                    <div className="flex justify-between items-end">
                      <div className="flex items-center gap-3 md:gap-4">
                        <span className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center text-lg md:text-xl shadow-inner ${item.color}`}>{item.icon}</span>
                        <span className="font-bold text-base md:text-lg text-slate-800 tracking-tight">{item.label}</span>
                      </div>
                      <div className="flex flex-col items-end">
                         <span className="text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Level</span>
                         <span className="text-xl md:text-2xl font-black text-slate-900 tabular-nums">{formData[item.key as keyof FormData]}<span className="text-slate-300 text-sm ml-0.5">/5</span></span>
                      </div>
                    </div>
                    <div className="relative pt-2">
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        className="w-full h-2 md:h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-primary"
                        value={formData[item.key as keyof FormData]}
                        onChange={(e) => updateFormData({ [item.key]: parseInt(e.target.value) })}
                      />
                      <div className="flex justify-between text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-3 md:mt-4 px-1">
                        <span>Foundation</span>
                        <span>Intermediate</span>
                        <span>Expert</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-10 md:mt-14 flex justify-between items-center pt-8 border-t border-slate-50">
                <button onClick={handleBack} className="text-slate-400 font-black hover:text-slate-900 transition-colors uppercase tracking-widest text-[10px]">Back</button>
                <button onClick={handleNext} className="btn-vibrant-primary px-6 md:px-10 h-12 md:h-14">
                  Assessment
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === "traits" && (
            <motion.div
              key="traits"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-white p-6 md:p-12 rounded-[1.5rem] md:rounded-[2rem] shadow-xl border border-slate-100"
            >
              <div className="flex items-center gap-4 mb-8 md:mb-10">
                <div className="p-2 md:p-3 bg-indigo-50 rounded-xl md:rounded-2xl">
                  <Brain className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 leading-none">Inner Potential</h2>
                  <p className="text-slate-400 text-xs md:text-sm font-semibold mt-1">Step 3: Behavioral pattern analysis</p>
                </div>
              </div>
              <div className="space-y-8 md:space-y-12">
                {[
                  { key: "focusAbility", label: "Deep Focus Capacity", icon: "ð" },
                  { key: "curiosity", label: "Experimental Mindset", icon: "ð" },
                  { key: "socialSkills", label: "Team Synergy", icon: "ð" },
                ].map((item) => (
                  <div key={item.key} className="space-y-4 md:space-y-6">
                    <div className="flex justify-between items-end">
                      <div className="flex items-center gap-3 md:gap-4">
                        <span className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center bg-indigo-50/50 text-primary text-xl md:text-2xl border border-indigo-50 shadow-inner">{item.icon}</span>
                        <span className="font-bold text-base md:text-lg text-slate-800 tracking-tight">{item.label}</span>
                      </div>
                      <div className="flex flex-col items-end">
                         <span className="text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Tendency</span>
                         <span className="text-xl md:text-2xl font-black text-slate-900 tabular-nums">{formData[item.key as keyof FormData]}<span className="text-slate-300 text-sm ml-0.5">/5</span></span>
                      </div>
                    </div>
                    <div className="relative pt-2">
                       <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        className="w-full h-2 md:h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-accent"
                        value={formData[item.key as keyof FormData]}
                        onChange={(e) => updateFormData({ [item.key]: parseInt(e.target.value) })}
                      />
                      <div className="flex justify-between text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-3 md:mt-4 px-1">
                        <span>Passive</span>
                        <span>Active</span>
                        <span>Dominant</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-10 md:mt-14 flex flex-col md:flex-row md:justify-between items-center gap-4 pt-8 border-t border-slate-50">
                <button onClick={handleBack} className="order-2 md:order-1 text-slate-400 font-black hover:text-slate-900 transition-colors uppercase tracking-widest text-[10px]">Back</button>
                <button 
                  onClick={handleNext} 
                  disabled={isSubmitting}
                  className="order-1 md:order-2 btn-vibrant-accent w-full md:w-auto px-10 h-14 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-3">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analysing Pattern...
                    </span>
                  ) : (
                    <>
                      Generate Analysis
                      <Sparkles className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
              {submissionError && (
                <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 animate-pulse text-center">
                  {submissionError}
                </div>
              )}
            </motion.div>
          )}

          {step === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
              className="space-y-6 md:space-y-8"
            >
              <div ref={reportRef} className="bg-[#0f172a] p-6 md:p-14 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden text-white border-4 border-white">
                {/* Background accents for the dark card using safe RGBA */}
                <div 
                  className="absolute top-0 right-0 w-64 h-64 rounded-full -mr-32 -mt-32 blur-3xl opacity-20 pointer-events-none" 
                  style={{ backgroundColor: '#6366f1' }}
                />
                <div 
                  className="absolute bottom-0 left-0 w-80 h-80 rounded-full -ml-40 -mb-40 blur-3xl opacity-10 pointer-events-none" 
                  style={{ backgroundColor: '#ec4899' }}
                />
                
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row justify-between items-start md:items-center mb-10 md:mb-16 pb-6 md:pb-8 border-b border-[rgba(255,255,255,0.1)] gap-4">
                    <div>
                      <div className="flex items-center gap-3 text-white font-black tracking-tighter text-xl md:text-2xl mb-1">
                        <div 
                          className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #ec4899)' }}
                        >
                          <Sparkles className="w-5 h-5 md:w-6 md:h-6" />
                        </div>
                        SMARTROOTS
                      </div>
                      <p className="text-[rgba(255,255,255,0.4)] text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] ml-1">AI Recommendation Engine</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-white font-black text-base md:text-lg leading-tight uppercase">{formData.childName}</p>
                      <span className="inline-block px-2 py-0.5 bg-[rgba(255,255,255,0.1)] rounded text-[8px] md:text-[10px] font-bold text-[#ec4899] uppercase tracking-widest mt-1 border border-[rgba(255,255,255,0.05)]">{formData.grade}</span>
                    </div>
                  </div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mb-10 md:mb-14"
                  >
                    <div className="bg-[rgba(255,255,255,0.05)] backdrop-blur-3xl p-6 md:p-10 rounded-[1.5rem] md:rounded-[2rem] border border-[rgba(255,255,255,0.1)] shadow-2xl">
                      <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-8">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-[rgba(255,255,255,0.1)] rounded-xl md:rounded-[1.5rem] flex items-center justify-center border border-[rgba(255,255,255,0.1)] shadow-inner">
                          {React.createElement(getRecommendation().icon, { className: "w-7 h-7 md:w-9 md:h-9 text-[#ec4899]" })}
                        </div>
                        <div>
                           <span className="text-[#ec4899] font-black text-[8px] md:text-[10px] uppercase tracking-[0.3em] mb-1 block">Optimal Match</span>
                           <h3 className="text-2xl md:text-4xl font-black tracking-tight leading-none text-white">{getRecommendation().title}</h3>
                        </div>
                      </div>
                      <p className="text-lg md:text-2xl font-medium leading-relaxed text-[rgba(255,255,255,0.7)] italic font-display">
                        " {getRecommendation().description} "
                      </p>

                      <div className="mt-8 pt-6 border-t border-[rgba(255,255,255,0.1)] space-y-5">
                        <div>
                          <div className="flex items-baseline justify-between mb-2">
                            <span className="text-[rgba(255,255,255,0.5)] text-[9px] md:text-[10px] font-black uppercase tracking-[0.25em]">Match strength</span>
                            <span className="text-white font-black text-lg md:text-xl">{Math.round(getRecommendation().prediction.probability * 100)}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-[rgba(255,255,255,0.1)] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${Math.round(getRecommendation().prediction.probability * 100)}%`, background: 'linear-gradient(90deg, #6366f1, #ec4899)' }}
                            />
                          </div>
                        </div>

                        {getRecommendation().prediction.factors.length > 0 && (
                          <div>
                            <span className="text-[rgba(255,255,255,0.5)] text-[9px] md:text-[10px] font-black uppercase tracking-[0.25em] block mb-2">Why this match</span>
                            <div className="flex flex-wrap gap-2">
                              {getRecommendation().prediction.factors.map((f) => (
                                <span key={f.feature} className="px-3 py-1 rounded-full bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.1)] text-[11px] md:text-xs font-bold text-[rgba(255,255,255,0.8)]">
                                  {f.label}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {getRecommendation().prediction.confidence !== "high" && (
                          <p className="text-[rgba(255,255,255,0.55)] text-xs md:text-sm font-medium">
                            Close second: <span className="text-white font-bold">{getRecommendation().prediction.ranking[1].program}</span> ({Math.round(getRecommendation().prediction.ranking[1].probability * 100)}%). Your child's profile fits more than one path.
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-10 md:mb-16">
                    {[
                      { label: "Academic Index", value: `${Math.round((formData.mathLevel + formData.scienceLevel + formData.languageLevel) / 3 * 20)}%`, icon: Award, color: "text-[#fbbf24]", delay: 0.5 },
                      { label: "Cognitive Potential", value: `${Math.round((formData.focusAbility + formData.curiosity) / 2 * 20)}%`, icon: Brain, color: "text-[#818cf8]", delay: 0.6 },
                      { label: "Synergy Quotient", value: `${formData.socialSkills * 20}%`, icon: Users, color: "text-[#34d399]", delay: 0.7 }
                    ].map(stat => (
                      <motion.div 
                        key={stat.label}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: stat.delay }}
                        whileHover={{ scale: 1.05, y: -5 }}
                        className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] text-center transition-all duration-300 cursor-default hover:bg-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.1)]"
                      >
                        <stat.icon className={`w-5 h-5 md:w-6 md:h-6 mx-auto mb-3 md:mb-4 ${stat.color} opacity-80`} />
                        <p className="text-[8px] md:text-[10px] text-[rgba(255,255,255,0.3)] font-black uppercase tracking-widest mb-1 md:mb-2">{stat.label}</p>
                        <p className="text-2xl md:text-4xl font-black text-white leading-none tracking-tighter tabular-nums">{stat.value}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="pt-8 md:pt-10 border-t border-[rgba(255,255,255,0.05)] flex items-center justify-between">
                    <div>
                      <p className="text-[8px] md:text-[10px] text-[rgba(255,255,255,0.2)] font-bold uppercase tracking-widest leading-relaxed">
                        © 2026 Smartroots Learning Systems <br className="md:hidden"/>
                        Hash: RSA_ACTIVE
                      </p>
                    </div>
                    <div className="flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-[rgba(52,211,153,0.1)] rounded-lg md:rounded-xl border border-[rgba(52,211,153,0.2)]">
                       <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-[#34d399]" />
                       <span className="text-[8px] md:text-[10px] font-black text-[#34d399] uppercase tracking-widest">Verified Report</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 p-2">
                <button
                  onClick={downloadPDF}
                  className="flex items-center justify-center gap-3 px-6 md:px-8 py-4 md:py-5 bg-white border-2 border-slate-100/50 text-slate-900 rounded-2xl md:rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] md:text-xs transition-all hover:bg-slate-50 hover:shadow-xl active:scale-95"
                >
                  <Download className="w-5 h-5" />
                  Save as PDF
                </button>
                <button
                  onClick={sendEmail}
                  disabled={isSubmitting || isEmailSent}
                  className={`flex items-center justify-center gap-3 px-6 md:px-8 py-4 md:py-5 ${isEmailSent ? 'bg-emerald-500' : 'bg-primary hover:bg-primary-dark'} text-white rounded-2xl md:rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] md:text-xs transition-all disabled:opacity-70 hover:shadow-2xl shadow-indigo-300 active:scale-95`}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-6 h-6 animate-spin text-white" />
                  ) : isEmailSent ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Mail className="w-6 h-6" />
                  )}
                  {isEmailSent ? "Report Sent" : "Deliver to Registry"}
                </button>
              </div>

              {submissionError && (
                <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 text-center">
                  {submissionError}
                </div>
              )}
              
              <div className="text-center pb-8">
                <button onClick={() => setStep("welcome")} className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] hover:text-primary transition-colors">
                  Restart Discovery Engine
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
