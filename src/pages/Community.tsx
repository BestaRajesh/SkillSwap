import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  COMMUNITY_IMAGE,
  COMMUNITY_STORIES,
  SAMPLE_TESTIMONIALS,
  STUDENT_PROFILES,
} from '../data/profiles';
import { SKILLS } from '../data/skills';
import { useApp } from '../context/AppContext';
import { rankSkillMatches } from '../utils/matching';
import { Avatar } from '../components/Avatar';
import { ProfileCard } from '../components/ProfileCard';
import { SkillCard } from '../components/SkillCard';

export const Community: React.FC = () => {
  const { user } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  const featuredLearners = useMemo(
    () => rankSkillMatches(user.canTeach, user.wantsToLearn, STUDENT_PROFILES).slice(0, 4),
    [user.canTeach, user.wantsToLearn]
  );

  const recentSkills = useMemo(
    () => [...SKILLS].sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()).slice(0, 4),
    []
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, { skills: number; mentors: number }> = {};
    for (const s of SKILLS) {
      if (!map[s.category]) map[s.category] = { skills: 0, mentors: 0 };
      map[s.category].skills += 1;
      map[s.category].mentors += s.mentorsCount;
    }
    return Object.entries(map);
  }, []);

  return (
    <div className="py-10 lg:py-14 space-y-16 lg:space-y-20">
      {/* Header & Editorial Photo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Community Showcase</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)] tracking-tight">
            Where curious students learn from one another
          </h1>
          <p className="text-sm sm:text-base text-[var(--theme-text-body)] mt-3 leading-relaxed">
            Explore sample learner profiles, recently added skill tracks, exchange stories, and student testimonials. All profiles and metrics below represent sample content.
          </p>
        </div>

        <div className="rounded-3xl overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] shadow-[var(--theme-shadow-lg)] aspect-[16/8]">
          {!imgFailed ? (
            <img
              src={COMMUNITY_IMAGE}
              alt="Students gathered around a bright studio table collaborating on wireframes and code"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[var(--theme-primary-soft)] to-[var(--theme-bg)] flex items-center justify-center">
              <p className="font-display font-bold text-[var(--theme-heading)]">SkillSwap Community Workshop</p>
            </div>
          )}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)] mb-6">
          Popular skill categories
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categoryCounts.map(([category, info]) => (
            <Link
              key={category}
              to="/explore"
              className="group bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] rounded-2xl p-6 transition-all"
            >
              <p className="font-display text-lg font-bold text-[var(--theme-heading)] group-hover:text-[var(--theme-primary)] transition-colors">
                {category}
              </p>
              <p className="text-xs text-[var(--theme-secondary)] mt-2 tabular-nums">
                {info.skills} skills · {info.mentors} mentors (demo)
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Learners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)]">Featured learners</h2>
            <p className="text-sm text-[var(--theme-secondary)] mt-1">Sample student profiles ready for skill exchange.</p>
          </div>
          <Link
            to="/explore?tab=partners"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)]"
          >
            Browse all partners
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredLearners.map((match) => (
            <ProfileCard key={match.partner.id} match={match} />
          ))}
        </div>
      </section>

      {/* Recently Added Skills */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)]">Recently added skills</h2>
            <p className="text-sm text-[var(--theme-secondary)] mt-1">Newest peer-led tracks across our catalog.</p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)]"
          >
            Explore catalog
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recentSkills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      </section>

      {/* Success Stories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold text-[var(--theme-success)] mb-1.5">Sample Exchange Stories</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--theme-heading)]">
            What consistent weekly swaps make possible
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {COMMUNITY_STORIES.map((story) => (
            <article
              key={story.id}
              className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-7 flex flex-col"
            >
              <p className="text-xs text-[var(--theme-secondary)] mb-2">
                {story.participants} · {story.duration}
              </p>
              <h3 className="font-display text-lg font-bold text-[var(--theme-heading)] mb-3 leading-snug">
                {story.title}
              </h3>
              <p className="text-sm text-[var(--theme-text-body)] leading-relaxed flex-1 mb-5">{story.summary}</p>
              <p className="text-xs font-semibold text-[var(--theme-success-ink)] pt-4 border-t border-[var(--theme-divider)]">
                Outcome: {story.outcome}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)] mb-6">
          Student testimonials (sample content)
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 flex flex-col justify-between"
            >
              <blockquote className="text-sm text-[var(--theme-text)] leading-relaxed mb-5">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-3 pt-4 border-t border-[var(--theme-divider)]">
                <Avatar
                  src={item.avatarUrl}
                  name={item.name}
                  initials={item.initials}
                  toneClass={item.avatarTone}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[var(--theme-heading)] truncate">{item.name}</p>
                  <p className="text-xs text-[var(--theme-secondary)] truncate">{item.exchange}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Community CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[var(--theme-cta-bg)] rounded-3xl px-6 py-12 sm:px-12 text-center text-[var(--theme-cta-text)] border border-[var(--theme-border)] space-y-5">
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
            Your next learning partner is just one connection away.
          </h2>
          <p className="text-sm sm:text-base text-[var(--theme-cta-body)] max-w-xl mx-auto">
            Share a skill you know today and discover peers who want to trade practice time with you.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/offer-skill"
              className="px-6 py-3 text-sm font-semibold text-[#17172E] bg-white hover:bg-white/90 rounded-xl transition-colors"
            >
              Offer a Skill
            </Link>
            <Link
              to="/explore?tab=matcher"
              className="px-6 py-3 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
            >
              Run Skill Matcher
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
