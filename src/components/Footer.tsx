import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer bg-[var(--theme-footer-bg)] text-[var(--theme-footer-text)] mt-auto transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 space-y-4">
            <Link to="/" className="inline-block focus-visible:rounded-lg">
              <BrandLogo inverted />
            </Link>
            <p className="text-sm text-[var(--theme-footer-body)] leading-relaxed max-w-xs">
              Your skills have value. Share them, learn something new, and build lasting peer-to-peer learning connections.
            </p>
            <p className="text-xs text-[var(--theme-footer-muted)]">
              Demo environment: sample profiles and statistics are shown locally using browser storage.
            </p>
          </div>

          {/* Platform */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-[var(--theme-footer-body)]">
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  Explore Skills
                </Link>
              </li>
              <li>
                <Link to="/explore?tab=partners" className="hover:text-white transition-colors">
                  Find Partners
                </Link>
              </li>
              <li>
                <Link to="/offer-skill" className="hover:text-white transition-colors">
                  Offer a Skill
                </Link>
              </li>
              <li>
                <Link to="/practice-sessions" className="hover:text-white transition-colors">
                  Practice Sessions
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-[var(--theme-footer-body)]">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/about#mission" className="hover:text-white transition-colors">
                  Our Mission
                </Link>
              </li>
              <li>
                <Link to="/resources/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-white transition-colors">
                  Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Resources</h3>
            <ul className="space-y-2.5 text-sm text-[var(--theme-footer-body)]">
              <li>
                <Link to="/resources/help-center" className="hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/resources/faqs" className="hover:text-white transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/resources/guidelines" className="hover:text-white transition-colors">
                  Community Guidelines
                </Link>
              </li>
              <li>
                <Link to="/resources/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/resources/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Social</h3>
            <ul className="space-y-2.5 text-sm text-[var(--theme-footer-body)]">
              <li>
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Linkedin className="w-4 h-4" aria-hidden="true" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" aria-hidden="true" />
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--theme-footer-muted)]">
          <p>© 2026 SkillSwap. Built for learners, by learners.</p>
          <p>Peer-to-peer learning platform · Demo Edition</p>
        </div>
      </div>
    </footer>
  );
};
