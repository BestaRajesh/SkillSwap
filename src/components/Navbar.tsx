import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logoutDemo } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleHowItWorksClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById('how-it-works');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate('/#how-it-works');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors relative py-1 ${
      isActive
        ? 'text-[var(--theme-primary)]'
        : 'text-[var(--theme-text-body)] hover:text-[var(--theme-heading)]'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[var(--theme-surface-elevated)] backdrop-blur-md border-b border-[var(--theme-border)]'
          : 'bg-[var(--theme-bg-translucent)] backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link to="/" className="focus-visible:rounded-lg shrink-0" aria-label="SkillSwap Home">
          <BrandLogo headerVariant />
        </Link>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden xl:flex items-center gap-5" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore Skills
          </NavLink>
          <a
            href="/#how-it-works"
            onClick={handleHowItWorksClick}
            className="text-sm font-medium text-[var(--theme-text-body)] hover:text-[var(--theme-heading)] whitespace-nowrap shrink-0 transition-colors py-1"
          >
            How It Works
          </a>
          <NavLink to="/community" className={navLinkClass}>
            Community
          </NavLink>
          <NavLink to="/practice-sessions" className={navLinkClass}>
            Practice Sessions
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
        </nav>

        {/* Zone 3: Theme Switcher + Right Actions */}
        <div className="hidden xl:flex items-center gap-2.5 shrink-0">
          <ThemeSwitcher variant="dropdown" />

          {user.isDemoAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm font-medium text-[var(--theme-text)] hover:text-[var(--theme-primary)] whitespace-nowrap shrink-0 px-2.5 py-2 transition-colors"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logoutDemo}
                className="text-sm font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] whitespace-nowrap shrink-0 px-2 py-2 transition-colors"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[var(--theme-text)] hover:text-[var(--theme-primary)] whitespace-nowrap shrink-0 px-2.5 py-2 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="text-sm font-medium text-[var(--theme-text)] hover:text-[var(--theme-heading)] hover:bg-[var(--theme-surface-muted)] whitespace-nowrap shrink-0 px-3.5 py-2 rounded-lg transition-colors"
              >
                Sign Up
              </Link>
            </>
          )}
          <Link
            to="/offer-skill"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg whitespace-nowrap shrink-0 transition-colors shadow-[var(--theme-shadow-sm)]"
          >
            Offer a Skill
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[var(--theme-heading)] hover:bg-[var(--theme-surface-muted)] transition-colors shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="xl:hidden overflow-hidden bg-[var(--theme-surface)] border-b border-[var(--theme-border)]"
          >
            <nav className="px-4 py-4 space-y-1" aria-label="Mobile navigation">
              <NavLink
                to="/"
                end
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                Home
              </NavLink>
              <NavLink
                to="/explore"
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                Explore Skills
              </NavLink>
              <a
                href="/#how-it-works"
                onClick={handleHowItWorksClick}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                How It Works
              </a>
              <NavLink
                to="/community"
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                Community
              </NavLink>
              <NavLink
                to="/practice-sessions"
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                Practice Sessions
              </NavLink>
              <NavLink
                to="/about"
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                About Us
              </NavLink>
              <NavLink
                to="/dashboard"
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]"
              >
                Dashboard
              </NavLink>

              <ThemeSwitcher variant="inline" />

              <div className="pt-3 mt-3 border-t border-[var(--theme-divider)] flex flex-col gap-2">
                {user.isDemoAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      logoutDemo();
                      setMobileOpen(false);
                    }}
                    className="w-full py-2.5 px-4 text-sm font-medium text-[var(--theme-text)] border border-[var(--theme-border)] rounded-lg hover:bg-[var(--theme-surface-subtle)] transition-colors"
                  >
                    Log Out ({user.fullName})
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      className="text-center py-2.5 px-4 text-sm font-medium text-[var(--theme-text)] border border-[var(--theme-border)] rounded-lg hover:bg-[var(--theme-surface-subtle)]"
                    >
                      Log In
                    </Link>
                    <Link
                      to="/signup"
                      className="text-center py-2.5 px-4 text-sm font-medium text-[var(--theme-text)] bg-[var(--theme-surface-muted)] rounded-lg hover:bg-[var(--theme-surface-hover)]"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
                <Link
                  to="/offer-skill"
                  className="text-center py-2.5 px-4 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg transition-colors"
                >
                  Offer a Skill
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
