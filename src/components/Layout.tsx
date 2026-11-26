import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/programs", label: "Programs" },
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
      >
        Skip to content
      </a>

      <header className="no-print sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur" style={{ backgroundColor: "color-mix(in srgb, var(--paper) 90%, transparent)" }}>
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link to="/" aria-label="Smartroots Discovery home">
            <Logo />
          </Link>

          {!focusMode && (
            <>
              <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="rounded-full px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link to="/assessment" className="btn btn-primary ml-2 !py-2.5 !text-sm">
                  Start free assessment
                </Link>
              </nav>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full border border-line md:hidden"
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          )}
          {focusMode && (
            <Link to="/" className="text-sm font-medium text-muted hover:text-ink">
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
              Start free assessment
            </Link>
          </nav>
        )}
      </header>

      <main id="main" ref={main} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      {!focusMode && (
      <footer className="no-print border-t border-line bg-surface">
        <div className="container-page grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Helping parents see what their child is naturally good at, and find a learning path that fits.
            </p>
          </div>
          <nav aria-label="Explore">
            <p className="text-sm font-semibold">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link className="hover:text-ink" to="/assessment">Free assessment</Link></li>
              <li><Link className="hover:text-ink" to="/programs">Programs</Link></li>
              <li><Link className="hover:text-ink" to="/#faq">FAQ</Link></li>
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="text-sm font-semibold">Trust</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link className="hover:text-ink" to="/privacy">Privacy and data use</Link></li>
              <li><a className="hover:text-ink" href="https://github.com/Deviousdivya/Smart-roots" rel="noopener">Source code</a></li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-line">
          <p className="container-page py-4 text-xs leading-relaxed text-muted">
            Smartroots Discovery gives guidance, not a diagnosis or an exam. It does not replace advice from your child's teachers.
          </p>
        </div>
      </footer>
      )}
    </div>
  );
}
