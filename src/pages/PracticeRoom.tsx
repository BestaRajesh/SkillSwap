import React, { FormEvent, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, CheckCircle2, Clock3, ExternalLink, MapPin, MessageCircle, MonitorPlay, Plus, Send, Users } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { useApp } from '../context/AppContext';
import { usePractice } from '../context/PracticeContext';

const fieldClass = 'w-full px-3 py-2.5 text-sm rounded-xl border border-[var(--theme-border-input)] bg-[var(--theme-surface)] text-[var(--theme-text)] placeholder:text-[var(--theme-secondary-muted)] focus:border-[var(--theme-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/15';

export const PracticeRoom: React.FC = () => {
  const { sessionId } = useParams();
  const { user, pushToast } = useApp();
  const {
    data,
    sendMessage,
    addResource,
    addChallenge,
    completeChallenge,
    completeSession,
  } = usePractice();
  const [messageText, setMessageText] = useState('');
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeDescription, setChallengeDescription] = useState('');
  const [sending, setSending] = useState(false);

  const session = data.sessions.find((item) => item.id === sessionId);
  const participants = data.participants.filter((item) => item.sessionId === sessionId);
  const canAccess = participants.some((item) => item.userId === user.id);
  const messages = useMemo(() => data.messages.filter((item) => item.sessionId === sessionId), [data.messages, sessionId]);
  const resources = data.resources.filter((item) => item.sessionId === sessionId);
  const challenges = data.challenges.filter((item) => item.sessionId === sessionId);

  if (!session) return <Navigate to="/practice-sessions" replace />;
  if (!canAccess) return <Navigate to={`/practice-sessions/${session.id}`} replace />;

  const notify = (result: { ok: boolean; error?: string }, success: string) => {
    pushToast(result.ok
      ? { type: 'success', title: success }
      : { type: 'error', title: 'Could not complete this action', message: result.error });
  };

  const handleMessage = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    await Promise.resolve();
    const result = sendMessage(session.id, messageText);
    setSending(false);
    notify(result, 'Message sent');
    if (result.ok) setMessageText('');
  };

  const handleResource = (event: FormEvent) => {
    event.preventDefault();
    const result = addResource(session.id, resourceTitle, resourceUrl);
    notify(result, 'Resource shared');
    if (result.ok) {
      setResourceTitle('');
      setResourceUrl('');
    }
  };

  const handleChallenge = (event: FormEvent) => {
    event.preventDefault();
    const result = addChallenge(session.id, challengeTitle, challengeDescription);
    notify(result, 'Challenge added');
    if (result.ok) {
      setChallengeTitle('');
      setChallengeDescription('');
    }
  };

  const host = session.hostId === user.id;
  const endTime = new Date(session.dateTime).getTime() + session.durationMinutes * 60_000;
  const canComplete = host && session.status === 'Scheduled' && endTime <= Date.now();
  const initials = (name: string) => name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="py-7 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to={`/practice-sessions/${session.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--theme-secondary)] hover:text-[var(--theme-primary)] mb-5"><ArrowLeft className="w-4 h-4" /> Session details</Link>
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl p-6 sm:p-8 bg-[var(--theme-cta-bg)] text-[var(--theme-cta-text)] mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[var(--theme-cta-body)]">SkillSwap practice room · {session.status}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-2">{session.title}</h1>
            <p className="text-sm text-[var(--theme-cta-body)] mt-2">{session.skillName} · {new Date(session.dateTime).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · {session.durationMinutes} min</p>
          </div>
          {session.status === 'Scheduled' && (
            <button type="button" disabled={!canComplete} onClick={() => notify(completeSession(session.id), 'Session marked completed')} title={!canComplete ? 'Available to the host after the scheduled end time' : undefined} className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-[var(--theme-heading)] text-sm font-semibold hover:bg-white/90 disabled:opacity-50">
              <CheckCircle2 className="w-4 h-4" /> {canComplete ? 'Complete session' : 'Complete after session'}
            </button>
          )}
        </header>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <main className="lg:col-span-8 space-y-6">
            <section className="grid sm:grid-cols-2 gap-4">
              <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--theme-secondary)]"><BookOpen className="w-4 h-4 text-[var(--theme-primary)]" /> Session focus</div>
                <p className="text-sm text-[var(--theme-text-body)] leading-relaxed mt-3">{session.description}</p>
              </div>
              <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--theme-secondary)]">{session.meetingMode === 'Online' ? <MonitorPlay className="w-4 h-4 text-[var(--theme-primary)]" /> : <MapPin className="w-4 h-4 text-[var(--theme-primary)]" />} Meeting details</div>
                <p className="text-sm text-[var(--theme-text-body)] mt-3 break-words">{session.meetingMode === 'In Person' ? session.meetingDetails : 'Join the session using the meeting link.'}</p>
                {session.meetingMode === 'Online' && /^https?:\/\//i.test(session.meetingDetails) && <a href={session.meetingDetails} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-3 text-sm font-semibold text-[var(--theme-primary)] hover:underline">Open meeting <ExternalLink className="w-4 h-4" /></a>}
                {session.meetingMode === 'Online' && !/^https?:\/\//i.test(session.meetingDetails) && <p className="text-xs text-[var(--theme-secondary)] mt-2">The host has not added a meeting link yet.</p>}
              </div>
            </section>

            <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--theme-divider)]"><div><h2 className="type-card-title font-display font-bold text-[var(--theme-heading)]">Group chat</h2><p className="text-xs text-[var(--theme-secondary)] mt-0.5">Messages are shared with this session’s participants.</p></div><MessageCircle className="w-5 h-5 text-[var(--theme-primary)]" /></div>
              <div className="h-72 overflow-y-auto p-5 space-y-4" aria-live="polite">
                {messages.length ? messages.map((message) => <article key={message.id} className={`max-w-[88%] ${message.senderId === user.id ? 'ml-auto' : ''}`}>
                  <p className={`text-[11px] font-semibold mb-1 ${message.senderId === user.id ? 'text-right text-[var(--theme-primary)]' : 'text-[var(--theme-secondary)]'}`}>{message.senderId === user.id ? 'You' : message.senderName} · {new Date(message.createdAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</p>
                  <p className={`text-sm leading-relaxed px-3.5 py-2.5 rounded-2xl ${message.senderId === user.id ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] rounded-br-sm' : 'bg-[var(--theme-surface-muted)] text-[var(--theme-text)] rounded-bl-sm'}`}>{message.body}</p>
                </article>) : <div className="h-full flex flex-col items-center justify-center text-center"><MessageCircle className="w-8 h-8 text-[var(--theme-border-strong)]" /><p className="text-sm font-semibold text-[var(--theme-heading)] mt-3">Start the conversation</p><p className="text-xs text-[var(--theme-secondary)] mt-1">Say hello or share what you hope to practice.</p></div>}
              </div>
              <form onSubmit={handleMessage} className="flex gap-2 p-4 border-t border-[var(--theme-divider)]">
                <input aria-label="Chat message" required maxLength={1000} value={messageText} onChange={(event) => setMessageText(event.target.value)} className={fieldClass} placeholder="Write a message…" />
                <button disabled={sending || !messageText.trim()} className="inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-sm font-semibold disabled:opacity-50"><Send className="w-4 h-4" /><span className="hidden sm:inline">{sending ? 'Sending…' : 'Send'}</span></button>
              </form>
            </section>

            <div className="grid md:grid-cols-2 gap-6">
              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3 mb-4"><div><h2 className="type-card-title font-display font-bold text-[var(--theme-heading)]">Shared resources</h2><p className="text-xs text-[var(--theme-secondary)] mt-1">Links and references for this session.</p></div><BookOpen className="w-5 h-5 text-[var(--theme-primary)]" /></div>
                <form onSubmit={handleResource} className="space-y-2.5 mb-4">
                  <input required maxLength={100} aria-label="Resource title" value={resourceTitle} onChange={(event) => setResourceTitle(event.target.value)} className={fieldClass} placeholder="Resource title" />
                  <div className="flex gap-2"><input required type="url" aria-label="Resource URL" value={resourceUrl} onChange={(event) => setResourceUrl(event.target.value)} className={fieldClass} placeholder="https://…" /><button aria-label="Add resource" className="w-11 shrink-0 flex items-center justify-center rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)]"><Plus className="w-4 h-4" /></button></div>
                </form>
                <ul className="space-y-2">{resources.length ? resources.map((resource) => <li key={resource.id} className="p-3 rounded-xl bg-[var(--theme-surface-subtle)]"><a href={resource.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-2 text-sm font-semibold text-[var(--theme-primary)] hover:underline break-all"><ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />{resource.title}</a><p className="text-xs text-[var(--theme-secondary)] mt-1">Shared by {resource.addedBy}</p></li>) : <li className="text-xs text-[var(--theme-secondary)] py-1">No resources shared yet.</li>}</ul>
              </section>

              <section className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3 mb-4"><div><h2 className="type-card-title font-display font-bold text-[var(--theme-heading)]">Assignments & challenges</h2><p className="text-xs text-[var(--theme-secondary)] mt-1">Make the practice tangible.</p></div><CheckCircle2 className="w-5 h-5 text-[var(--theme-primary)]" /></div>
                <form onSubmit={handleChallenge} className="space-y-2.5 mb-4">
                  <input required maxLength={100} aria-label="Challenge title" value={challengeTitle} onChange={(event) => setChallengeTitle(event.target.value)} className={fieldClass} placeholder="Challenge title" />
                  <textarea required maxLength={500} rows={2} aria-label="Challenge description" value={challengeDescription} onChange={(event) => setChallengeDescription(event.target.value)} className={`${fieldClass} resize-y`} placeholder="Instructions or outcome" />
                  <button className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--theme-primary-soft)] text-[var(--theme-primary-ink)] text-xs font-semibold hover:bg-[var(--theme-primary-soft-hover)]"><Plus className="w-3.5 h-3.5" /> Add challenge</button>
                </form>
                <ul className="space-y-2">{challenges.length ? challenges.map((challenge) => <li key={challenge.id} className="flex items-start gap-3 p-3 rounded-xl bg-[var(--theme-surface-subtle)]"><button type="button" aria-label={challenge.completedAt ? 'Challenge completed' : `Mark ${challenge.title} complete`} disabled={Boolean(challenge.completedAt)} onClick={() => notify(completeChallenge(challenge.id), 'Challenge completed')} className={`w-5 h-5 mt-0.5 shrink-0 rounded-md border flex items-center justify-center ${challenge.completedAt ? 'bg-[var(--theme-success)] border-[var(--theme-success)] text-white' : 'border-[var(--theme-border-strong)] text-transparent hover:border-[var(--theme-primary)]'}`}><Check className="w-3.5 h-3.5" /></button><div><p className={`text-sm font-semibold ${challenge.completedAt ? 'line-through text-[var(--theme-secondary)]' : 'text-[var(--theme-heading)]'}`}>{challenge.title}</p><p className="text-xs leading-relaxed text-[var(--theme-text-body)] mt-1">{challenge.description}</p><p className="text-[11px] text-[var(--theme-secondary)] mt-1">{challenge.completedAt ? 'Completed' : `Added by ${challenge.createdBy}`}</p></div></li>) : <li className="text-xs text-[var(--theme-secondary)] py-1">No challenges added yet.</li>}</ul>
              </section>
            </div>
          </main>

          <aside className="lg:col-span-4 bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4"><div><h2 className="type-card-title font-display font-bold text-[var(--theme-heading)]">Participant list</h2><p className="text-xs text-[var(--theme-secondary)] mt-1">{participants.length} in the room</p></div><Users className="w-5 h-5 text-[var(--theme-primary)]" /></div>
            <ul className="space-y-3">{participants.map((participant) => <li key={participant.id} className="flex items-center gap-3">
              <Avatar name={participant.name} initials={initials(participant.name)} size="sm" />
              <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-[var(--theme-heading)] truncate">{participant.name}{participant.userId === user.id ? ' (you)' : ''}</p><p className="text-xs text-[var(--theme-secondary)]">{participant.role}</p></div>
              {participant.role === 'Host' ? <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-[var(--theme-primary-soft)] text-[var(--theme-primary-ink)]">Host</span> : <span className="w-2 h-2 rounded-full bg-[var(--theme-success)]" title="Accepted participant" />}
            </li>)}</ul>
            <div className="mt-5 pt-4 border-t border-[var(--theme-divider)] flex items-center gap-2 text-xs text-[var(--theme-secondary)]"><Clock3 className="w-4 h-4 shrink-0" />Scheduled for {new Date(session.dateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {session.durationMinutes} min</div>
            {session.status === 'Completed' && <p className="mt-4 text-sm font-semibold text-[var(--theme-success-ink)] flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />This session is complete</p>}
          </aside>
        </div>
      </div>
    </div>
  );
};
