import { DifficultyLevel } from './index';

export type PracticeCategory =
  | 'One-to-One Practice'
  | 'Group Practice'
  | 'Peer Teaching'
  | 'Challenge-Based Practice';

export type PracticeBookingStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Cancelled';
export type PracticeSessionStatus = 'Scheduled' | 'Completed' | 'Cancelled';
export type PracticeMeetingMode = 'Online' | 'In Person';

export interface PracticeSession {
  id: string;
  title: string;
  skillId: string;
  skillName: string;
  description: string;
  category: PracticeCategory;
  dateTime: string;
  durationMinutes: number;
  maxParticipants: number;
  difficulty: DifficultyLevel;
  meetingMode: PracticeMeetingMode;
  meetingDetails: string;
  hostId: string;
  hostName: string;
  hostRole: string;
  createdAt: string;
  status: PracticeSessionStatus;
}

export interface PracticeBooking {
  id: string;
  sessionId: string;
  participantId: string;
  participantName: string;
  participantEmail: string;
  status: PracticeBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PracticeParticipant {
  id: string;
  sessionId: string;
  userId: string;
  name: string;
  role: 'Host' | 'Participant';
  joinedAt: string;
}

export interface PracticeMessage {
  id: string;
  sessionId: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
}

export interface PracticeResource {
  id: string;
  sessionId: string;
  title: string;
  url: string;
  addedBy: string;
  createdAt: string;
}

export interface PracticeChallenge {
  id: string;
  sessionId: string;
  title: string;
  description: string;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

export interface PracticeFeedback {
  id: string;
  sessionId: string;
  participantId: string;
  participantName: string;
  rating: number;
  review: string;
  createdAt: string;
}

export interface PracticeActivity {
  id: string;
  userId: string;
  sessionId: string;
  description: string;
  createdAt: string;
}

export interface PracticeData {
  sessions: PracticeSession[];
  bookings: PracticeBooking[];
  participants: PracticeParticipant[];
  messages: PracticeMessage[];
  resources: PracticeResource[];
  challenges: PracticeChallenge[];
  feedback: PracticeFeedback[];
  activity: PracticeActivity[];
}

export interface CreatePracticeSessionInput {
  title: string;
  skillId: string;
  description: string;
  category: PracticeCategory;
  dateTime: string;
  durationMinutes: number;
  maxParticipants: number;
  difficulty: DifficultyLevel;
  meetingMode: PracticeMeetingMode;
  meetingDetails: string;
}

export type PracticeActionResult = { ok: true } | { ok: false; error: string };
