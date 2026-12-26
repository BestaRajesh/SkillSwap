import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useApp } from './AppContext';
import { SKILLS } from '../data/skills';
import { loadPracticeData, savePracticeData } from '../services/practiceSessions';
import {
  CreatePracticeSessionInput,
  PracticeActionResult,
  PracticeBookingStatus,
  PracticeChallenge,
  PracticeData,
} from '../types/practice';

interface PracticeContextValue {
  data: PracticeData;
  storageError: string | null;
  clearStorageError: () => void;
  createSession: (input: CreatePracticeSessionInput) => PracticeActionResult;
  requestBooking: (sessionId: string) => PracticeActionResult;
  updateBookingStatus: (bookingId: string, status: Extract<PracticeBookingStatus, 'Accepted' | 'Rejected'>) => PracticeActionResult;
  cancelBooking: (bookingId: string) => PracticeActionResult;
  cancelSession: (sessionId: string) => PracticeActionResult;
  completeSession: (sessionId: string) => PracticeActionResult;
  sendMessage: (sessionId: string, body: string) => PracticeActionResult;
  addResource: (sessionId: string, title: string, url: string) => PracticeActionResult;
  addChallenge: (sessionId: string, title: string, description: string) => PracticeActionResult;
  completeChallenge: (challengeId: string) => PracticeActionResult;
  submitFeedback: (sessionId: string, rating: number, review: string) => PracticeActionResult;
}

