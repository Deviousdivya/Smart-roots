import { Link } from "react-router-dom";
import { useSeo } from "../seo/useSeo";

export default function NotFound() {
  useSeo("/", { noindex: true, title: "Page not found | Smartroots Discovery" });
  return (
    <div className="container-page max-w-xl py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-4xl font-semibold">We could not find that page</h1>
      <p className="mt-3 text-muted">The link may be old or mistyped.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary">Go home</Link>
        <Link to="/assessment" className="btn btn-ghost">Start the assessment</Link>
      </div>
    </div>
  );
}
