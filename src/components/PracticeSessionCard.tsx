import React from 'react';
import { ArrowRight, CalendarDays, Clock3, MapPin, MonitorPlay, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PracticeBooking, PracticeFeedback, PracticeSession } from '../types/practice';

interface PracticeSessionCardProps {
  session: PracticeSession;
  bookings: PracticeBooking[];
  feedback: PracticeFeedback[];
  currentUserId: string;
}

export const PracticeSessionCard: React.FC<PracticeSessionCardProps> = ({
  session,
  bookings,
  feedback,
  currentUserId,
}) => {
  const accepted = bookings.filter((booking) => booking.status === 'Accepted').length;
  const available = Math.max(0, session.maxParticipants - accepted);
  const ratings = feedback.filter((item) => item.sessionId === session.id);
  const averageRating = ratings.length
    ? (ratings.reduce((sum, item) => sum + item.rating, 0) / ratings.length).toFixed(1)
    : null;
  const date = new Date(session.dateTime);
  const ownsSession = session.hostId === currentUserId;

  return (
    <article className="group flex flex-col bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5 sm:p-6 shadow-[var(--theme-shadow-sm)] hover:shadow-[var(--theme-shadow-md)] hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--theme-primary-soft)] text-[var(--theme-primary-ink)]">
          {session.category}
        </span>
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${available ? 'text-[var(--theme-success-ink)]' : 'text-[var(--theme-secondary)]'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${available ? 'bg-[var(--theme-success)]' : 'bg-[var(--theme-secondary-muted)]'}`} />
          {session.status !== 'Scheduled' ? session.status : available ? `${available} ${available === 1 ? 'spot' : 'spots'} left` : 'Full'}
        </span>
      </div>
      <h2 className="type-card-title font-display text-lg font-bold text-[var(--theme-heading)] mt-4 leading-snug">
        <Link to={`/practice-sessions/${session.id}`} className="hover:text-[var(--theme-primary)] transition-colors">
          {session.title}
        </Link>
      </h2>
      <p className="text-sm text-[var(--theme-text-body)] mt-1">{session.skillName} <span className="mx-1.5 text-[var(--theme-secondary-muted)]">·</span> {session.difficulty}</p>
      <p className="text-sm text-[var(--theme-secondary)] leading-relaxed mt-3 line-clamp-2">{session.description}</p>

      <div className="grid grid-cols-2 gap-y-3 gap-x-2 mt-5 text-xs text-[var(--theme-text-body)]">
        <span className="inline-flex items-center gap-2"><CalendarDays className="w-4 h-4 text-[var(--theme-primary)]" />{date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
        <span className="inline-flex items-center gap-2"><Clock3 className="w-4 h-4 text-[var(--theme-primary)]" />{session.durationMinutes} min</span>
        <span className="inline-flex items-center gap-2"><Users className="w-4 h-4 text-[var(--theme-primary)]" />{accepted}/{session.maxParticipants} participants</span>
        <span className="inline-flex items-center gap-2">{session.meetingMode === 'Online' ? <MonitorPlay className="w-4 h-4 text-[var(--theme-primary)]" /> : <MapPin className="w-4 h-4 text-[var(--theme-primary)]" />}{session.meetingMode}</span>
      </div>

      <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[var(--theme-divider)] mt-5">
        <div className="min-w-0">
          <p className="text-xs text-[var(--theme-secondary)]">Hosted by</p>
          <p className="text-sm font-semibold text-[var(--theme-heading)] truncate">{session.hostName}{ownsSession ? ' · You' : ''}</p>
        </div>
        <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-heading)] shrink-0" aria-label={averageRating ? `${averageRating} out of 5 stars` : 'No ratings yet'}>
          <Star className={`w-4 h-4 ${averageRating ? 'fill-amber-400 text-amber-400' : 'text-[var(--theme-secondary-muted)]'}`} />
          {averageRating ?? 'New'}{averageRating && <span className="text-xs font-normal text-[var(--theme-secondary)]">({ratings.length})</span>}
        </div>
      </div>
      <Link to={`/practice-sessions/${session.id}`} className="inline-flex items-center justify-center gap-2 mt-4 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--theme-primary)] bg-[var(--theme-primary-soft)] hover:bg-[var(--theme-primary-soft-hover)] transition-colors">
        View session <ArrowRight className="w-4 h-4" />
      </Link>
    </article>
  );
};
