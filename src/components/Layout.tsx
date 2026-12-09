import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/careers", label: "Careers" },
  { to: "/#how-it-works", label: "How it works" },
  { to: "/about", label: "About" },
  { to: "/#faq", label: "FAQ" },
  { to: "/privacy", label: "Privacy" },
];

export default function Layout() {
  const { pathname, hash } = useLocation();
  const main = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // On route change: close the menu, move focus to the page, and scroll to the right spot.
  useEffect(() => {
    setOpen(false);
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const focusMode = pathname === "/assessment";

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
      >
        Skip to content
      </a>

      <header
        className={`no-print sticky top-0 z-40 transition-all duration-300 ${scrolled || open ? "glass shadow-[var(--shadow-sm)]" : "border-b border-transparent"}`}
      >
        <div className="container-page flex h-[68px] items-center justify-between gap-4">
          <Link to="/" aria-label="Smartroots Discovery home">
            <Logo />
          </Link>

          {!focusMode ? (
            <>
              <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="rounded-full px-3.5 py-2 text-[0.95rem] font-medium text-muted transition-colors hover:bg-brand-soft hover:text-ink"
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link to="/assessment" className="btn btn-primary ml-3 !px-5 !py-2.5 !text-sm">
                  Start the quiz
                </Link>
              </nav>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface md:hidden"
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          ) : (
            <Link to="/" className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium hover:border-brand hover:text-brand">
              Exit
            </Link>
          )}
        </div>

        {open && !focusMode && (
          <nav id="mobile-nav" aria-label="Mobile" className="container-page flex flex-col gap-1 border-t border-line py-3 md:hidden">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className="rounded-xl px-3 py-3 font-medium hover:bg-brand-soft">
                {item.label}
              </Link>
            ))}
            <Link to="/assessment" className="btn btn-primary mt-2">
              Start the quiz
            </Link>
          </nav>
        )}
      </header>

      <main id="main" ref={main} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      {!focusMode && (
        <footer className="no-print border-t border-line bg-surface">
          <div className="container-page grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-muted">
                A free career quiz for students. See what you are naturally good at and where those strengths could lead.
              </p>
            </div>
            <nav aria-label="Explore">
              <p className="font-display text-sm font-bold uppercase tracking-wider text-muted">Explore</p>
              <ul className="mt-3 space-y-2">
                <li><Link className="font-medium hover:text-brand" to="/assessment">Free quiz</Link></li>
                <li><Link className="font-medium hover:text-brand" to="/careers">Career fields</Link></li>
                <li><Link className="font-medium hover:text-brand" to="/about">About</Link></li>
                <li><Link className="font-medium hover:text-brand" to="/#faq">FAQ</Link></li>
              </ul>
            </nav>
            <nav aria-label="Trust">
              <p className="font-display text-sm font-bold uppercase tracking-wider text-muted">Trust</p>
              <ul className="mt-3 space-y-2">
                <li><Link className="font-medium hover:text-brand" to="/privacy">Privacy and data use</Link></li>
                <li><a className="font-medium hover:text-brand" href="https://github.com/Deviousdivya/Smart-roots" rel="noopener">Source code</a></li>
              </ul>
            </nav>
          </div>
          <div className="border-t border-line">
            <p className="container-page py-4 text-sm leading-relaxed text-muted">
              Smartroots gives friendly guidance, not a test or a promise. It does not replace advice from your teachers, family or a career counsellor. Career data: O*NET (USDOL/ETA, CC BY 4.0).
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
