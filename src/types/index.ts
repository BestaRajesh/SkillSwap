export type SkillCategory = 'Technology' | 'Creative' | 'Professional' | 'Academic';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type LearningMode = 'Online' | 'In Person' | 'Both';

export type AvailabilityType = 'Weekdays' | 'Weekends' | 'Flexible' | 'Evenings and Weekends';

export type RequestStatus = 'Pending' | 'Accepted' | 'Declined' | 'Completed';

export interface RoadmapStep {
  step: number;
  title: string;
  duration: string;
  summary: string;
}

export interface Skill {
  id: string;
  slug: string;
  name: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  description: string;
  fullDescription: string;
  iconName: string;
  mentorsCount: number;
  popularity: number;
  addedAt: string;
  keywords: string[];
  prerequisites: string[];
  whatYouWillLearn: string[];
  roadmap: RoadmapStep[];
  relatedSlugs: string[];
}

export interface StudentProfile {
  id: string;
  name: string;
  role: string;
  location: string;
  avatarUrl?: string;
  initials: string;
  avatarTone: string;
  bio: string;
  canTeach: string[];
  wantsToLearn: string[];
  availability: string;
  learningMode: LearningMode;
  experienceLevel: DifficultyLevel;
  exchangesCompleted: number;
  joinedLabel: string;
  isDemo: true;
}

export interface SkillMatchResult {
  partner: StudentProfile;
  /** Skills the current user can teach that this partner wants to learn */
  userTeachesPartner: string[];
  /** Skills this partner can teach that the current user wants to learn */
  partnerTeachesUser: string[];
  /** True when both directions have at least one overlapping skill */
  isReciprocal: boolean;
  /** Deterministic compatibility score (0–100) derived strictly from overlap */
  compatibilityScore: number;
  matchLabel: 'Perfect Skill Match' | 'Strong Mutual Fit' | 'One-Way Learning Fit' | 'Shared Interest';
}

export interface LearningRequest {
  id: string;
  direction: 'outgoing' | 'incoming';
  partnerId: string;
  partnerName: string;
  skillToLearn: string;
  skillToTeach: string;
  message: string;
  preferredMode: LearningMode;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SkillOfferSubmission {
  id: string;
  fullName: string;
  email: string;
  skillToTeach: string;
  skillToLearn: string;
  category: SkillCategory;
  experienceLevel: DifficultyLevel;
  learningMode: LearningMode;
  availability: 'Weekdays' | 'Weekends' | 'Flexible';
  introduction: string;
  submittedAt: string;
}

export interface LearningSession {
  id: string;
  title: string;
  partnerName: string;
  partnerId: string;
  dateLabel: string;
  timeLabel: string;
  mode: LearningMode;
  topic: string;
  role: 'Teaching' | 'Learning' | 'Mutual Exchange';
}

export interface LearningProgressItem {
  id: string;
  skillName: string;
  category: SkillCategory;
  partnerName: string;
  completedSessions: number;
  totalSessions: number;
  nextMilestone: string;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  location: string;
  bio: string;
  canTeach: string[];
  wantsToLearn: string[];
  availability: string;
  learningMode: LearningMode;
  experienceLevel: DifficultyLevel;
  isDemoAuthenticated: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  exchange: string;
  quote: string;
  avatarUrl?: string;
  initials: string;
  avatarTone: string;
}

export interface CommunityStory {
  id: string;
  title: string;
  participants: string;
  duration: string;
  outcome: string;
  summary: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'error' | 'warning';
  title: string;
  message?: string;
}

export interface UserSettings {
  emailNotifications: boolean;
  matchAlerts: boolean;
  publicProfile: boolean;
  preferredMode: LearningMode;
}
