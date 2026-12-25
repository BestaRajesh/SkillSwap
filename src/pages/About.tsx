import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, HeartHandshake, Sparkles, Users } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="py-10 lg:py-16 space-y-16">
      {/* Intro */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-5">
          <p className="text-xs font-semibold text-[var(--theme-primary)]">About SkillSwap</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[var(--theme-heading)] tracking-tight leading-[1.1]">
            Making practical learning accessible through student-to-student exchange
          </h1>
          <p className="text-base sm:text-lg text-[var(--theme-text-body)] leading-relaxed">
            SkillSwap is a peer-to-peer learning platform designed around a simple truth: every student already knows something valuable that another student is eager to learn.
          </p>
        </div>
      </section>

      {/* Mission Banner */}
      <section id="mission" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Our Mission</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--theme-heading)]">
              Knowledge grows when it moves both ways
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="font-display text-xl sm:text-2xl font-semibold text-[var(--theme-heading)] leading-relaxed">
              &ldquo;To make learning accessible by helping students exchange knowledge, discover opportunities, and grow together.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Problem vs Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-7 sm:p-8 space-y-3">
            <p className="text-xs font-semibold text-[var(--theme-secondary)]">The Problem We Solve</p>
            <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)]">
              Quality mentorship shouldn&apos;t require steep paywalls
            </h2>
            <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">
              Students regularly hit a wall with passive video courses: no feedback on code, no practice partner for interviews, and expensive private tutoring. Meanwhile, classmates sitting down the hall already have those exact strengths.
            </p>
          </div>
          <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-7 sm:p-8 space-y-3">
            <p className="text-xs font-semibold text-[var(--theme-success)]">Our Vision</p>
            <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)]">
              A campus-agnostic culture of reciprocal learning
            </h2>
            <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">
              We envision a global peer network where sharing an hour of React help, essay feedback, or mock interview coaching earns direct mentorship in the next skill you want to build—without financial barriers.
            </p>
          </div>
        </div>
      </section>

      {/* Why Peer-to-Peer Matters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--theme-heading)]">
            Why peer-to-peer learning works
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: BookOpen,
              title: 'Teaching deepens mastery',
              body: 'Explaining concepts clearly to a peer reveals blind spots faster than re-reading notes alone.',
            },
            {
              icon: HeartHandshake,
              title: 'Mutual accountability',
              body: 'When both students rely on each other each week, consistency replaces procrastination.',
            },
            {
              icon: Users,
              title: 'Real student network',
              body: 'Build relationships with builders, designers, and speakers across disciplines and cities.',
            },
            {
              icon: Sparkles,
              title: 'Zero tuition barrier',
              body: 'Trade practical time and strengths so every learner can participate regardless of budget.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 space-y-3"
              >
                <span className="w-10 h-10 rounded-xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] inline-flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-base font-bold text-[var(--theme-heading)]">{item.title}</h3>
                <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[var(--theme-cta-bg)] border border-[var(--theme-border)] rounded-3xl px-6 py-12 sm:px-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to exchange your first skill?
            </h2>
            <p className="text-sm text-[var(--theme-cta-body)] mt-2">
              Browse 18 tracks or post what you can teach in under two minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/offer-skill"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#17172E] bg-white hover:bg-white/90 rounded-xl transition-colors"
            >
              Offer a Skill
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/explore"
              className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
            >
              Explore Skills
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
