import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Info, Loader2 } from 'lucide-react';
import { SkillCategory, DifficultyLevel, LearningMode } from '../types';
import { useApp } from '../context/AppContext';
import { API_CONFIG, submitSkillOffer } from '../services/api';
import { SKILLS } from '../data/skills';

const offerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).'),
  email: z.string().trim().email('Please enter a valid email address.'),
  skillToTeach: z.string().trim().min(2, 'Please specify a skill you can teach.'),
  skillToLearn: z.string().trim().min(2, 'Please specify a skill you want to learn.'),
  category: z.enum(['Technology', 'Creative', 'Professional', 'Academic']),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  learningMode: z.enum(['Online', 'In Person', 'Both']),
  availability: z.enum(['Weekdays', 'Weekends', 'Flexible']),
  introduction: z
    .string()
    .trim()
    .min(20, 'Please share a short introduction (at least 20 characters).')
    .max(500, 'Keep your introduction under 500 characters.'),
});

type OfferFormValues = z.infer<typeof offerSchema>;

export const OfferSkill: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { addSkillOffer, offers, pushToast, user } = useApp();
  const [submittedRecord, setSubmittedRecord] = useState<OfferFormValues | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState('');

  const defaultTeach = searchParams.get('teach') || '';
  const defaultCategoryParam = searchParams.get('category') as SkillCategory | null;
  const validCategories: SkillCategory[] = ['Technology', 'Creative', 'Professional', 'Academic'];
  const defaultCategory: SkillCategory =
    defaultCategoryParam && validCategories.includes(defaultCategoryParam)
      ? defaultCategoryParam
      : 'Technology';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      fullName: user.isDemoAuthenticated ? user.fullName : '',
      email: user.isDemoAuthenticated ? user.email : '',
      skillToTeach: defaultTeach,
      skillToLearn: '',
      category: defaultCategory,
      experienceLevel: 'Intermediate',
      learningMode: 'Online',
      availability: 'Weekends',
      introduction: '',
    },
  });

  const onSubmit = async (values: OfferFormValues) => {
    setDuplicateWarning('');
    const payload = {
      id: `offer-${Date.now()}`,
      ...values,
      submittedAt: new Date().toISOString(),
    };

    try {
      await submitSkillOffer(payload);
      const { duplicate } = addSkillOffer(payload);
      if (duplicate) {
        setDuplicateWarning(
          'You already submitted this skill offer with the same email address in this browser.'
        );
        pushToast({
          type: 'warning',
          title: 'Duplicate submission prevented',
          message: 'Try offering a different skill or view your existing offers below.',
        });
        return;
      }

      setSubmittedRecord(values);
      pushToast({
        type: 'success',
        title: 'Skill offer saved locally',
        message: 'Welcome to SkillSwap! Your profile is updated in Demo Mode.',
      });
    } catch {
      pushToast({
        type: 'error',
        title: 'Submission failed',
        message: 'Please try again in a moment.',
      });
    }
  };

  const skillSuggestions = SKILLS.map((s) => s.name);

  if (submittedRecord) {
    return (
      <div className="py-16 lg:py-24 px-4">
        <div className="max-w-2xl mx-auto bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-8 sm:p-12 text-center shadow-[var(--theme-shadow-md)]">
          <div className="w-14 h-14 rounded-2xl bg-[var(--theme-icon-prof-bg)] text-[var(--theme-icon-prof-ink)] inline-flex items-center justify-center mb-6">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--theme-heading)] mb-4">
            Submission Confirmed
          </h1>
          <p className="text-base text-[var(--theme-text)] leading-relaxed max-w-lg mx-auto mb-6">
            You&apos;re officially part of SkillSwap! Your skills can help someone grow, and your learning journey starts here.
          </p>

          <div className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-2xl p-5 text-left text-sm space-y-2 mb-8">
            <p className="text-[var(--theme-text-body)]">
              <strong className="text-[var(--theme-heading)]">Offering:</strong> {submittedRecord.skillToTeach} ({submittedRecord.category} · {submittedRecord.experienceLevel})
            </p>
            <p className="text-[var(--theme-text-body)]">
              <strong className="text-[var(--theme-heading)]">Wanting to learn:</strong> {submittedRecord.skillToLearn}
            </p>
            <p className="text-[var(--theme-text-body)]">
              <strong className="text-[var(--theme-heading)]">Format:</strong> {submittedRecord.learningMode} · {submittedRecord.availability}
            </p>
            <p className="text-xs text-[var(--theme-secondary)] pt-2 border-t border-[var(--theme-border)]">
              Saved locally in browser LocalStorage (Demo Mode). No remote database write occurred.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explore?tab=matcher"
              className="px-6 py-3 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
            >
              Find Matching Partners
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                reset();
              }}
              className="px-6 py-3 text-sm font-semibold text-[var(--theme-text)] bg-[var(--theme-surface-subtle)] hover:bg-[var(--theme-surface-hover)] rounded-xl transition-colors"
            >
              Offer Another Skill
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Intro Column */}
          <div className="lg:col-span-4 space-y-5">
            <p className="text-xs font-semibold text-[var(--theme-primary)]">Offer a Skill</p>
            <h1 className="font-display text-3xl font-extrabold text-[var(--theme-heading)] tracking-tight leading-tight">
              Share Your Knowledge With the Community
            </h1>
            <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">
              List one skill you feel confident guiding peers through and tell us what you hope to learn next. We&apos;ll immediately update your demo profile so reciprocal matches appear across the app.
            </p>

            <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5 flex items-start gap-3">
              <Info className="w-4 h-4 text-[var(--theme-primary)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-[var(--theme-text-body)] leading-relaxed">
                <p className="font-semibold text-[var(--theme-heading)] mb-1">
                  {API_CONFIG.isDemoMode ? 'Local Demo Mode active' : 'Connected to REST API'}
                </p>
                <p>
                  Submissions are saved in your browser&apos;s LocalStorage—never sent to a remote server without a configured backend URL.
                </p>
              </div>
            </div>

            {offers.length > 0 && (
              <div className="pt-2">
                <h2 className="font-display text-xs font-semibold text-[var(--theme-secondary)] mb-2.5">
                  Your saved offers ({offers.length})
                </h2>
                <ul className="space-y-2">
                  {offers.slice(0, 4).map((item) => (
                    <li
                      key={item.id}
                      className="text-xs bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl px-3.5 py-2.5"
                    >
                      <p className="font-semibold text-[var(--theme-heading)]">{item.skillToTeach}</p>
                      <p className="text-[var(--theme-secondary)] mt-0.5">
                        Seeking {item.skillToLearn} · {item.availability}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Form Column */}
          <div className="lg:col-span-8 bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-9 shadow-[var(--theme-shadow-md)]">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <datalist id="skillswap-suggestions">
                {skillSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="offer-name" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="offer-name"
                    type="text"
                    {...register('fullName')}
                    placeholder="e.g. Jordan Taylor"
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1" role="alert">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="offer-email" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="offer-email"
                    type="email"
                    {...register('email')}
                    placeholder="you@university.edu"
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 mt-1" role="alert">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="offer-teach" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Skill You Can Teach <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="offer-teach"
                    type="text"
                    list="skillswap-suggestions"
                    {...register('skillToTeach')}
                    placeholder="e.g. Web Development"
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  />
                  {errors.skillToTeach && (
                    <p className="text-xs text-red-600 mt-1" role="alert">
                      {errors.skillToTeach.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="offer-learn" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Skill You Want to Learn <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="offer-learn"
                    type="text"
                    list="skillswap-suggestions"
                    {...register('skillToLearn')}
                    placeholder="e.g. Python Programming"
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  />
                  {errors.skillToLearn && (
                    <p className="text-xs text-red-600 mt-1" role="alert">
                      {errors.skillToLearn.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="offer-category" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Skill Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="offer-category"
                    {...register('category')}
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    {(['Technology', 'Creative', 'Professional', 'Academic'] as SkillCategory[]).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="offer-level" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Experience Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="offer-level"
                    {...register('experienceLevel')}
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    {(['Beginner', 'Intermediate', 'Advanced'] as DifficultyLevel[]).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="offer-mode" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Preferred Learning Mode <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="offer-mode"
                    {...register('learningMode')}
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    {(['Online', 'In Person', 'Both'] as LearningMode[]).map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="offer-availability" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    Availability <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="offer-availability"
                    {...register('availability')}
                    className="w-full h-11 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="offer-intro" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                  Short Introduction <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="offer-intro"
                  rows={4}
                  {...register('introduction')}
                  placeholder="Briefly describe what you've built or practiced, and what you'd like to accomplish with a learning partner."
                  className="w-full p-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none resize-none"
                />
                {errors.introduction && (
                  <p className="text-xs text-red-600 mt-1" role="alert">
                    {errors.introduction.message}
                  </p>
                )}
              </div>

              {duplicateWarning && (
                <p
                  role="alert"
                  className="text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3"
                >
                  {duplicateWarning}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[var(--theme-secondary)]">
                  Saved locally in Demo Mode via LocalStorage.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] disabled:opacity-65 rounded-xl transition-colors"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  {isSubmitting ? 'Saving Offer...' : 'Submit Skill Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
