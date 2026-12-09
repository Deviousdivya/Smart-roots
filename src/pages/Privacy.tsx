import { Link } from "react-router-dom";
import { useSeo } from "../seo/useSeo";

const SECTIONS = [
  {
    title: "What stays on your device",
    body: "Your name (optional), class, stream and every answer are processed in your browser. The analysis is done on your device by a small model that ships with the page. Nothing is uploaded while you take the quiz or view your result.",
  },
  {
    title: "What the AI mentor receives, only if you press the button",
    body: "The optional AI mentor sends a short summary to our server, which passes it to Google's Gemini: your class, stream, the optional note you wrote, your three-letter interest code, your strongest school areas, three career fields and six career titles. It never receives your name or your individual answers. The result page shows the exact data before you decide. We do not store it and we do not log it.",
  },
  {
    title: "The note you can write",
    body: "The free-text note on the last quiz screen is optional and is only ever sent if you ask the AI mentor. Please do not write your full name, phone number, school or address in it.",
  },
  {
    title: "Browser storage",
    body: "Your answers and result are kept in your browser's local storage so a refresh does not lose them. Retaking the quiz or clearing your browser data removes them. We use no accounts, advertising or tracking cookies.",
  },
  {
    title: "Where the data comes from",
    body: "Career information comes from the O*NET 31.0 database of the US Department of Labor (CC BY 4.0). It describes occupations, not people. No personal data is used to build the model.",
  },
  {
    title: "What this tool is not",
    body: "It is guidance based on your own answers. It is not a psychological test, a diagnosis or an admission guarantee. Please talk to a teacher, parent or counsellor before making big decisions.",
  },
];

export default function Privacy() {
  useSeo("/privacy");
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Privacy and how we use your data</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">
        Short version: the quiz and your result stay on your device. Data leaves it only if you press the optional AI mentor button, and you see exactly what is sent first.
      </p>
      <div className="mt-10 space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-2xl font-semibold">{s.title}</h2>
            <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-10 text-muted">
        Questions? Contact the maintainer through the{" "}
        <a className="font-medium text-brand underline" href="https://github.com/Deviousdivya/Smart-roots/issues" rel="noopener">GitHub repository</a>.{" "}
        <Link className="font-medium text-brand underline" to="/assessment">Take the quiz</Link>
      </p>
    </div>
  );
}
