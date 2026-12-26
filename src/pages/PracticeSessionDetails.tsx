import React, { FormEvent, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, ExternalLink, MapPin, MessageSquare, MonitorPlay, Star, Users } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { useApp } from '../context/AppContext';
import { usePractice } from '../context/PracticeContext';

const when = (value: string) => new Date(value).toLocaleString(undefined, {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

export const PracticeSessionDetails: React.FC = () => {
  const { sessionId } = useParams();
  const { user, pushToast } = useApp();
  const { data, requestBooking, cancelBooking, cancelSession, updateBookingStatus, submitFeedback } = usePractice();
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [feedbackBusy, setFeedbackBusy] = useState(false);

  const session = data.sessions.find((item) => item.id === sessionId);
  if (!session) return <Navigate to="/practice-sessions" replace />;

  const isHost = session.hostId === user.id;
  const booking = data.bookings.find((item) => item.sessionId === session.id && item.participantId === user.id);
  const accepted = data.bookings.filter((item) => item.sessionId === session.id && item.status === 'Accepted').length;
  const available = Math.max(0, session.maxParticipants - accepted);
  const roster = data.participants.filter((item) => item.sessionId === session.id);
  const requests = data.bookings.filter((item) => item.sessionId === session.id && item.status === 'Pending');
  const feedback = data.feedback.filter((item) => item.sessionId === session.id);
  const averageRating = feedback.length
    ? (feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length).toFixed(1)
    : '—';
  const canEnterRoom = roster.some((item) => item.userId === user.id);
  const canRequest = !isHost && session.status === 'Scheduled' && new Date(session.dateTime).getTime() > Date.now() && available > 0 && (!booking || ['Cancelled', 'Rejected'].includes(booking.status));

  const showResult = (result: { ok: boolean; error?: string }, success: string) => {
    pushToast(result.ok
      ? { type: 'success', title: success }
      : { type: 'error', title: 'Could not complete this action', message: result.error });
  };

  const submitReview = async (event: FormEvent) => {
    event.preventDefault();
    setFeedbackBusy(true);
    await Promise.resolve();
    const result = submitFeedback(session.id, rating, review);
    setFeedbackBusy(false);
    showResult(result, 'Your feedback was saved');
    if (result.ok) setReview('');
  };

  const rosterInitials = (name: string) => name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="py-8 lg:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/practice-sessions" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--theme-secondary)] hover:text-[var(--theme-primary)] mb-6"><ArrowLeft className="w-4 h-4" /> All practice sessions</Link>
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <main className="lg:col-span-2 space-y-6">
            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-8 shadow-[var(--theme-shadow-sm)]">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--theme-primary-soft)] text-[var(--theme-primary-ink)]">{session.category}</span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--theme-surface-muted)] text-[var(--theme-text-body)]">{session.status}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--theme-heading)]">{session.title}</h1>
              <p className="text-lg text-[var(--theme-primary)] font-semibold mt-2">{session.skillName}<span className="text-[var(--theme-secondary)] font-normal"> · {session.difficulty}</span></p>
              <p className="text-[var(--theme-text-body)] leading-relaxed mt-5 whitespace-pre-line">{session.description}</p>
              <div className="grid sm:grid-cols-2 gap-4 mt-7">
                <div className="flex gap-3 p-4 rounded-2xl bg-[var(--theme-surface-subtle)]"><CalendarDays className="w-5 h-5 text-[var(--theme-primary)] shrink-0" /><div><p className="text-xs text-[var(--theme-secondary)]">Date and time</p><p className="text-sm font-semibold text-[var(--theme-heading)] mt-1">{when(session.dateTime)}</p></div></div>
                <div className="flex gap-3 p-4 rounded-2xl bg-[var(--theme-surface-subtle)]"><Clock3 className="w-5 h-5 text-[var(--theme-primary)] shrink-0" /><div><p className="text-xs text-[var(--theme-secondary)]">Duration</p><p className="text-sm font-semibold text-[var(--theme-heading)] mt-1">{session.durationMinutes} minutes</p></div></div>
                <div className="flex gap-3 p-4 rounded-2xl bg-[var(--theme-surface-subtle)]">{session.meetingMode === 'Online' ? <MonitorPlay className="w-5 h-5 text-[var(--theme-primary)] shrink-0" /> : <MapPin className="w-5 h-5 text-[var(--theme-primary)] shrink-0" />}<div><p className="text-xs text-[var(--theme-secondary)]">Meeting mode</p><p className="text-sm font-semibold text-[var(--theme-heading)] mt-1">{session.meetingMode}</p></div></div>
                <div className="flex gap-3 p-4 rounded-2xl bg-[var(--theme-surface-subtle)]"><Users className="w-5 h-5 text-[var(--theme-primary)] shrink-0" /><div><p className="text-xs text-[var(--theme-secondary)]">Availability</p><p className="text-sm font-semibold text-[var(--theme-heading)] mt-1">{available} of {session.maxParticipants} participant spots remaining</p></div></div>
              </div>
              {(isHost || booking?.status === 'Accepted') && (
                <div className="mt-5 p-4 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <p className="text-xs font-semibold text-[var(--theme-secondary)] mb-1">{session.meetingMode === 'Online' ? 'Meeting link' : 'Meeting location'}</p>
                  {session.meetingMode === 'Online' && /^https?:\/\//i.test(session.meetingDetails)
                    ? <a href={session.meetingDetails} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--theme-primary)] hover:underline break-all">{session.meetingDetails}<ExternalLink className="w-4 h-4 shrink-0" /></a>
                    : <p className="text-sm text-[var(--theme-text-body)]">{session.meetingDetails}</p>}
                </div>
              )}
            </section>

            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div><h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">Participants</h2><p className="text-sm text-[var(--theme-secondary)] mt-1">{roster.length} joined · capacity counts participant seats</p></div>
                <Users className="w-5 h-5 text-[var(--theme-primary)]" />
              </div>
              <div className="space-y-3">
                {roster.map((participant) => (
                  <div key={participant.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--theme-surface-subtle)]">
                    <Avatar name={participant.name} initials={rosterInitials(participant.name)} size="sm" />
                    <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-[var(--theme-heading)]">{participant.name}{participant.userId === user.id ? ' (you)' : ''}</p><p className="text-xs text-[var(--theme-secondary)]">{participant.role}</p></div>
                    {participant.role === 'Host' && <span className="text-xs text-[var(--theme-primary)] font-semibold">Host</span>}
                  </div>
                ))}
              </div>
            </section>

            {isHost && requests.length > 0 && (
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-7">
                <h2 className="font-display text-xl font-bold text-[var(--theme-heading)] mb-4">Participation requests</h2>
                <div className="space-y-3">{requests.map((request) => <div key={request.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[var(--theme-surface-subtle)]"><div><p className="text-sm font-semibold text-[var(--theme-heading)]">{request.participantName}</p><p className="text-xs text-[var(--theme-secondary)] mt-1">{request.participantEmail}</p></div><div className="flex gap-2"><button type="button" onClick={() => showResult(updateBookingStatus(request.id, 'Accepted'), 'Request accepted')} className="px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--theme-success)] text-white">Accept</button><button type="button" onClick={() => showResult(updateBookingStatus(request.id, 'Rejected'), 'Request declined')} className="px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--theme-surface)] border border-[var(--theme-border)] text-[var(--theme-text-body)]">Decline</button></div></div>)}</div>
              </section>
            )}

            {session.status === 'Completed' && (
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6 sm:p-7">
                <div className="flex items-center justify-between mb-5"><div><h2 className="font-display text-xl font-bold text-[var(--theme-heading)]">Feedback</h2><p className="text-sm text-[var(--theme-secondary)] mt-1">Average rating: {averageRating} · {feedback.length} {feedback.length === 1 ? 'review' : 'reviews'}</p></div><Star className="w-5 h-5 text-amber-400" /></div>
                {!isHost && booking?.status === 'Accepted' && !feedback.some((item) => item.participantId === user.id) && (
                  <form onSubmit={submitReview} className="p-4 rounded-2xl bg-[var(--theme-surface-subtle)] mb-5 space-y-3">
                    <label className="block text-sm font-medium text-[var(--theme-text-body)]">Your rating<select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="block mt-1.5 w-full sm:w-48 px-3 py-2 rounded-lg border border-[var(--theme-border-input)] bg-[var(--theme-surface)] text-[var(--theme-text)]"><option value={5}>5 · Excellent</option><option value={4}>4 · Great</option><option value={3}>3 · Good</option><option value={2}>2 · Fair</option><option value={1}>1 · Needs work</option></select></label>
                    <label className="block text-sm font-medium text-[var(--theme-text-body)]">Review <textarea maxLength={500} rows={3} value={review} onChange={(event) => setReview(event.target.value)} className="block mt-1.5 w-full px-3 py-2.5 rounded-lg border border-[var(--theme-border-input)] bg-[var(--theme-surface)] text-[var(--theme-text)]" placeholder="What was useful about this practice?" /></label>
                    <button disabled={feedbackBusy} className="px-4 py-2.5 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-sm font-semibold disabled:opacity-60">{feedbackBusy ? 'Saving…' : 'Submit feedback'}</button>
                  </form>
                )}
                {feedback.length ? <div className="space-y-3">{feedback.map((item) => <article key={item.id} className="p-4 rounded-xl border border-[var(--theme-border)]"><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-[var(--theme-heading)]">{item.participantName}</p><span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-500"><Star className="w-4 h-4 fill-current" />{item.rating}/5</span></div>{item.review && <p className="text-sm text-[var(--theme-text-body)] mt-2">{item.review}</p>}</article>)}</div> : <p className="text-sm text-[var(--theme-secondary)]">No feedback yet.</p>}
              </section>
            )}
          </main>

          <aside className="space-y-5">
            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <Avatar name={session.hostName} initials={rosterInitials(session.hostName)} size="md" />
                <div className="min-w-0"><p className="text-xs text-[var(--theme-secondary)]">Session host</p><h2 className="type-card-title font-display font-bold text-[var(--theme-heading)]">{session.hostName}{isHost ? ' (you)' : ''}</h2><p className="text-xs text-[var(--theme-secondary)] mt-0.5">{session.hostRole}</p></div>
              </div>
              <div className="flex items-center gap-2 text-sm mt-5"><Star className={`w-4 h-4 ${feedback.length ? 'fill-amber-400 text-amber-400' : 'text-[var(--theme-secondary-muted)]'}`} /><span className="font-semibold text-[var(--theme-heading)]">{averageRating}</span><span className="text-[var(--theme-secondary)]">({feedback.length} ratings)</span></div>
              <div className="mt-5 space-y-2">
                {canEnterRoom && <Link to={`/practice-sessions/${session.id}/room`} className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm font-semibold"><MessageSquare className="w-4 h-4" /> Open practice room</Link>}
                {canRequest && <button type="button" onClick={() => showResult(requestBooking(session.id), 'Participation request sent')} className="w-full px-4 py-3 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm font-semibold">Request to participate</button>}
                {booking && <div className="p-3 rounded-xl bg-[var(--theme-surface-subtle)] text-center"><p className="text-xs text-[var(--theme-secondary)]">Your booking status</p><p className="text-sm font-bold text-[var(--theme-heading)] mt-1">{booking.status}</p>{['Pending', 'Accepted'].includes(booking.status) && <button type="button" onClick={() => showResult(cancelBooking(booking.id), 'Booking cancelled')} className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline">Cancel booking</button>}</div>}
                {isHost && session.status === 'Scheduled' && <button type="button" onClick={() => showResult(cancelSession(session.id), 'Session cancelled')} className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold border border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/30">Cancel session</button>}
                {session.status === 'Scheduled' && !isHost && !canRequest && !booking && <p className="text-center text-sm text-[var(--theme-secondary)]">{available === 0 ? 'This session is full.' : 'This session has already started.'}</p>}
                {session.status === 'Cancelled' && <p className="text-center text-sm text-[var(--theme-secondary)]">This session has been cancelled.</p>}
                {session.status === 'Completed' && <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[var(--theme-success-ink)]"><CheckCircle2 className="w-4 h-4" /> Session completed</div>}
              </div>
            </section>
            <section className="rounded-3xl p-6 bg-[var(--theme-cta-bg)] text-[var(--theme-cta-text)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--theme-cta-body)]">Practice together</p>
              <h3 className="font-display text-lg font-bold mt-2">Small steps become real progress.</h3>
              <Link to="/practice-sessions" className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-[var(--theme-cta-text)] hover:underline">Explore other sessions <ArrowLeft className="w-4 h-4 rotate-180" /></Link>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};