const PracticeContext = createContext<PracticeContextValue | null>(null);
const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const PracticeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useApp();
  const [initial] = useState(loadPracticeData);
  const [data, setData] = useState(initial.data);
  const [storageError, setStorageError] = useState<string | null>(initial.error ?? null);

  const commit = useCallback((next: PracticeData): PracticeActionResult => {
    if (!savePracticeData(next)) {
      const error = 'Changes could not be saved. Check browser storage settings and try again.';
      setStorageError(error);
      return { ok: false, error };
    }
    setStorageError(null);
    setData(next);
    return { ok: true };
  }, []);

  const addActivity = useCallback((next: PracticeData, sessionId: string, description: string) => {
    next.activity = [
      {
        id: makeId('activity'),
        userId: user.id,
        sessionId,
        description,
        createdAt: new Date().toISOString(),
      },
      ...next.activity,
    ];
  }, [user.id]);

  const createSession = useCallback((input: CreatePracticeSessionInput): PracticeActionResult => {
    const skill = SKILLS.find((item) => item.id === input.skillId);
    if (!input.title.trim() || !input.description.trim()) {
      return { ok: false, error: 'Add a title and description for your session.' };
    }
    if (input.title.trim().length > 90 || input.description.trim().length < 15 || input.description.trim().length > 600) {
      return { ok: false, error: 'Use a title up to 90 characters and a description between 15 and 600 characters.' };
    }
    if (!skill) return { ok: false, error: 'Choose a skill from the SkillSwap directory.' };
    if (!['One-to-One Practice', 'Group Practice', 'Peer Teaching', 'Challenge-Based Practice'].includes(input.category)) {
      return { ok: false, error: 'Choose a valid practice category.' };
    }
    if (!['Beginner', 'Intermediate', 'Advanced'].includes(input.difficulty)) {
      return { ok: false, error: 'Choose a valid difficulty level.' };
    }
    if (!['Online', 'In Person'].includes(input.meetingMode)) {
      return { ok: false, error: 'Choose a valid meeting mode.' };
    }
    const dateTime = new Date(input.dateTime);
    if (Number.isNaN(dateTime.getTime()) || dateTime.getTime() <= Date.now()) {
      return { ok: false, error: 'Choose a date and time in the future.' };
    }
    if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 15 || input.durationMinutes > 240) {
      return { ok: false, error: 'Duration must be between 15 and 240 minutes.' };
    }
    if (!Number.isInteger(input.maxParticipants) || input.maxParticipants < 1 || input.maxParticipants > 50) {
      return { ok: false, error: 'Participant capacity must be between 1 and 50.' };
    }
    const details = input.meetingDetails.trim();
    if (!details) return { ok: false, error: input.meetingMode === 'Online' ? 'Add the meeting URL.' : 'Add the meeting location.' };
    if (input.meetingMode === 'Online') {
      try {
        if (!['http:', 'https:'].includes(new URL(details).protocol)) throw new Error();
      } catch {
        return { ok: false, error: 'Enter a valid http or https meeting URL.' };
      }
    }

    const now = new Date().toISOString();
    const id = makeId('practice');
    const session = {
      ...input,
      id,
      title: input.title.trim(),
      skillName: skill.name,
      description: input.description.trim(),
      meetingDetails: details,
      hostId: user.id,
      hostName: user.fullName,
      hostRole: user.role,
      createdAt: now,
      status: 'Scheduled' as const,
    };
    const next = {
      ...data,
      sessions: [session, ...data.sessions],
      participants: [
        ...data.participants,
        { id: makeId('participant'), sessionId: id, userId: user.id, name: user.fullName, role: 'Host' as const, joinedAt: now },
      ],
    };
    addActivity(next, id, `Hosted “${session.title}”`);
    return commit(next);
  }, [addActivity, commit, data, user.fullName, user.id, user.role]);

  const requestBooking = useCallback((sessionId: string): PracticeActionResult => {
    const session = data.sessions.find((item) => item.id === sessionId);
    if (!session || session.status !== 'Scheduled') return { ok: false, error: 'This session is no longer available.' };
    if (session.hostId === user.id) return { ok: false, error: 'You cannot book your own session.' };
    if (new Date(session.dateTime).getTime() <= Date.now()) return { ok: false, error: 'This session has already started.' };
    const existing = data.bookings.find(
      (item) => item.sessionId === sessionId && item.participantId === user.id && ['Pending', 'Accepted'].includes(item.status)
    );
    if (existing) return { ok: false, error: 'You already have an active booking for this session.' };
    const accepted = data.bookings.filter((item) => item.sessionId === sessionId && item.status === 'Accepted').length;
    if (accepted >= session.maxParticipants) return { ok: false, error: 'This session is full.' };
    const now = new Date().toISOString();
    const next = {
      ...data,
      bookings: [
        {
          id: makeId('booking'),
          sessionId,
          participantId: user.id,
          participantName: user.fullName,
          participantEmail: user.email,
          status: 'Pending' as const,
          createdAt: now,
          updatedAt: now,
        },
        ...data.bookings,
      ],
    };
    addActivity(next, sessionId, `Requested a place in “${session.title}”`);
    return commit(next);
  }, [addActivity, commit, data, user.email, user.fullName, user.id]);

  const updateBookingStatus = useCallback((
    bookingId: string,
    status: Extract<PracticeBookingStatus, 'Accepted' | 'Rejected'>
  ): PracticeActionResult => {
    const booking = data.bookings.find((item) => item.id === bookingId);
    const session = booking && data.sessions.find((item) => item.id === booking.sessionId);
    if (!booking || !session || session.hostId !== user.id || booking.status !== 'Pending') {
      return { ok: false, error: 'This request can no longer be updated.' };
    }
    if (status === 'Accepted') {
      const accepted = data.bookings.filter((item) => item.sessionId === session.id && item.status === 'Accepted').length;
      if (session.status !== 'Scheduled' || new Date(session.dateTime).getTime() <= Date.now() || accepted >= session.maxParticipants) {
        return { ok: false, error: 'The session is full or no longer accepting participants.' };
      }
    }
    const now = new Date().toISOString();
    const next: PracticeData = {
      ...data,
      bookings: data.bookings.map((item) =>
        item.id === bookingId ? { ...item, status, updatedAt: now } : item
      ),
      participants: status === 'Accepted'
        ? [
            ...data.participants.filter((item) => !(item.sessionId === session.id && item.userId === booking.participantId)),
            { id: makeId('participant'), sessionId: session.id, userId: booking.participantId, name: booking.participantName, role: 'Participant', joinedAt: now },
          ]
        : data.participants,
    };
    addActivity(next, session.id, `${status} ${booking.participantName}’s booking for “${session.title}”`);
    return commit(next);
  }, [addActivity, commit, data, user.id]);

  const cancelBooking = useCallback((bookingId: string): PracticeActionResult => {
    const booking = data.bookings.find((item) => item.id === bookingId);
    if (!booking || booking.participantId !== user.id || !['Pending', 'Accepted'].includes(booking.status)) {
      return { ok: false, error: 'This booking cannot be cancelled.' };
    }
    const now = new Date().toISOString();
    const next = {
      ...data,
      bookings: data.bookings.map((item) =>
        item.id === bookingId ? { ...item, status: 'Cancelled' as const, updatedAt: now } : item
      ),
      participants: data.participants.filter(
        (item) => !(item.sessionId === booking.sessionId && item.userId === user.id && item.role === 'Participant')
      ),
    };
    const session = data.sessions.find((item) => item.id === booking.sessionId);
    addActivity(next, booking.sessionId, `Cancelled booking for “${session?.title ?? 'practice session'}”`);
    return commit(next);
  }, [addActivity, commit, data, user.id]);

  const cancelSession = useCallback((sessionId: string): PracticeActionResult => {
    const session = data.sessions.find((item) => item.id === sessionId);
    if (!session || session.hostId !== user.id || session.status !== 'Scheduled') {
      return { ok: false, error: 'This session cannot be cancelled.' };
    }
    const now = new Date().toISOString();
    const next = {
      ...data,
      sessions: data.sessions.map((item) => item.id === sessionId ? { ...item, status: 'Cancelled' as const } : item),
      bookings: data.bookings.map((item) =>
        item.sessionId === sessionId && ['Pending', 'Accepted'].includes(item.status)
          ? { ...item, status: 'Cancelled' as const, updatedAt: now }
          : item
      ),
      participants: data.participants.filter((item) => item.sessionId !== sessionId || item.role === 'Host'),
    };
    addActivity(next, sessionId, `Cancelled “${session.title}”`);
    return commit(next);
  }, [addActivity, commit, data, user.id]);

  const completeSession = useCallback((sessionId: string): PracticeActionResult => {
    const session = data.sessions.find((item) => item.id === sessionId);
    if (!session || session.hostId !== user.id || session.status !== 'Scheduled') {
      return { ok: false, error: 'Only the host can complete a scheduled session.' };
    }
    const endsAt = new Date(session.dateTime).getTime() + session.durationMinutes * 60_000;
    if (endsAt > Date.now()) return { ok: false, error: 'A session can be completed after its scheduled end time.' };
    const next = {
      ...data,
      sessions: data.sessions.map((item) => item.id === sessionId ? { ...item, status: 'Completed' as const } : item),
      bookings: data.bookings.map((item) =>
        item.sessionId === sessionId && item.status === 'Pending'
          ? { ...item, status: 'Rejected' as const, updatedAt: new Date().toISOString() }
          : item
      ),
    };
    addActivity(next, sessionId, `Completed “${session.title}”`);
    return commit(next);
  }, [addActivity, commit, data, user.id]);

  const canAccessRoom = useCallback((sessionId: string) =>
    data.participants.some((item) => item.sessionId === sessionId && item.userId === user.id), [data.participants, user.id]);

  const sendMessage = useCallback((sessionId: string, body: string): PracticeActionResult => {
    const text = body.trim();
    if (!canAccessRoom(sessionId)) return { ok: false, error: 'Only session participants can use the practice room.' };
    if (!text) return { ok: false, error: 'Write a message before sending.' };
    const next = {
      ...data,
      messages: [
        ...data.messages,
        { id: makeId('message'), sessionId, senderId: user.id, senderName: user.fullName, body: text, createdAt: new Date().toISOString() },
      ],
    };
    addActivity(next, sessionId, 'Sent a message in the practice room');
    return commit(next);
  }, [addActivity, canAccessRoom, commit, data, user.fullName, user.id]);

  const addResource = useCallback((sessionId: string, title: string, url: string): PracticeActionResult => {
    if (!canAccessRoom(sessionId)) return { ok: false, error: 'Only session participants can share resources.' };
    if (!title.trim()) return { ok: false, error: 'Give the resource a title.' };
    let normalizedUrl: string;
    try {
      const parsed = new URL(url.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
      normalizedUrl = parsed.toString();
    } catch {
      return { ok: false, error: 'Enter a valid http or https resource link.' };
    }
    const next = {
      ...data,
      resources: [
        ...data.resources,
        { id: makeId('resource'), sessionId, title: title.trim(), url: normalizedUrl, addedBy: user.fullName, createdAt: new Date().toISOString() },
      ],
    };
    addActivity(next, sessionId, `Shared “${title.trim()}” in the practice room`);
    return commit(next);
  }, [addActivity, canAccessRoom, commit, data, user.fullName]);

  const addChallenge = useCallback((sessionId: string, title: string, description: string): PracticeActionResult => {
    if (!canAccessRoom(sessionId)) return { ok: false, error: 'Only session participants can add challenges.' };
    if (!title.trim() || !description.trim()) return { ok: false, error: 'Add a challenge title and instructions.' };
    const challenge: PracticeChallenge = {
      id: makeId('challenge'),
      sessionId,
      title: title.trim(),
      description: description.trim(),
      createdBy: user.fullName,
      createdAt: new Date().toISOString(),
    };
    const next = { ...data, challenges: [...data.challenges, challenge] };
    addActivity(next, sessionId, `Added the challenge “${challenge.title}”`);
    return commit(next);
  }, [addActivity, canAccessRoom, commit, data, user.fullName]);

  const completeChallenge = useCallback((challengeId: string): PracticeActionResult => {
    const challenge = data.challenges.find((item) => item.id === challengeId);
    if (!challenge || challenge.completedAt || !canAccessRoom(challenge.sessionId)) {
      return { ok: false, error: 'This challenge cannot be updated.' };
    }
    const next = {
      ...data,
      challenges: data.challenges.map((item) =>
        item.id === challengeId ? { ...item, completedAt: new Date().toISOString() } : item
      ),
    };
    addActivity(next, challenge.sessionId, `Completed the challenge “${challenge.title}”`);
    return commit(next);
  }, [addActivity, canAccessRoom, commit, data]);

  const submitFeedback = useCallback((sessionId: string, rating: number, review: string): PracticeActionResult => {
    const session = data.sessions.find((item) => item.id === sessionId);
    const booking = data.bookings.find(
      (item) => item.sessionId === sessionId && item.participantId === user.id && item.status === 'Accepted'
    );
    if (!session || session.status !== 'Completed' || !booking) {
      return { ok: false, error: 'Feedback is available after you complete an accepted session.' };
    }
    if (data.feedback.some((item) => item.sessionId === sessionId && item.participantId === user.id)) {
      return { ok: false, error: 'You already submitted feedback for this session.' };
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: 'Choose a rating from 1 to 5.' };
    const next = {
      ...data,
      feedback: [
        ...data.feedback,
        { id: makeId('feedback'), sessionId, participantId: user.id, participantName: user.fullName, rating, review: review.trim(), createdAt: new Date().toISOString() },
      ],
    };
    addActivity(next, sessionId, `Reviewed “${session.title}”`);
    return commit(next);
  }, [addActivity, commit, data, user.fullName, user.id]);

  const value = useMemo<PracticeContextValue>(() => ({
    data,
    storageError,
    clearStorageError: () => setStorageError(null),
    createSession,
    requestBooking,
    updateBookingStatus,
    cancelBooking,
    cancelSession,
    completeSession,
    sendMessage,
    addResource,
    addChallenge,
    completeChallenge,
    submitFeedback,
  }), [
    data, storageError, createSession, requestBooking, updateBookingStatus, cancelBooking,
    cancelSession, completeSession, sendMessage, addResource, addChallenge, completeChallenge, submitFeedback,
  ]);

  return <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>;
};

export function usePractice(): PracticeContextValue {
  const context = useContext(PracticeContext);
  if (!context) throw new Error('usePractice must be used inside PracticeProvider');
  return context;
}
