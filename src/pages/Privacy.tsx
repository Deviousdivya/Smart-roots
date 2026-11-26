import { Link } from "react-router-dom";
import { useSeo } from "../seo/useSeo";

const SECTIONS = [
  {
    title: "What stays on your device",
    body: "Your child's first name, grade and every answer are processed in your browser. The recommendation is calculated on your device by a small model that ships with the page. Nothing is uploaded while you take the assessment.",
  },
  {
    title: "What we store, and only if you ask",
    body: "If you sign in with Google, your result (child's first name, grade, six trait ratings, the recommended program, and your name and email from your Google account) is saved to a private registry in Google Firebase. Signing in is optional.",
  },
  {
    title: "What we email, and only if you ask",
    body: "If you request an emailed report, your name, email address and the result are sent to our email provider (Resend) to deliver that one message. We do not use the address for marketing.",
  },
  {
    title: "Your child's information",
    body: "We ask only for a first name and a grade, never a surname, photo, school or date of birth. Please use a first name or nickname you are comfortable sharing.",
  },
  {
    title: "Browser storage",
    body: "Your answers are kept in your tab's session storage so a refresh does not lose progress. They are cleared when you close the tab or retake the assessment. We use no advertising or tracking cookies.",
  },
  {
    title: "What this tool is not",
    body: "It is guidance based on a parent's observations. It is not a diagnosis, a psychological assessment or an exam, and the recommendation comes from a model trained on a synthetic dataset built from our program criteria.",
  },
];

export default function Privacy() {
  useSeo("/privacy");
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Privacy and how we use your data</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">
        Short version: the assessment runs on your device. Data leaves it only when you choose to sign in or email a report.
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
        Questions or a deletion request? Contact the maintainer through the{" "}
        <a className="font-medium text-brand underline" href="https://github.com/Deviousdivya/Smart-roots/issues" rel="noopener">GitHub repository</a>.{" "}
        <Link className="font-medium text-brand underline" to="/assessment">Take the assessment</Link>
      </p>
    </div>
  );
}
