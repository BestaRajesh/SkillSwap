import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight, Compass, Users, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { SKILLS } from '../data/skills';
import { DEMO_METRICS, HERO_IMAGE, SAMPLE_TESTIMONIALS, STUDENT_PROFILES } from '../data/profiles';
import { useApp } from '../context/AppContext';
import { rankSkillMatches } from '../utils/matching';
import { SkillCard } from '../components/SkillCard';
import { ProfileCard } from '../components/ProfileCard';
import { Avatar } from '../components/Avatar';
import { AnimatedCounter } from '../components/AnimatedCounter';

export const Home: React.FC = () => {
  const { user, openRequestModal } = useApp();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Showcase 8 top skills spanning all four categories
  const featuredSkills = useMemo(() => {
    const slugs = [
      'web-development',
      'python-programming',
      'ui-ux-design',
      'data-analytics',
      'graphic-design',
      'video-editing',
      'public-speaking',
      'interview-preparation',
    ];
    return slugs
      .map((slug) => SKILLS.find((s) => s.slug === slug))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, []);

  const topMatches = useMemo(
    () => rankSkillMatches(user.canTeach, user.wantsToLearn, STUDENT_PROFILES),
    [user.canTeach, user.wantsToLearn]
  );

  // Interactive reciprocal example spotlight pair
  const alex = STUDENT_PROFILES.find((p) => p.id === 'p-alex')!;
  const priya = STUDENT_PROFILES.find((p) => p.id === 'p-priya')!;
  const reciprocalSpot = useMemo(
    () => rankSkillMatches(alex.canTeach, alex.wantsToLearn, [priya])[0],
    [alex, priya]
  );

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[var(--theme-bg)] pt-12 pb-16 lg:pt-16 lg:pb-24">
        {/* Subtle atmospheric radial tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-10%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,var(--theme-hero-glow)_0%,var(--theme-hero-glow-2)_45%,transparent_72%)]"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-sm font-semibold text-[var(--theme-primary)] tracking-tight">
                Your Skills Have Value. Share Them. Learn Something New.
              </p>

              <h1 className="font-display text-[clamp(2.35rem,4.4vw,3.65rem)] font-extrabold text-[var(--theme-heading)] leading-[1.08] tracking-[-0.03em]">
                Learn a Skill. Share Your Talent. Grow Together.
              </h1>

              <p className="text-base sm:text-lg text-[var(--theme-text-body)] leading-relaxed max-w-xl">
                Discover talented students, exchange knowledge, and build meaningful learning connections. Teach what you know and learn what you&apos;ve always wanted.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors shadow-[var(--theme-primary-shadow)] whitespace-nowrap"
                >
                  Explore Skills
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/offer-skill"
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[var(--theme-heading)] bg-[var(--theme-surface)] border border-[var(--theme-border-input)] hover:border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-muted)] rounded-xl transition-colors whitespace-nowrap"
                >
                  Start Sharing
                </Link>
              </div>

              {/* Trust & Overlapping Avatars */}
              <div className="pt-4 flex items-center gap-4 border-t border-[var(--theme-border)] max-w-lg">
                <div className="flex -space-x-2.5 shrink-0">
                  {STUDENT_PROFILES.slice(0, 4).map((member) => (
                    <Avatar
                      key={member.id}
                      src={member.avatarUrl}
                      name={member.name}
                      initials={member.initials}
                      toneClass={member.avatarTone}
                      size="sm"
                      className="ring-2 ring-[var(--theme-bg)]"
                    />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[var(--theme-secondary)] leading-snug">
                  No tuition required—students trade verified practice time, code reviews, and mentorship peer to peer.
                </p>
              </div>
            </motion.div>

            {/* Right Visual Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-2xl overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] shadow-[var(--theme-shadow-lg)] aspect-[4/3]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="University students collaborating over laptops and design wireframes in a sunlit studio"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[var(--theme-primary-soft)] via-[var(--theme-bg)] to-[var(--theme-surface-muted)] flex items-center justify-center p-8 text-center">
                    <div>
                      <ArrowLeftRight className="w-10 h-10 text-[var(--theme-primary)] mx-auto mb-3" />
                      <p className="font-display font-bold text-[var(--theme-heading)]">Peer-to-Peer Learning Studio</p>
                    </div>
                  </div>
                )}

                {/* Subtle bottom scrim with clean exchange caption */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#17172E]/80 via-[#17172E]/35 to-transparent p-5 sm:p-6">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="text-white">
                      <p className="text-xs text-white/80 mb-0.5">Active exchange example (demo)</p>
                      <p className="font-display text-sm sm:text-base font-bold">
                        React &amp; UI/UX swapped for Python &amp; ML
                      </p>
                    </div>
                    <span className="text-xs font-medium text-white/95 bg-[var(--theme-surface)]/15 backdrop-blur-md px-3 py-1.5 rounded-lg whitespace-nowrap">
                      Web Dev · Python · Design
                    </span>
                  </div>
                </div>
              </div>

              {/* Subtle floating cards on wide screens */}
              <div className="hidden sm:flex items-center gap-3 absolute -top-4 -left-4 bg-[var(--theme-surface-elevated)] backdrop-blur-md border border-[var(--theme-border)] rounded-xl px-4 py-2.5 shadow-[var(--theme-shadow-md)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--theme-success)] shrink-0" aria-hidden="true" />
                <div className="text-xs leading-tight">
                  <p className="font-semibold text-[var(--theme-heading)]">Perfect Skill Match</p>
                  <p className="text-[var(--theme-secondary)]">Reciprocal pair ready</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Full-Width Statistics Strip */}
          <div className="mt-16 lg:mt-20 pt-10 border-t border-[var(--theme-border)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <p className="text-xs font-medium text-[var(--theme-secondary)]">
                Illustrative platform metrics (demo data)
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {DEMO_METRICS.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)] tracking-tight tabular-nums">
                    <AnimatedCounter value={metric.value} suffix={metric.suffix} />
                  </p>
                  <p className="text-sm text-[var(--theme-text-body)] mt-1">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SKILLS SECTION */}
      <section className="py-16 lg:py-24 bg-[var(--theme-surface)] border-t border-[var(--theme-divider)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Featured Skills</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--theme-heading)] tracking-tight">
                Explore skills students are sharing today
              </h2>
              <p className="text-sm sm:text-base text-[var(--theme-text-body)] mt-3 leading-relaxed">
                From full-stack engineering and data analytics to visual design and interview preparation—browse 18 curated tracks across four categories.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] hover:text-[var(--theme-primary-hover)] whitespace-nowrap shrink-0"
            >
              Browse all 18 skills
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredSkills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW SKILLSWAP WORKS */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-[var(--theme-bg)] border-t border-[var(--theme-divider)] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">How It Works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--theme-heading)] tracking-tight">
              Three calm steps from curiosity to real progress
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
            {[
              {
                num: '01',
                title: 'Discover',
                description:
                  'Explore skills and find people who can teach what you want to learn, filtered by category, experience level, and availability.',
                icon: Compass,
              },
              {
                num: '02',
                title: 'Connect',
                description:
                  'Find someone with complementary skills—where your strengths match their goals—and send a personalized learning request.',
                icon: Users,
              },
              {
                num: '03',
                title: 'Exchange',
                description:
                  'Schedule a learning session online or in person, share knowledge equally, track milestones, and grow together.',
                icon: CalendarCheck,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-7 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="w-11 h-11 rounded-xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] inline-flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-medium text-[var(--theme-secondary-muted)] tabular-nums">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RECIPROCAL MATCHING SPOTLIGHT */}
      <section className="py-16 lg:py-24 bg-[var(--theme-surface)] border-t border-[var(--theme-divider)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold text-[var(--theme-success)]">Skill Exchange Matching</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--theme-heading)] tracking-tight">
                Complementary matching built on real skill overlap
              </h2>
              <p className="text-sm sm:text-base text-[var(--theme-text-body)] leading-relaxed">
                Instead of random scores, SkillSwap compares exactly what you can teach against what another student wants to learn—highlighting true two-way swaps first.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/explore?tab=matcher"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
                >
                  Try the Skill Matcher
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--theme-border)]">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--theme-success-ink)]">
                    <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                    Perfect Skill Match!
                  </span>
                  <span className="font-mono text-xs font-medium text-[var(--theme-text-body)] tabular-nums">
                    {reciprocalSpot.compatibilityScore}% derived overlap · Sample pair
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-6 items-start">
                  {/* Student A */}
                  <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar
                        src={alex.avatarUrl}
                        name={alex.name}
                        initials={alex.initials}
                        toneClass={alex.avatarTone}
                        size="md"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-[var(--theme-heading)]">{alex.name}</p>
                        <p className="text-xs text-[var(--theme-secondary)]">Student A · Sample</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <p className="text-[var(--theme-text-body)]">
                        <strong className="text-[var(--theme-heading)]">Teaches:</strong>{' '}
                        {reciprocalSpot.userTeachesPartner.join(', ')}
                      </p>
                      <p className="text-[var(--theme-text-body)]">
                        <strong className="text-[var(--theme-heading)]">Wants:</strong>{' '}
                        {reciprocalSpot.partnerTeachesUser.join(', ')}
                      </p>
                    </div>
                  </div>

                  {/* Student B */}
                  <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar
                        src={priya.avatarUrl}
                        name={priya.name}
                        initials={priya.initials}
                        toneClass={priya.avatarTone}
                        size="md"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-[var(--theme-heading)]">{priya.name}</p>
                        <p className="text-xs text-[var(--theme-secondary)]">Student B · Sample</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <p className="text-[var(--theme-text-body)]">
                        <strong className="text-[var(--theme-heading)]">Teaches:</strong>{' '}
                        {reciprocalSpot.partnerTeachesUser.join(', ')}
                      </p>
                      <p className="text-[var(--theme-text-body)]">
                        <strong className="text-[var(--theme-heading)]">Wants:</strong>{' '}
                        {reciprocalSpot.userTeachesPartner.join(', ')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-[var(--theme-border)]">
                  <p className="text-xs text-[var(--theme-secondary)]">
                    Matched skills: {reciprocalSpot.userTeachesPartner.join(', ')} ↔{' '}
                    {reciprocalSpot.partnerTeachesUser.join(', ')}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      openRequestModal(
                        priya,
                        reciprocalSpot.partnerTeachesUser[0],
                        reciprocalSpot.userTeachesPartner[0]
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg whitespace-nowrap transition-colors"
                  >
                    Request Exchange with Priya
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FIND YOUR LEARNING PARTNER PREVIEW */}
      <section className="py-16 lg:py-24 bg-[var(--theme-bg)] border-t border-[var(--theme-divider)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Find Your Learning Partner</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--theme-heading)] tracking-tight">
                Meet peers ready to trade skills
              </h2>
              <p className="text-sm sm:text-base text-[var(--theme-text-body)] mt-2">
                Realistic fictional profiles shown for demonstration. Ranked against your active demo profile.
              </p>
            </div>
            <Link
              to="/explore?tab=partners"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] hover:text-[var(--theme-primary-hover)] whitespace-nowrap shrink-0"
            >
              View all partners
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {topMatches.slice(0, 4).map((match) => (
              <ProfileCard key={match.partner.id} match={match} />
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 lg:py-24 bg-[var(--theme-surface)] border-t border-[var(--theme-divider)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Community Voices · Sample Content</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--theme-heading)] tracking-tight">
              Built around mutual accountability
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <blockquote className="text-sm sm:text-[15px] text-[var(--theme-text)] leading-relaxed mb-6">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3.5 pt-4 border-t border-[var(--theme-border)]">
                  <Avatar
                    src={item.avatarUrl}
                    name={item.name}
                    initials={item.initials}
                    toneClass={item.avatarTone}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[var(--theme-heading)] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[var(--theme-secondary)] truncate">{item.exchange}</p>
                    <p className="text-[11px] text-[var(--theme-secondary-muted)] truncate">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16 lg:py-20 bg-[var(--theme-bg)] border-t border-[var(--theme-divider)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[var(--theme-cta-bg)] border border-[var(--theme-border)] rounded-3xl px-6 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                Your next learning partner is just one connection away.
              </h2>
              <p className="text-sm sm:text-base text-[var(--theme-cta-body)] leading-relaxed">
                Share one skill you feel comfortable teaching, pick one you want to practice next, and start matching instantly in demo mode.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/offer-skill"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#17172E] bg-white hover:bg-white/90 rounded-xl transition-colors whitespace-nowrap"
              >
                Offer a Skill
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors whitespace-nowrap"
              >
                Explore Skills
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
