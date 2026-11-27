import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/programs", label: "Learner types" },
  { to: "/#how-it-works", label: "How it works" },
  { to: "/#faq", label: "FAQ" },
  { to: "/privacy", label: "Privacy" },
];

export default function Layout() {
  const { pathname, hash } = useLocation();
  const main = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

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

  const focusMode = pathname === "/assessment";

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:border-2 focus:border-edge focus:bg-sun focus:px-4 focus:py-2 focus:text-on-sun"
      >
        Skip to content
      </a>

      <header className="no-print sticky top-0 z-40 border-b-[2.5px] border-edge bg-paper">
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
                    className="rounded-full px-3.5 py-2 text-[0.95rem] font-bold text-muted transition-colors hover:bg-sun-soft hover:text-ink"
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link to="/assessment" className="btn btn-sun ml-3 !px-5 !py-2.5 !text-base">
                  Start for free ✨
                </Link>
              </nav>
              <button
                type="button"
                className="grid h-11 w-11 place-items-center rounded-full border-[2.5px] border-edge bg-surface md:hidden"
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          ) : (
            <Link to="/" className="rounded-full border-2 border-edge bg-surface px-4 py-1.5 text-sm font-bold hover:bg-sun-soft">
              Exit
            </Link>
          )}
        </div>

        {open && !focusMode && (
          <nav id="mobile-nav" aria-label="Mobile" className="container-page flex flex-col gap-1 border-t-2 border-line py-3 md:hidden">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className="rounded-2xl px-3 py-3 font-bold hover:bg-sun-soft">
                {item.label}
              </Link>
            ))}
            <Link to="/assessment" className="btn btn-sun mt-2">
              Start for free ✨
            </Link>
          </nav>
        )}
      </header>

      <main id="main" ref={main} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      {!focusMode && (
        <footer className="no-print border-t-[2.5px] border-edge bg-surface">
          <div className="container-page grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-3 max-w-sm leading-relaxed text-muted">
                Helping parents see what their child is naturally good at, in about a minute.
              </p>
            </div>
            <nav aria-label="Explore">
              <p className="font-display text-lg font-semibold">Explore</p>
              <ul className="mt-3 space-y-2 text-muted">
                <li><Link className="font-semibold hover:text-ink" to="/assessment">Free quiz</Link></li>
                <li><Link className="font-semibold hover:text-ink" to="/programs">Learner types</Link></li>
                <li><Link className="font-semibold hover:text-ink" to="/#faq">FAQ</Link></li>
              </ul>
            </nav>
            <nav aria-label="Trust">
              <p className="font-display text-lg font-semibold">Trust</p>
              <ul className="mt-3 space-y-2 text-muted">
                <li><Link className="font-semibold hover:text-ink" to="/privacy">Privacy and data use</Link></li>
                <li><a className="font-semibold hover:text-ink" href="https://github.com/Deviousdivya/Smart-roots" rel="noopener">Source code</a></li>
              </ul>
            </nav>
          </div>
          <div className="border-t-2 border-line">
            <p className="container-page py-4 text-sm leading-relaxed text-muted">
              Smartroots gives friendly guidance, not a diagnosis or an exam. It does not replace advice from your child's teachers.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
