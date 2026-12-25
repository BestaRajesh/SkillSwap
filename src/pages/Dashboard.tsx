import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Compass,
  LayoutDashboard,
  Mail,
  Plus,
  Settings as SettingsIcon,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SKILLS } from '../data/skills';
import { STUDENT_PROFILES } from '../data/profiles';
import { rankSkillMatches } from '../utils/matching';
import { LearningMode, RequestStatus } from '../types';
import { Avatar } from '../components/Avatar';
import { SkillCard } from '../components/SkillCard';
import { ProfileCard } from '../components/ProfileCard';

type DashboardSection =
  | 'overview'
  | 'profile'
  | 'skills'
  | 'requests'
  | 'matches'
  | 'saved'
  | 'progress'
  | 'settings';

const NAV_ITEMS: { id: DashboardSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'skills', label: 'My Skills', icon: Compass },
  { id: 'requests', label: 'Learning Requests', icon: Mail },
  { id: 'matches', label: 'My Matches', icon: ArrowLeftRight },
  { id: 'saved', label: 'Saved Skills', icon: Bookmark },
  { id: 'progress', label: 'Learning Progress', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

const STATUS_STYLE: Record<RequestStatus, string> = {
  Pending: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60',
  Accepted: 'text-[var(--theme-success-ink)] bg-[var(--theme-success-soft)] border border-[var(--theme-success-border)]',
  Declined: 'text-[var(--theme-secondary)] bg-[var(--theme-surface-subtle)] border border-[var(--theme-border-input)]',
  Completed: 'text-[var(--theme-primary-ink)] bg-[var(--theme-primary-soft)] border border-[var(--theme-primary)]/25',
};

export const Dashboard: React.FC = () => {
  const {
    user,
    updateUserProfile,
    savedSkillIds,
    savedProfileIds,
    requests,
    updateRequestStatus,
    offers,
    progressItems,
    incrementProgressSession,
    sessions,
    settings,
    updateSettings,
    pushToast,
  } = useApp();

  const [section, setSection] = useState<DashboardSection>('overview');

  // Editable Profile Form State
  const [profileName, setProfileName] = useState(user.fullName);
  const [profileRole, setProfileRole] = useState(user.role);
  const [profileLocation, setProfileLocation] = useState(user.location);
  const [profileBio, setProfileBio] = useState(user.bio);
  const [profileAvailability, setProfileAvailability] = useState(user.availability);

  // Add/Remove My Skills State
  const [newTeachSkill, setNewTeachSkill] = useState('');
  const [newLearnSkill, setNewLearnSkill] = useState('');

  const matches = useMemo(
    () => rankSkillMatches(user.canTeach, user.wantsToLearn, STUDENT_PROFILES),
    [user.canTeach, user.wantsToLearn]
  );

  const savedSkills = useMemo(
    () => SKILLS.filter((s) => savedSkillIds.includes(s.id)),
    [savedSkillIds]
  );

  const savedPartners = useMemo(
    () => matches.filter((m) => savedProfileIds.includes(m.partner.id)),
    [matches, savedProfileIds]
  );

  const activeConnections = requests.filter((r) => r.status === 'Accepted').length;
  const completedExchanges = requests.filter((r) => r.status === 'Completed').length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName: profileName.trim() || user.fullName,
      role: profileRole.trim(),
      location: profileLocation.trim(),
      bio: profileBio.trim(),
      availability: profileAvailability.trim(),
    });
  };

  const handleAddTeach = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newTeachSkill.trim();
    if (!val) return;
    if (user.canTeach.some((s) => s.toLowerCase() === val.toLowerCase())) {
      pushToast({ type: 'info', title: 'Skill already listed' });
      return;
    }
    updateUserProfile({ canTeach: [...user.canTeach, val] });
    setNewTeachSkill('');
  };

  const handleAddLearn = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newLearnSkill.trim();
    if (!val) return;
    if (user.wantsToLearn.some((s) => s.toLowerCase() === val.toLowerCase())) {
      pushToast({ type: 'info', title: 'Skill already listed' });
      return;
    }
    updateUserProfile({ wantsToLearn: [...user.wantsToLearn, val] });
    setNewLearnSkill('');
  };

  return (
    <div className="py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[var(--theme-border)]">
          <div>
            <p className="text-xs font-semibold text-[var(--theme-primary)] mb-1">
              Workspace · Demo Mode (LocalStorage)
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--theme-heading)]">
              Welcome back, {user.fullName.split(' ')[0]}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {!user.isDemoAuthenticated && (
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-[var(--theme-text)] bg-[var(--theme-surface)] border border-[var(--theme-border-input)] hover:bg-[var(--theme-surface-subtle)] rounded-lg whitespace-nowrap transition-colors"
              >
                Sign in (Demo)
              </Link>
            )}
            <Link
              to="/offer-skill"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Offer a Skill
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Responsive Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <nav
              aria-label="Dashboard navigation"
              className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors text-left ${
                      active
                        ? 'bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] font-semibold'
                        : 'text-[var(--theme-text-body)] hover:bg-[var(--theme-surface-subtle)] hover:text-[var(--theme-heading)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Panel */}
          <div className="lg:col-span-9 min-w-0 space-y-8">
            {/* OVERVIEW */}
            {section === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Skills Offered', value: user.canTeach.length },
                    { label: 'Skills Learning', value: user.wantsToLearn.length },
                    { label: 'Active Connections', value: activeConnections },
                    { label: 'Completed Exchanges', value: completedExchanges },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5"
                    >
                      <p className="text-xs font-medium text-[var(--theme-secondary)] mb-2">{card.label}</p>
                      <p className="font-display text-3xl font-extrabold text-[var(--theme-heading)] tabular-nums">
                        {card.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Upcoming Sessions + Recent Activity */}
                <div className="grid md:grid-cols-2 gap-6">
                  <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-display text-base font-bold text-[var(--theme-heading)]">
                        Upcoming sessions (demo)
                      </h2>
                      <Calendar className="w-4 h-4 text-[var(--theme-secondary)]" aria-hidden="true" />
                    </div>
                    <ul className="space-y-4">
                      {sessions.map((ses) => (
                        <li
                          key={ses.id}
                          className="pb-4 border-b border-[var(--theme-divider)] last:border-b-0 last:pb-0"
                        >
                          <p className="text-sm font-semibold text-[var(--theme-heading)]">{ses.title}</p>
                          <p className="text-xs text-[var(--theme-secondary)] mt-0.5">
                            with {ses.partnerName} · {ses.role}
                          </p>
                          <p className="text-xs text-[var(--theme-secondary)] mt-1 font-mono tabular-nums">
                            {ses.dateLabel} · {ses.timeLabel} · {ses.mode}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-display text-base font-bold text-[var(--theme-heading)]">
                        Recent activity
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection('requests')}
                        className="text-xs font-semibold text-[var(--theme-primary)]"
                      >
                        Manage all
                      </button>
                    </div>
                    <ul className="space-y-4">
                      {requests.slice(0, 4).map((req) => (
                        <li
                          key={req.id}
                          className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--theme-divider)] last:border-b-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--theme-heading)] truncate">
                              {req.direction === 'incoming' ? 'Request from' : 'Request to'}{' '}
                              {req.partnerName}
                            </p>
                            <p className="text-xs text-[var(--theme-secondary)] truncate mt-0.5">
                              {req.skillToTeach} ↔ {req.skillToLearn}
                            </p>
                          </div>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap shrink-0 ${STATUS_STYLE[req.status]}`}
                          >
                            {req.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                {/* Progress snapshot */}
                <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-display text-base font-bold text-[var(--theme-heading)]">
                      Learning progress
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('progress')}
                      className="text-xs font-semibold text-[var(--theme-primary)]"
                    >
                      View details
                    </button>
                  </div>
                  <div className="space-y-5">
                    {progressItems.map((item) => {
                      const pct = Math.round((item.completedSessions / item.totalSessions) * 100);
                      return (
                        <div key={item.id}>
                          <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="font-semibold text-[var(--theme-heading)]">{item.skillName}</span>
                            <span className="font-mono text-xs text-[var(--theme-secondary)] tabular-nums">
                              {item.completedSessions}/{item.totalSessions} sessions ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 bg-[var(--theme-surface-seg)] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[var(--theme-primary)] rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Recommended Partners */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-lg font-bold text-[var(--theme-heading)]">
                      Recommended learning partners
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('matches')}
                      className="text-xs font-semibold text-[var(--theme-primary)]"
                    >
                      See all matches
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    {matches.slice(0, 2).map((match) => (
                      <ProfileCard key={match.partner.id} match={match} />
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* MY PROFILE */}
            {section === 'profile' && (
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-4 pb-6 mb-6 border-b border-[var(--theme-divider)]">
                  <Avatar
                    name={user.fullName}
                    initials={user.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                    size="xl"
                  />
                  <div>
                    <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">{user.fullName}</h2>
                    <p className="text-sm text-[var(--theme-secondary)]">{user.email}</p>
                    <p className="text-xs text-[var(--theme-secondary)] mt-0.5">Demo profile saved locally</p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="prof-name" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-location" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                        Location
                      </label>
                      <input
                        id="prof-location"
                        type="text"
                        value={profileLocation}
                        onChange={(e) => setProfileLocation(e.target.value)}
                        className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="prof-role" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                        Role / Major
                      </label>
                      <input
                        id="prof-role"
                        type="text"
                        value={profileRole}
                        onChange={(e) => setProfileRole(e.target.value)}
                        className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-avail" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                        Availability
                      </label>
                      <input
                        id="prof-avail"
                        type="text"
                        value={profileAvailability}
                        onChange={(e) => setProfileAvailability(e.target.value)}
                        className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="prof-bio" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                      Short Introduction
                    </label>
                    <textarea
                      id="prof-bio"
                      rows={4}
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      className="w-full p-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none resize-none"
                    />
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
                    >
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* MY SKILLS */}
            {section === 'skills' && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 space-y-4">
                    <h2 className="font-display text-lg font-bold text-[var(--theme-heading)]">
                      Skills I can teach
                    </h2>
                    <ul className="space-y-2">
                      {user.canTeach.map((skill) => (
                        <li
                          key={skill}
                          className="flex items-center justify-between text-sm py-2 px-3 bg-[var(--theme-bg)] rounded-lg"
                        >
                          <span className="font-medium text-[var(--theme-heading)]">{skill}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateUserProfile({
                                canTeach: user.canTeach.filter((s) => s !== skill),
                              })
                            }
                            className="text-xs text-[var(--theme-secondary)] hover:text-red-600"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                    <form onSubmit={handleAddTeach} className="flex gap-2">
                      <input
                        type="text"
                        value={newTeachSkill}
                        onChange={(e) => setNewTeachSkill(e.target.value)}
                        placeholder="Add skill to teach..."
                        className="flex-1 h-10 px-3 border border-[var(--theme-border-input)] rounded-lg text-sm outline-none focus:border-[var(--theme-primary)]"
                      />
                      <button
                        type="submit"
                        className="px-4 h-10 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] rounded-lg whitespace-nowrap"
                      >
                        Add
                      </button>
                    </form>
                  </section>

                  <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 space-y-4">
                    <h2 className="font-display text-lg font-bold text-[var(--theme-heading)]">
                      Skills I want to learn
                    </h2>
                    <ul className="space-y-2">
                      {user.wantsToLearn.map((skill) => (
                        <li
                          key={skill}
                          className="flex items-center justify-between text-sm py-2 px-3 bg-[var(--theme-bg)] rounded-lg"
                        >
                          <span className="font-medium text-[var(--theme-heading)]">{skill}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateUserProfile({
                                wantsToLearn: user.wantsToLearn.filter((s) => s !== skill),
                              })
                            }
                            className="text-xs text-[var(--theme-secondary)] hover:text-red-600"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                    <form onSubmit={handleAddLearn} className="flex gap-2">
                      <input
                        type="text"
                        value={newLearnSkill}
                        onChange={(e) => setNewLearnSkill(e.target.value)}
                        placeholder="Add skill to learn..."
                        className="flex-1 h-10 px-3 border border-[var(--theme-border-input)] rounded-lg text-sm outline-none focus:border-[var(--theme-primary)]"
                      />
                      <button
                        type="submit"
                        className="px-4 h-10 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] rounded-lg whitespace-nowrap"
                      >
                        Add
                      </button>
                    </form>
                  </section>
                </div>

                {offers.length > 0 && (
                  <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6">
                    <h2 className="font-display text-base font-bold text-[var(--theme-heading)] mb-4">
                      Submitted Skill Offers ({offers.length})
                    </h2>
                    <div className="space-y-3">
                      {offers.map((offer) => (
                        <div
                          key={offer.id}
                          className="p-4 bg-[var(--theme-bg)] rounded-xl text-sm flex flex-wrap justify-between gap-2"
                        >
                          <div>
                            <p className="font-semibold text-[var(--theme-heading)]">
                              {offer.skillToTeach} ↔ {offer.skillToLearn}
                            </p>
                            <p className="text-xs text-[var(--theme-secondary)] mt-0.5">
                              {offer.category} · {offer.experienceLevel} · {offer.learningMode} · {offer.availability}
                            </p>
                          </div>
                          <span className="text-xs text-[var(--theme-success)] font-semibold">Saved locally</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* LEARNING REQUESTS */}
            {section === 'requests' && (
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">
                      Learning Requests ({requests.length})
                    </h2>
                    <p className="text-xs text-[var(--theme-secondary)] mt-1">
                      Accept, decline, or mark requests completed in Demo Mode.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {requests.map((req) => (
                    <article
                      key={req.id}
                      className="border border-[var(--theme-border)] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-[var(--theme-secondary)] mb-0.5">
                            {req.direction === 'incoming' ? 'Incoming request' : 'Outgoing request'} · {req.preferredMode}
                          </p>
                          <h3 className="font-display text-base font-bold text-[var(--theme-heading)]">
                            {req.partnerName} — {req.skillToTeach} ↔ {req.skillToLearn}
                          </h3>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-md ${STATUS_STYLE[req.status]}`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">{req.message}</p>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--theme-divider)]">
                        {req.status === 'Pending' && req.direction === 'incoming' && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateRequestStatus(req.id, 'Accepted')}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateRequestStatus(req.id, 'Declined')}
                              className="px-3.5 py-1.5 text-xs font-semibold text-[var(--theme-text-body)] bg-[var(--theme-surface-subtle)] hover:bg-[var(--theme-surface-hover)] rounded-lg transition-colors"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {req.status === 'Accepted' && (
                          <button
                            type="button"
                            onClick={() => updateRequestStatus(req.id, 'Completed')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[var(--theme-primary)] bg-[var(--theme-primary-soft)] hover:bg-[var(--theme-primary-soft-hover)] rounded-lg transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark Completed
                          </button>
                        )}
                        {req.status === 'Pending' && req.direction === 'outgoing' && (
                          <button
                            type="button"
                            onClick={() => updateRequestStatus(req.id, 'Declined')}
                            className="px-3.5 py-1.5 text-xs font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] rounded-lg"
                          >
                            Cancel Request
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* MY MATCHES */}
            {section === 'matches' && (
              <section className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">
                    My Matches
                  </h2>
                  <p className="text-sm text-[var(--theme-secondary)] mt-1">
                    Updated live from your skills ({user.canTeach.join(', ')}) and goals ({user.wantsToLearn.join(', ')}).
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {matches.map((match) => (
                    <ProfileCard key={match.partner.id} match={match} />
                  ))}
                </div>
              </section>
            )}

            {/* SAVED SKILLS & PARTNERS */}
            {section === 'saved' && (
              <div className="space-y-8">
                <section>
                  <h2 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-4">
                    Saved Skills ({savedSkills.length})
                  </h2>
                  {savedSkills.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {savedSkills.map((skill) => (
                        <SkillCard key={skill.id} skill={skill} />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-8 text-center">
                      <p className="text-sm text-[var(--theme-secondary)] mb-4">You haven&apos;t saved any skills yet.</p>
                      <Link
                        to="/explore"
                        className="px-4 py-2 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] rounded-lg"
                      >
                        Explore Skills
                      </Link>
                    </div>
                  )}
                </section>

                <section>
                  <h2 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-4">
                    Saved Learning Partners ({savedPartners.length})
                  </h2>
                  {savedPartners.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-5">
                      {savedPartners.map((match) => (
                        <ProfileCard key={match.partner.id} match={match} />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-8 text-center">
                      <p className="text-sm text-[var(--theme-secondary)]">Bookmark a partner from Explore to keep them handy.</p>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* LEARNING PROGRESS */}
            {section === 'progress' && (
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">
                    Learning Progress Tracker
                  </h2>
                  <p className="text-sm text-[var(--theme-secondary)] mt-1">
                    Log completed exchange sessions locally to track each milestone.
                  </p>
                </div>

                <div className="space-y-5">
                  {progressItems.map((item) => {
                    const pct = Math.round((item.completedSessions / item.totalSessions) * 100);
                    const done = item.completedSessions >= item.totalSessions;
                    return (
                      <div
                        key={item.id}
                        className="p-5 bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-2xl space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-[var(--theme-secondary)]">
                              {item.category} · Partner: {item.partnerName}
                            </p>
                            <h3 className="font-display text-base font-bold text-[var(--theme-heading)]">
                              {item.skillName}
                            </h3>
                          </div>
                          <button
                            type="button"
                            disabled={done}
                            onClick={() => incrementProgressSession(item.id)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] disabled:bg-[var(--theme-success)] rounded-lg transition-colors whitespace-nowrap"
                          >
                            {done ? 'Completed' : 'Log Session'}
                          </button>
                        </div>

                        <div className="h-2.5 bg-[var(--theme-surface)] rounded-full overflow-hidden border border-[var(--theme-border)]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              done ? 'bg-[var(--theme-success)]' : 'bg-[var(--theme-primary)]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--theme-secondary)]">
                          <span>Next milestone: {item.nextMilestone}</span>
                          <span className="font-mono font-medium tabular-nums">
                            {item.completedSessions}/{item.totalSessions} sessions · {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* SETTINGS */}
            {section === 'settings' && (
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">Settings</h2>
                  <p className="text-sm text-[var(--theme-secondary)] mt-1">
                    Demo preferences are saved in LocalStorage on this device.
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      key: 'emailNotifications' as const,
                      label: 'Email notifications',
                      desc: 'Receive summaries for new learning requests and session reminders.',
                    },
                    {
                      key: 'matchAlerts' as const,
                      label: 'Reciprocal match alerts',
                      desc: 'Highlight when a new student profile matches both directions.',
                    },
                    {
                      key: 'publicProfile' as const,
                      label: 'Show profile in community directory',
                      desc: 'Allow peers to discover your teach and learn preferences.',
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start justify-between gap-4 py-4 border-b border-[var(--theme-divider)] last:border-b-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--theme-heading)]">{item.label}</p>
                        <p className="text-xs text-[var(--theme-secondary)] mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings[item.key]}
                        aria-label={item.label}
                        onClick={() => updateSettings({ [item.key]: !settings[item.key] })}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                          settings[item.key] ? 'bg-[var(--theme-primary)]' : 'bg-[var(--theme-border-strong)]'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-[var(--theme-surface)] shadow-sm transition-transform ${
                            settings[item.key] ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[var(--theme-divider)]">
                  <label htmlFor="pref-mode" className="block text-xs font-semibold text-[var(--theme-heading)] mb-2">
                    Default session mode
                  </label>
                  <select
                    id="pref-mode"
                    value={settings.preferredMode}
                    onChange={(e) =>
                      updateSettings({ preferredMode: e.target.value as LearningMode })
                    }
                    className="h-10 px-3 border border-[var(--theme-border-input)] rounded-lg text-sm text-[var(--theme-heading)] outline-none focus:border-[var(--theme-primary)]"
                  >
                    <option value="Online">Online</option>
                    <option value="In Person">In Person</option>
                    <option value="Both">Both</option>
                  </select>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
