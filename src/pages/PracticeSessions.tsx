import React, { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, BookOpenCheck, CalendarDays, Check, CheckCircle2, Clock3, Plus, Search, Users, X } from 'lucide-react';
import { Modal } from '../components/Modal';
import { PracticeSessionCard } from '../components/PracticeSessionCard';
import { useApp } from '../context/AppContext';
import { usePractice } from '../context/PracticeContext';
import { SKILLS } from '../data/skills';
import { DifficultyLevel } from '../types';
import { CreatePracticeSessionInput, PracticeCategory, PracticeSession } from '../types/practice';

const CATEGORIES: PracticeCategory[] = [
  'One-to-One Practice',
  'Group Practice',
  'Peer Teaching',
  'Challenge-Based Practice',
];
const DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const inputClass = 'w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--theme-border-input)] bg-[var(--theme-surface)] text-[var(--theme-text)] placeholder:text-[var(--theme-secondary-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15';
type DashboardSection = 'hosted' | 'booked' | 'upcoming' | 'requests' | 'completed' | 'cancelled' | 'progress';
type MainTab = 'discover' | 'dashboard';

const localDateTime = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formatDate = (value: string) => new Date(value).toLocaleString(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const EmptyState: React.FC<{ title: string; body: string; action?: React.ReactNode }> = ({ title, body, action }) => (
  <div className="text-center bg-[var(--theme-surface)] border border-dashed border-[var(--theme-border-strong)] rounded-2xl px-6 py-12">
    <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)] flex items-center justify-center"><BookOpenCheck className="w-6 h-6" /></div>
    <h3 className="font-display font-bold text-lg text-[var(--theme-heading)] mt-4">{title}</h3>
    <p className="text-sm text-[var(--theme-secondary)] mt-2 max-w-md mx-auto">{body}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const PracticeSessions: React.FC = () => {
  const { user, pushToast } = useApp();
  const {
    data,
    storageError,
    createSession,
    updateBookingStatus,
    cancelBooking,
    cancelSession,
  } = usePractice();
  const [mainTab, setMainTab] = useState<MainTab>('discover');
  const [section, setSection] = useState<DashboardSection>('upcoming');
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [difficulty, setDifficulty] = useState('All levels');
  const [dateFilter, setDateFilter] = useState('Any date');
  const [availability, setAvailability] = useState('Any availability');

  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 1);
  defaultDate.setHours(18, 0, 0, 0);
  const [form, setForm] = useState<CreatePracticeSessionInput>({
    title: '',
    skillId: '',
    description: '',
    category: 'One-to-One Practice',
    dateTime: localDateTime(defaultDate),
    durationMinutes: 60,
    maxParticipants: 3,
    difficulty: 'Beginner',
    meetingMode: 'Online',
    meetingDetails: '',
  });

  const activeSessions = useMemo(() => data.sessions.filter((item) => item.status === 'Scheduled'), [data.sessions]);
  const filteredSessions = useMemo(() => {
    const now = new Date();
    return activeSessions.filter((session) => {
      const textMatches = `${session.title} ${session.skillName}`.toLowerCase().includes(query.trim().toLowerCase());
      const categoryMatches = category === 'All categories' || session.category === category;
      const difficultyMatches = difficulty === 'All levels' || session.difficulty === difficulty;
      const accepted = data.bookings.filter((item) => item.sessionId === session.id && item.status === 'Accepted').length;
      const availabilityMatches = availability === 'Any availability'
        || (availability === 'Spots available' ? accepted < session.maxParticipants : accepted >= session.maxParticipants);
      const sessionDate = new Date(session.dateTime);
      const future = sessionDate.getTime() > now.getTime();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      const dateMatches = dateFilter === 'Any date'
        || (dateFilter === 'Today' && sessionDate >= today && sessionDate < tomorrow)
        || (dateFilter === 'This week' && sessionDate >= today && sessionDate < nextWeek);
      return future && textMatches && categoryMatches && difficultyMatches && availabilityMatches && dateMatches;
    }).sort((a, b) => a.dateTime.localeCompare(b.dateTime));
  }, [activeSessions, availability, category, data.bookings, dateFilter, difficulty, query]);

  const userBookings = data.bookings.filter((item) => item.participantId === user.id);
  const hostedSessions = data.sessions.filter((item) => item.hostId === user.id);
  const myAcceptedSessionIds = new Set(userBookings.filter((item) => item.status === 'Accepted').map((item) => item.sessionId));
  const upcomingSessions = data.sessions.filter((item) =>
    item.status === 'Scheduled'
    && new Date(item.dateTime).getTime() > Date.now()
    && (item.hostId === user.id || myAcceptedSessionIds.has(item.id))
  );
  const pendingRequests = data.bookings.filter((item) => {
    const session = data.sessions.find((candidate) => candidate.id === item.sessionId);
    return item.status === 'Pending' && session?.hostId === user.id;
  });
  const completedSessions = data.sessions.filter((item) =>
    item.status === 'Completed' && (item.hostId === user.id || myAcceptedSessionIds.has(item.id))
  );
  const cancelledSessions = data.sessions.filter((item) => item.hostId === user.id && item.status === 'Cancelled');
  const cancelledBookings = userBookings.filter((item) =>
    item.status === 'Cancelled'
    && !userBookings.some((other) => other.sessionId === item.sessionId && other.status !== 'Cancelled')
  );
  const completedHours = completedSessions.reduce((sum, item) => sum + item.durationMinutes, 0) / 60;

  const displayList = useMemo((): PracticeSession[] => {
    switch (section) {
      case 'hosted': return hostedSessions;
      case 'booked': return data.sessions.filter((item) =>
        userBookings.some((booking) => booking.sessionId === item.id && booking.status !== 'Cancelled')
      );
      case 'upcoming': return upcomingSessions;
      case 'completed': return completedSessions;
      case 'cancelled': return [
        ...cancelledSessions,
        ...cancelledBookings.map((booking) => data.sessions.find((item) => item.id === booking.sessionId)).filter((item): item is PracticeSession => Boolean(item)),
      ];
      case 'requests': return [...new Set(pendingRequests.map((booking) => booking.sessionId))]
        .map((id) => data.sessions.find((item) => item.id === id))
        .filter((item): item is PracticeSession => Boolean(item));
      case 'progress': return completedSessions;
    }
  }, [cancelledBookings, cancelledSessions, completedSessions, data.sessions, hostedSessions, pendingRequests, section, upcomingSessions, userBookings]);

  const report = (ok: boolean, error?: string, message?: string) => {
    if (ok) pushToast({ type: 'success', title: message ?? 'Practice session updated' });
    else pushToast({ type: 'error', title: 'Could not complete this action', message: error });
  };

  const submitCreateSession = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    await Promise.resolve();
    const result = createSession(form);
    setSubmitting(false);
    if (!result.ok) {
      report(false, result.error);
      return;
    }
    setCreateOpen(false);
    setForm((previous) => ({ ...previous, title: '', description: '', skillId: '', meetingDetails: '' }));
    setMainTab('dashboard');
    setSection('hosted');
    report(true, undefined, 'Practice session created');
  };

  const respondToRequest = async (bookingId: string, status: 'Accepted' | 'Rejected') => {
    const result = updateBookingStatus(bookingId, status);
    report(result.ok, result.ok ? undefined : result.error, `Request ${status.toLowerCase()}`);
  };

  const dashboardSections: { id: DashboardSection; label: string; count: number }[] = [
    { id: 'hosted', label: 'My Hosted Sessions', count: hostedSessions.length },
    { id: 'booked', label: 'My Booked Sessions', count: userBookings.filter((item) => item.status !== 'Cancelled').length },
    { id: 'upcoming', label: 'Upcoming Sessions', count: upcomingSessions.length },
    { id: 'requests', label: 'Pending Requests', count: pendingRequests.length },
    { id: 'completed', label: 'Completed Sessions', count: completedSessions.length },
    { id: 'cancelled', label: 'Cancelled Sessions', count: cancelledSessions.length + cancelledBookings.length },
    { id: 'progress', label: 'Practice Progress', count: completedSessions.length },
  ];
  const sectionTitles: Record<DashboardSection, string> = {
    hosted: 'My Hosted Sessions',
    booked: 'My Booked Sessions',
    upcoming: 'Upcoming Sessions',
    requests: 'Pending Requests',
    completed: 'Completed Sessions',
    cancelled: 'Cancelled Sessions',
    progress: 'Skill-wise Practice Progress',
  };

  const getBooking = (sessionId: string) => userBookings.find((item) => item.sessionId === sessionId);
  const showActionError = (result: { ok: boolean; error?: string }, success: string) => report(result.ok, result.ok ? undefined : result.error, success);

  return (
    <div className="py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-7 mb-7 border-b border-[var(--theme-border)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--theme-primary)] mb-2">Practice together · Demo Mode</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)]">Practice Sessions</h1>
            <p className="text-[var(--theme-secondary)] mt-2 max-w-2xl">Turn what you are learning into a habit with focused, friendly practice alongside peers.</p>
          </div>
          <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm font-semibold shadow-[var(--theme-primary-shadow)] transition-colors">
            <Plus className="w-4 h-4" /> Create a session
          </button>
        </header>

        {storageError && (
          <div role="alert" className="mb-6 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 px-4 py-3 text-sm dark:bg-rose-950/30 dark:text-rose-200 dark:border-rose-900">
            {storageError}
          </div>
        )}

        <div className="flex items-center gap-2 p-1.5 bg-[var(--theme-surface-muted)] rounded-xl w-fit mb-7">
          {(['discover', 'dashboard'] as MainTab[]).map((tab) => (
            <button key={tab} type="button" onClick={() => setMainTab(tab)} className={`px-4 sm:px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${mainTab === tab ? 'bg-[var(--theme-surface)] text-[var(--theme-heading)] shadow-[var(--theme-shadow-sm)]' : 'text-[var(--theme-secondary)] hover:text-[var(--theme-heading)]'}`}>
              {tab === 'discover' ? 'Discover sessions' : 'My practice'}
            </button>
          ))}
        </div>

        {mainTab === 'discover' ? (
          <section>
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">Find your next practice partner</h2>
                <p className="text-sm text-[var(--theme-secondary)] mt-1">{filteredSessions.length} upcoming {filteredSessions.length === 1 ? 'session' : 'sessions'} to explore</p>
              </div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2.5 w-full xl:max-w-4xl">
                <label className="relative sm:col-span-2 xl:col-span-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--theme-secondary)]" />
                  <input className={`${inputClass} pl-9`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or skill" aria-label="Search by session title or skill" />
                </label>
                <select className={inputClass} aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
                  <option>All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                </select>
                <select className={inputClass} aria-label="Filter by difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                  <option>All levels</option>{DIFFICULTIES.map((item) => <option key={item}>{item}</option>)}
                </select>
                <select className={inputClass} aria-label="Filter by date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}>
                  <option>Any date</option><option>Today</option><option>This week</option>
                </select>
                <select className={inputClass} aria-label="Filter by availability" value={availability} onChange={(event) => setAvailability(event.target.value)}>
                  <option>Any availability</option><option>Spots available</option><option>Full</option>
                </select>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredSessions.map((session) => (
                <PracticeSessionCard key={session.id} session={session} bookings={data.bookings.filter((item) => item.sessionId === session.id)} feedback={data.feedback} currentUserId={user.id} />
              ))}
            </div>
            {!filteredSessions.length && <div className="mt-5"><EmptyState title="No sessions match those filters" body="Try broadening your search, or be the first to host a practice session for this skill." action={<button type="button" onClick={() => { setQuery(''); setCategory('All categories'); setDifficulty('All levels'); setDateFilter('Any date'); setAvailability('Any availability'); }} className="text-sm font-semibold text-[var(--theme-primary)] hover:underline">Clear filters</button>} /></div>}
          </section>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-3 lg:sticky lg:top-24">
              <nav aria-label="My practice dashboard sections" className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
                {dashboardSections.map((item) => (
                  <button key={item.id} type="button" onClick={() => setSection(item.id)} className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm whitespace-nowrap transition-colors text-left ${section === item.id ? 'bg-[var(--theme-primary-soft)] text-[var(--theme-primary-ink)] font-semibold' : 'text-[var(--theme-text-body)] hover:bg-[var(--theme-surface-subtle)]'}`}>
                    <span>{item.label}</span><span className="text-xs tabular-nums opacity-75">{item.count}</span>
                  </button>
                ))}
              </nav>
            </aside>
            <section className="lg:col-span-9 min-w-0">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
                {[
                  { label: 'Hosted', value: hostedSessions.length, icon: Users },
                  { label: 'Upcoming', value: upcomingSessions.length, icon: CalendarDays },
                  { label: 'Practice hours', value: completedHours.toFixed(1), icon: Clock3 },
                  { label: 'Completed', value: completedSessions.length, icon: CheckCircle2 },
                ].map((item) => {
                  const Icon = item.icon;
                  return <div key={item.label} className="p-4 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)]">
                    <div className="flex items-center justify-between text-[var(--theme-secondary)]"><span className="text-xs">{item.label}</span><Icon className="w-4 h-4 text-[var(--theme-primary)]" /></div>
                    <p className="font-display text-2xl font-extrabold text-[var(--theme-heading)] mt-2">{item.value}</p>
                  </div>;
                })}
              </div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div><h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">{sectionTitles[section]}</h2><p className="text-sm text-[var(--theme-secondary)] mt-1">Your practice activity and session status, saved in this browser.</p></div>
                <Activity className="w-5 h-5 text-[var(--theme-primary)] shrink-0" />
              </div>

              {section === 'requests' && pendingRequests.length > 0 && (
                <div className="space-y-3 mb-5">
                  {pendingRequests.map((booking) => {
                    const session = data.sessions.find((item) => item.id === booking.sessionId);
                    if (!session) return null;
                    return <div key={booking.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--theme-primary-soft)] border border-[var(--theme-border-strong)]">
                      <div><p className="text-sm font-semibold text-[var(--theme-heading)]">{booking.participantName} requested to join <Link className="text-[var(--theme-primary)] hover:underline" to={`/practice-sessions/${session.id}`}>{session.title}</Link></p><p className="text-xs text-[var(--theme-secondary)] mt-1">Requested {formatDate(booking.createdAt)} · {session.skillName}</p></div>
                      <div className="flex gap-2 shrink-0">
                        <button type="button" onClick={() => void respondToRequest(booking.id, 'Accepted')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[var(--theme-success)] hover:opacity-90"><Check className="w-3.5 h-3.5" /> Accept</button>
                        <button type="button" onClick={() => void respondToRequest(booking.id, 'Rejected')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--theme-text-body)] bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:bg-[var(--theme-surface-muted)]"><X className="w-3.5 h-3.5" /> Decline</button>
                      </div>
                    </div>;
                  })}
                </div>
              )}

              {section === 'progress' && completedSessions.length > 0 && (
                <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5 mb-5">
                  <h3 className="font-semibold text-[var(--theme-heading)] mb-4">Practice time by skill</h3>
                  {Array.from(completedSessions.reduce((totals, session) => totals.set(session.skillName, (totals.get(session.skillName) ?? 0) + session.durationMinutes), new Map<string, number>())).map(([skill, minutes]) => (
                    <div key={skill} className="mb-4 last:mb-0">
                      <div className="flex justify-between text-sm mb-1.5"><span className="text-[var(--theme-text-body)]">{skill}</span><span className="text-[var(--theme-secondary)]">{(minutes / 60).toFixed(1)} hr</span></div>
                      <div className="h-2 bg-[var(--theme-surface-muted)] rounded-full overflow-hidden"><div className="h-full bg-[var(--theme-primary)] rounded-full" style={{ width: `${Math.max(8, Math.min(100, minutes / Math.max(1, completedHours * 60) * 100))}%` }} /></div>
                    </div>
                  ))}
                </div>
              )}

              {displayList.length ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {displayList.map((session) => {
                    const booking = getBooking(session.id);
                    const owned = session.hostId === user.id;
                    const isCancelled = section === 'cancelled';
                    return <div key={`${section}-${session.id}`} className="space-y-2">
                      {booking && <div className="flex items-center justify-between px-1"><span className="text-xs text-[var(--theme-secondary)]">Your booking</span><span className={`text-xs font-semibold px-2 py-1 rounded-full ${booking.status === 'Accepted' ? 'bg-[var(--theme-success-soft)] text-[var(--theme-success-ink)]' : booking.status === 'Pending' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200' : 'bg-[var(--theme-surface-muted)] text-[var(--theme-secondary)]'}`}>{booking.status}</span></div>}
                      <PracticeSessionCard session={session} bookings={data.bookings.filter((item) => item.sessionId === session.id)} feedback={data.feedback} currentUserId={user.id} />
                      <div className="flex flex-wrap gap-2">
                        {!isCancelled && session.status === 'Scheduled' && owned && <button type="button" onClick={() => showActionError(cancelSession(session.id), 'Session cancelled')} className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline">Cancel session</button>}
                        {!isCancelled && booking && ['Pending', 'Accepted'].includes(booking.status) && <button type="button" onClick={() => showActionError(cancelBooking(booking.id), 'Booking cancelled')} className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline">Cancel booking</button>}
                        {section === 'requests' && <Link to={`/practice-sessions/${session.id}`} className="text-xs font-semibold text-[var(--theme-primary)] hover:underline">Manage requests <ArrowRight className="inline w-3 h-3" /></Link>}
                        {session.status === 'Completed' && <Link to={`/practice-sessions/${session.id}`} className="text-xs font-semibold text-[var(--theme-primary)] hover:underline">Session feedback</Link>}
                      </div>
                    </div>;
                  })}
                </div>
              ) : (
                <EmptyState title={`No ${sectionTitles[section].toLowerCase()} yet`} body={section === 'requests' ? 'New participant requests for your sessions will appear here.' : 'Once you join or host a practice session, you will find it here.'} action={section === 'upcoming' ? <button type="button" onClick={() => setMainTab('discover')} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--theme-primary)] hover:underline">Explore sessions <ArrowRight className="w-4 h-4" /></button> : undefined} />
              )}

              {data.activity.filter((item) => item.userId === user.id).length > 0 && (
                <div className="mt-8 border-t border-[var(--theme-divider)] pt-5">
                  <h3 className="font-display text-base font-bold text-[var(--theme-heading)] mb-3">Recent practice activity</h3>
                  <ul className="space-y-3">
                    {data.activity.filter((item) => item.userId === user.id).slice(0, 5).map((item) => <li key={item.id} className="flex items-start gap-3 text-sm"><span className="w-2 h-2 mt-1.5 rounded-full bg-[var(--theme-primary)] shrink-0" /><span className="text-[var(--theme-text-body)]">{item.description}<span className="block text-xs text-[var(--theme-secondary)] mt-0.5">{formatDate(item.createdAt)}</span></span></li>)}
                  </ul>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create a practice session" subtitle="Invite peers to learn by doing." maxWidthClass="max-w-2xl">
        <form onSubmit={submitCreateSession} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2"><span className="text-sm font-medium text-[var(--theme-text-body)]">Session title</span><input required maxLength={90} className={`${inputClass} mt-1.5`} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Practice React hooks together" /></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Skill</span><select required className={`${inputClass} mt-1.5`} value={form.skillId} onChange={(event) => setForm({ ...form, skillId: event.target.value })}><option value="">Choose a SkillSwap skill</option>{SKILLS.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}</select></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Category</span><select className={`${inputClass} mt-1.5`} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as PracticeCategory })}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="block sm:col-span-2"><span className="text-sm font-medium text-[var(--theme-text-body)]">Description</span><textarea required minLength={15} maxLength={600} rows={3} className={`${inputClass} mt-1.5 resize-y`} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What will participants practice or learn?" /></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Date and time</span><input required type="datetime-local" min={localDateTime(new Date())} className={`${inputClass} mt-1.5`} value={form.dateTime} onChange={(event) => setForm({ ...form, dateTime: event.target.value })} /></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Duration</span><select className={`${inputClass} mt-1.5`} value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: Number(event.target.value) })}><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>1 hour</option><option value={90}>1.5 hours</option><option value={120}>2 hours</option><option value={180}>3 hours</option><option value={240}>4 hours</option></select></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Maximum participants</span><input required type="number" min={1} max={50} className={`${inputClass} mt-1.5`} value={form.maxParticipants} onChange={(event) => setForm({ ...form, maxParticipants: Number(event.target.value) })} /></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Difficulty level</span><select className={`${inputClass} mt-1.5`} value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value as DifficultyLevel })}>{DIFFICULTIES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">Meeting mode</span><select className={`${inputClass} mt-1.5`} value={form.meetingMode} onChange={(event) => setForm({ ...form, meetingMode: event.target.value as 'Online' | 'In Person', meetingDetails: '' })}><option>Online</option><option>In Person</option></select></label>
            <label className="block"><span className="text-sm font-medium text-[var(--theme-text-body)]">{form.meetingMode === 'Online' ? 'Meeting URL' : 'Location'}</span><input required type={form.meetingMode === 'Online' ? 'url' : 'text'} className={`${inputClass} mt-1.5`} value={form.meetingDetails} onChange={(event) => setForm({ ...form, meetingDetails: event.target.value })} placeholder={form.meetingMode === 'Online' ? 'https://...' : 'Building, room, or address'} /></label>
          </div>
          <p className="text-xs text-[var(--theme-secondary)]">Capacity is the number of participants in addition to you as host. Session data is stored in this browser in demo mode.</p>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--theme-text-body)] hover:bg-[var(--theme-surface-muted)]">Cancel</button>
            <button disabled={submitting} type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-sm font-semibold hover:bg-[var(--theme-primary-hover)] disabled:opacity-60">{submitting ? 'Creating…' : <><Plus className="w-4 h-4" /> Create session</>}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
