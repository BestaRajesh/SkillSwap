import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2, Clock, Users } from 'lucide-react';
import { getSkillBySlug, SKILLS } from '../data/skills';
import { STUDENT_PROFILES } from '../data/profiles';
import { useApp } from '../context/AppContext';
import { computeSkillMatch } from '../utils/matching';
import { SkillIcon } from '../components/SkillIcon';
import { SkillCard } from '../components/SkillCard';
import { ProfileCard } from '../components/ProfileCard';

export const SkillDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const skill = slug ? getSkillBySlug(slug) : undefined;
  const { isSkillSaved, toggleSaveSkill, user, openRequestModal } = useApp();

  const mentors = useMemo(() => {
    if (!skill) return [];
    const direct = STUDENT_PROFILES.filter((p) =>
      p.canTeach.some((s) => s.toLowerCase() === skill.name.toLowerCase())
    );
    const pool = direct.length > 0 ? direct : STUDENT_PROFILES.slice(0, 2);
    return pool.map((partner) => computeSkillMatch(user.canTeach, user.wantsToLearn, partner));
  }, [skill, user.canTeach, user.wantsToLearn]);

  const relatedSkills = useMemo(() => {
    if (!skill) return [];
    return skill.relatedSlugs
      .map((s) => SKILLS.find((item) => item.slug === s))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [skill]);

  if (!skill) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-[var(--theme-heading)] mb-3">Skill not found</h1>
        <p className="text-sm text-[var(--theme-secondary)] mb-6">
          The skill you are looking for may have moved or does not exist in our demo catalog.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore Skills
        </Link>
      </div>
    );
  }

  const saved = isSkillSaved(skill.id);
  const topMentor = mentors[0]?.partner;

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Back Breadcrumb */}
        <div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Explore Skills
          </Link>
        </div>

        {/* Hero Header */}
        <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-10">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] inline-flex items-center justify-center shrink-0">
                  <SkillIcon name={skill.iconName} className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--theme-secondary)]">
                  <span>{skill.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{skill.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{skill.mentorsCount} mentors (demo)</span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)] tracking-tight">
                {skill.name}
              </h1>

              <p className="text-base text-[var(--theme-text-body)] leading-relaxed max-w-2xl">
                {skill.fullDescription}
              </p>

              <p className="text-xs text-[var(--theme-secondary)]">
                Keywords: {skill.keywords.join(' · ')}
              </p>
            </div>

            <div className="lg:col-span-4 bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--theme-secondary)] pb-3 border-b border-[var(--theme-border)]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[var(--theme-primary)]" aria-hidden="true" />
                  Available Mentors
                </span>
                <span className="font-mono font-semibold text-[var(--theme-heading)] tabular-nums">
                  {skill.mentorsCount} (demo)
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (topMentor) {
                    openRequestModal(topMentor, skill.name, user.canTeach[0]);
                  }
                }}
                className="w-full py-3 px-4 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
              >
                Request a Learning Partner
              </button>

              <button
                type="button"
                onClick={() => toggleSaveSkill(skill.id, skill.name)}
                className={`w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold rounded-xl border transition-colors ${
                  saved
                    ? 'border-[var(--theme-primary)]/40 bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]'
                    : 'border-[var(--theme-border-input)] bg-[var(--theme-surface)] text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved to Library' : 'Save Skill'}
              </button>

              <Link
                to={`/offer-skill?teach=${encodeURIComponent(skill.name)}&category=${encodeURIComponent(skill.category)}`}
                className="block w-full text-center py-2 text-xs font-semibold text-[var(--theme-secondary)] hover:text-[var(--theme-primary)] transition-colors"
              >
                Already know {skill.name}? Offer to teach it
              </Link>
            </div>
          </div>
        </div>

        {/* Details Grid: Outcomes + Prerequisites + Roadmap */}
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-4">
                What you will learn
              </h2>
              <ul className="space-y-3">
                {skill.whatYouWillLearn.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[var(--theme-text)] leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[var(--theme-success)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-5">
                Suggested learning roadmap
              </h2>
              <div className="space-y-5">
                {skill.roadmap.map((step) => (
                  <div
                    key={step.step}
                    className="flex items-start gap-4 pb-5 border-b border-[var(--theme-divider)] last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-xs font-semibold text-[var(--theme-primary)] bg-[var(--theme-primary-soft)] w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 tabular-nums">
                      0{step.step}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <h3 className="font-display text-base font-bold text-[var(--theme-heading)]">
                          {step.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--theme-secondary)]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {step.duration}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">{step.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-lg font-bold text-[var(--theme-heading)] mb-3">
                Before you start
              </h2>
              <ul className="space-y-2.5 text-sm text-[var(--theme-text-body)]">
                {skill.prerequisites.map((pre) => (
                  <li key={pre} className="leading-relaxed">
                    · {pre}
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-[var(--theme-heading)] mb-2">
                How exchanges work for {skill.name}
              </h2>
              <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">
                Most pairs meet once a week for 60 minutes—30 minutes practicing {skill.name} and 30 minutes teaching a skill you already know.
              </p>
            </section>
          </aside>
        </div>

        {/* Available Student Mentors */}
        <section>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)]">
              Available student mentors (sample)
            </h2>
            <p className="text-sm text-[var(--theme-secondary)] mt-1">
              Fictional student profiles matched against your active skills.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mentors.map((match) => (
              <ProfileCard key={match.partner.id} match={match} />
            ))}
          </div>
        </section>

        {/* Related Skills */}
        {relatedSkills.length > 0 && (
          <section className="pt-4 border-t border-[var(--theme-border)]">
            <h2 className="font-display text-2xl font-bold text-[var(--theme-heading)] mb-6">
              Related skills
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedSkills.map((rel) => (
                <SkillCard key={rel.id} skill={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
