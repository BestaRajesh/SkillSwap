import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const RESOURCE_CONTENT: Record<
  string,
  {
    title: string;
    subtitle: string;
    sections: { heading: string; body: string }[];
  }
> = {
  'help-center': {
    title: 'Help Center',
    subtitle: 'Practical guidance for setting up your first peer-to-peer skill exchange.',
    sections: [
      {
        heading: 'Getting started with your first swap',
        body: 'List at least one skill you feel comfortable teaching and one skill you want to learn in the Offer a Skill form or inside your Dashboard. The reciprocal matcher immediately surfaces peers whose goals overlap in both directions.',
      },
      {
        heading: 'How to structure a 60-minute session',
        body: 'Split your hour cleanly: spend the first 25 minutes learning your partner’s topic with concrete examples, take a brief check-in, then spend the next 25 minutes teaching your skill. Wrap up with one small practice goal before the next week.',
      },
      {
        heading: 'LocalStorage demo persistence',
        body: 'This build runs transparently in local Demo Mode. Saved skills, bookmarked profiles, submitted offers, and request statuses persist in your browser’s LocalStorage without connecting to an external database.',
      },
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Quick answers about SkillSwap exchanges, matching, and demo mode.',
    sections: [
      {
        heading: 'Do I have to pay money to learn a skill?',
        body: 'No. SkillSwap is built around trading time and knowledge. Students teach what they know and learn something new without tuition paywalls.',
      },
      {
        heading: 'How is the compatibility percentage calculated?',
        body: 'Compatibility scores are derived deterministically from real overlap between your profile’s teach/learn lists and a partner’s teach/learn lists—up to 45 points for each direction plus up to 10 points for shared study interests. No random numbers are used.',
      },
      {
        heading: 'Are the listed students real registered members?',
        body: 'No. Every profile, metric, and testimonial shown in this demo edition is clearly marked sample/fictional content provided to showcase the platform experience.',
      },
      {
        heading: 'Can I connect a real backend later?',
        body: 'Yes. The app includes a backend-ready API service layer (src/services/api.ts) that switches away from local Demo Mode when VITE_API_BASE_URL is configured.',
      },
    ],
  },
  guidelines: {
    title: 'Community Guidelines',
    subtitle: 'Shared expectations that keep every peer exchange respectful and productive.',
    sections: [
      {
        heading: 'Respect each other’s time',
        body: 'Arrive prepared with a clear question or agenda, and give advance notice whenever you need to reschedule a session.',
      },
      {
        heading: 'Give honest, constructive feedback',
        body: 'Critique the code, slide deck, or draft—never the person. Celebrate steady progress and explain why a suggested change helps.',
      },
      {
        heading: 'Keep exchanges safe and inclusive',
        body: 'Meet in public campus spaces or video rooms you feel comfortable in. Harassment, plagiarism, or unsolicited commercial pitching are not tolerated.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Transparent summary of how data is handled in this SkillSwap demo application.',
    sections: [
      {
        heading: 'Browser-local demo storage',
        body: 'In Demo Mode, all information you enter—including profile edits, saved skills, skill offers, and learning requests—is stored exclusively inside your browser’s LocalStorage on your device.',
      },
      {
        heading: 'No hidden tracking or remote uploads',
        body: 'This application does not sell personal data or transmit demo form submissions to a remote database when no backend API URL is configured.',
      },
      {
        heading: 'Clearing your data',
        body: 'You can reset all locally stored demo records at any time by clearing your browser’s site storage for this domain.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'General terms governing peer exchanges and demonstration usage.',
    sections: [
      {
        heading: 'Educational demonstration',
        body: 'This SkillSwap deployment is provided as a portfolio and assessment web application operating in transparent demo mode.',
      },
      {
        heading: 'Respectful conduct',
        body: 'Users agree to exchange knowledge honestly, honor intellectual property rights when sharing projects, and maintain courteous communication.',
      },
      {
        heading: 'No warranty on availability',
        body: 'Because data persists in browser LocalStorage in demo mode, clearing browser caches or switching devices will show default sample state.',
      },
    ],
  },
};

export const Resources: React.FC = () => {
  const { topic } = useParams<{ topic: string }>();
  const { pushToast } = useApp();

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  if (topic === 'contact') {
    const handleContactSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
        pushToast({
          type: 'error',
          title: 'Please complete all fields',
          message: 'Enter your name, a valid email, and a message of at least 10 characters.',
        });
        return;
      }
      setSent(true);
      pushToast({
        type: 'success',
        title: 'Message recorded (Demo Mode)',
        message: 'Thanks for reaching out! No external email was sent in demo mode.',
      });
    };

    return (
      <div className="py-10 lg:py-16 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div>
          <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Contact</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)]">
            Get in touch with SkillSwap
          </h1>
          <p className="text-sm text-[var(--theme-text-body)] mt-2">
            Have feedback on the platform or want to bring peer-to-peer skill swaps to your campus? Send a note below.
          </p>
        </div>

        <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-9">
          {sent ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--theme-icon-prof-bg)] text-[var(--theme-icon-prof-ink)] inline-flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">Message received (Demo)</h2>
              <p className="text-sm text-[var(--theme-text-body)] max-w-md mx-auto">
                Thank you, {name}. Because this app runs in local Demo Mode, your note was confirmed locally and not sent to an external mail server.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-text)] bg-[var(--theme-surface-subtle)] rounded-xl"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm outline-none focus:border-[var(--theme-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm outline-none focus:border-[var(--theme-primary)]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-msg" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full p-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm outline-none focus:border-[var(--theme-primary)] resize-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const content = (topic && RESOURCE_CONTENT[topic]) || RESOURCE_CONTENT['help-center'];

  return (
    <div className="py-10 lg:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-[var(--theme-primary)]">Resources</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)]">
          {content.title}
        </h1>
        <p className="text-base text-[var(--theme-text-body)]">{content.subtitle}</p>
      </div>

      <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-10 space-y-8">
        {content.sections.map((section) => (
          <section key={section.heading} className="space-y-2 pb-6 border-b border-[var(--theme-divider)] last:border-b-0 last:pb-0">
            <h2 className="font-display text-lg font-bold text-[var(--theme-heading)]">{section.heading}</h2>
            <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 text-xs font-medium text-[var(--theme-secondary)]">
        <Link to="/resources/help-center" className="hover:text-[var(--theme-primary)]">Help Center</Link>
        <span aria-hidden="true">·</span>
        <Link to="/resources/faqs" className="hover:text-[var(--theme-primary)]">FAQs</Link>
        <span aria-hidden="true">·</span>
        <Link to="/resources/guidelines" className="hover:text-[var(--theme-primary)]">Community Guidelines</Link>
        <span aria-hidden="true">·</span>
        <Link to="/resources/privacy" className="hover:text-[var(--theme-primary)]">Privacy Policy</Link>
        <span aria-hidden="true">·</span>
        <Link to="/resources/terms" className="hover:text-[var(--theme-primary)]">Terms of Service</Link>
        <span aria-hidden="true">·</span>
        <Link to="/resources/contact" className="hover:text-[var(--theme-primary)]">Contact</Link>
      </div>
    </div>
  );
};
