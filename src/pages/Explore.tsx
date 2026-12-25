import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, SearchX } from 'lucide-react';
import { SKILLS } from '../data/skills';
import { STUDENT_PROFILES } from '../data/profiles';
import { useApp } from '../context/AppContext';
import { rankSkillMatches } from '../utils/matching';
import { SearchBar } from '../components/SearchBar';
import { FilterPanel } from '../components/FilterPanel';
import { SkillCard } from '../components/SkillCard';
import { ProfileCard } from '../components/ProfileCard';

type ExploreTab = 'skills' | 'partners' | 'matcher';

export const Explore: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as ExploreTab) || 'skills';
  const [activeTab, setActiveTab] = useState<ExploreTab>(
    ['skills', 'partners', 'matcher'].includes(initialTab) ? initialTab : 'skills'
  );

  // Skill filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Skills');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All Levels');
  const [sortBy, setSortBy] = useState<string>('popular');

  // Partner filters
  const [partnerQuery, setPartnerQuery] = useState('');
  const [partnerAvailability, setPartnerAvailability] = useState<string>('All');

  // Interactive Skill Matcher inputs
  const { user } = useApp();
  const allSkillNames = useMemo(() => SKILLS.map((s) => s.name), []);
  const [matchTeach, setMatchTeach] = useState<string>(user.canTeach[0] || 'Web Development');
  const [matchLearn, setMatchLearn] = useState<string>(user.wantsToLearn[0] || 'Python Programming');

  const switchTab = (tab: ExploreTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'skills' ? {} : { tab });
  };

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = SKILLS.filter((skill) => {
      if (selectedCategory !== 'All Skills' && skill.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All Levels' && skill.difficulty !== selectedDifficulty) return false;
      if (!q) return true;
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.category.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q) ||
        skill.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'popular') {
      sorted.sort((a, b) => b.popularity - a.popularity);
    } else if (sortBy === 'recent') {
      sorted.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
    } else if (sortBy === 'alpha') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy]);

  const hasActiveSkillFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All Skills' || selectedDifficulty !== 'All Levels';

  const clearSkillFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Skills');
    setSelectedDifficulty('All Levels');
    setSortBy('popular');
  };

  const rankedPartnerMatches = useMemo(() => {
    const matches = rankSkillMatches(user.canTeach, user.wantsToLearn, STUDENT_PROFILES);
    const q = partnerQuery.trim().toLowerCase();
    return matches.filter(({ partner }) => {
      if (
        partnerAvailability !== 'All' &&
        !partner.availability.toLowerCase().includes(partnerAvailability.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        partner.name.toLowerCase().includes(q) ||
        partner.role.toLowerCase().includes(q) ||
        partner.canTeach.some((s) => s.toLowerCase().includes(q)) ||
        partner.wantsToLearn.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [user.canTeach, user.wantsToLearn, partnerQuery, partnerAvailability]);

  const customMatcherResults = useMemo(
    () => rankSkillMatches([matchTeach], [matchLearn], STUDENT_PROFILES),
    [matchTeach, matchLearn]
  );

  const reciprocalCount = customMatcherResults.filter((m) => m.isReciprocal).length;

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold text-[var(--theme-primary)] mb-2">Discover &amp; Match</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)] tracking-tight">
            Explore skills and learning partners
          </h1>
          <p className="text-sm sm:text-base text-[var(--theme-text-body)] mt-2.5 leading-relaxed">
            Search 18 structured peer-to-peer skill tracks, browse sample student profiles, or run the reciprocal matcher to find two-way swaps.
          </p>
        </div>

        {/* Segmented Main Mode Tabs */}
        <div className="inline-flex items-center bg-[var(--theme-surface-seg)] p-1 rounded-xl gap-1 mb-8 overflow-x-auto max-w-full">
          {[
            { id: 'skills' as const, label: `Skills Catalog (${SKILLS.length})` },
            { id: 'partners' as const, label: `Find Partners (${STUDENT_PROFILES.length})` },
            { id: 'matcher' as const, label: 'Skill Matcher' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--theme-surface)] text-[var(--theme-heading)] shadow-sm'
                    : 'text-[var(--theme-text-body)] hover:text-[var(--theme-heading)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: SKILLS CATALOG */}
        {activeTab === 'skills' && (
          <div className="space-y-8">
            <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5 sm:p-6 space-y-5">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search by skill name, category, description, or keyword (e.g. Figma, Python, SQL)..."
              />
              <FilterPanel
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                selectedDifficulty={selectedDifficulty}
                onDifficultyChange={setSelectedDifficulty}
                sortBy={sortBy}
                onSortChange={setSortBy}
                resultCount={filteredSkills.length}
                hasActiveFilters={hasActiveSkillFilters}
                onClearFilters={clearSkillFilters}
              />
            </div>

            {filteredSkills.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredSkills.map((skill) => (
                  <SkillCard key={skill.id} skill={skill} />
                ))}
              </div>
            ) : (
              <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl py-16 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] inline-flex items-center justify-center mb-4">
                  <SearchX className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-bold text-[var(--theme-heading)] mb-1.5">
                  No matching skills found
                </h2>
                <p className="text-sm text-[var(--theme-secondary)] max-w-md mx-auto mb-5">
                  Try loosening your search keywords or resetting the category and experience-level filters.
                </p>
                <button
                  type="button"
                  onClick={clearSkillFilters}
                  className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FIND PARTNERS */}
        {activeTab === 'partners' && (
          <div className="space-y-8">
            <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="grid md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-8">
                  <SearchBar
                    id="partner-search-input"
                    value={partnerQuery}
                    onChange={setPartnerQuery}
                    placeholder="Search partners by name, role, or skill (e.g. Python, React, Speaking)..."
                  />
                </div>
                <div className="md:col-span-4 flex items-center gap-2">
                  <label htmlFor="partner-availability" className="text-xs font-medium text-[var(--theme-secondary)] whitespace-nowrap">
                    Availability
                  </label>
                  <select
                    id="partner-availability"
                    value={partnerAvailability}
                    onChange={(e) => setPartnerAvailability(e.target.value)}
                    className="flex-1 h-12 px-3 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    <option value="All">Any schedule</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>
              <p className="text-xs text-[var(--theme-secondary)]">
                Showing <strong className="text-[var(--theme-heading)] tabular-nums">{rankedPartnerMatches.length}</strong> sample student profiles ranked against your demo skills ({user.canTeach.join(', ')}). Fictional data is used for demonstration.
              </p>
            </div>

            {rankedPartnerMatches.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {rankedPartnerMatches.map((match) => (
                  <ProfileCard key={match.partner.id} match={match} />
                ))}
              </div>
            ) : (
              <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl py-16 px-6 text-center">
                <p className="font-display text-lg font-bold text-[var(--theme-heading)] mb-2">
                  No partners match that filter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPartnerQuery('');
                    setPartnerAvailability('All');
                  }}
                  className="px-4 py-2 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] rounded-lg"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INTERACTIVE RECIPROCAL MATCHER */}
        {activeTab === 'matcher' && (
          <div className="space-y-8">
            <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8">
              <div className="max-w-2xl mb-6">
                <h2 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-1.5">
                  Check your reciprocal skill matches
                </h2>
                <p className="text-sm text-[var(--theme-text-body)]">
                  Pick one skill you can teach and one you want to learn. Compatibility percentages are calculated directly from overlapping skill preferences.
                </p>
              </div>

              <div className="grid md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-5">
                  <label htmlFor="matcher-teach" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    I can teach
                  </label>
                  <select
                    id="matcher-teach"
                    value={matchTeach}
                    onChange={(e) => setMatchTeach(e.target.value)}
                    className="w-full h-12 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm font-medium text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    {allSkillNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="hidden md:flex md:col-span-2 items-center justify-center h-12">
                  <button
                    type="button"
                    onClick={() => {
                      const prevTeach = matchTeach;
                      setMatchTeach(matchLearn);
                      setMatchLearn(prevTeach);
                    }}
                    title="Swap skills"
                    aria-label="Swap teach and learn skills"
                    className="w-10 h-10 rounded-full bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] hover:bg-[var(--theme-primary-soft-hover)] inline-flex items-center justify-center transition-colors"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="md:col-span-5">
                  <label htmlFor="matcher-learn" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                    I want to learn
                  </label>
                  <select
                    id="matcher-learn"
                    value={matchLearn}
                    onChange={(e) => setMatchLearn(e.target.value)}
                    className="w-full h-12 px-3.5 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm font-medium text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                  >
                    {allSkillNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-[var(--theme-divider)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--theme-secondary)]">
                <span>
                  Found{' '}
                  <strong className="text-[var(--theme-success-ink)] tabular-nums">{reciprocalCount}</strong>{' '}
                  reciprocal {reciprocalCount === 1 ? 'match' : 'matches'} for{' '}
                  <strong className="text-[var(--theme-heading)]">{matchTeach}</strong> ↔{' '}
                  <strong className="text-[var(--theme-heading)]">{matchLearn}</strong>
                </span>
                <span>Sample directory · Deterministic matching</span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {customMatcherResults.map((match) => (
                <ProfileCard key={match.partner.id} match={match} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
