import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DemoUser,
  LearningProgressItem,
  LearningRequest,
  LearningSession,
  RequestStatus,
  SkillOfferSubmission,
  StudentProfile,
  ToastItem,
  UserSettings,
} from '../types';
import {
  INITIAL_DEMO_USER,
  INITIAL_PROGRESS,
  INITIAL_REQUESTS,
  INITIAL_SESSIONS,
  STUDENT_PROFILES,
} from '../data/profiles';
import { readFromStorage, STORAGE_KEYS, writeToStorage } from '../utils/storage';

interface AppContextValue {
  // User & Demo Auth
  user: DemoUser;
  loginDemo: (email: string, fullName?: string) => void;
  signupDemo: (fullName: string, email: string) => void;
  logoutDemo: () => void;
  updateUserProfile: (patch: Partial<DemoUser>) => void;

  // Favorites
  savedSkillIds: string[];
  toggleSaveSkill: (skillId: string, skillName: string) => void;
  isSkillSaved: (skillId: string) => boolean;

  savedProfileIds: string[];
  toggleSaveProfile: (profileId: string, name: string) => void;
  isProfileSaved: (profileId: string) => boolean;

  // Learning Requests
  requests: LearningRequest[];
  sendLearningRequest: (req: Omit<LearningRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'direction'>) => void;
  updateRequestStatus: (requestId: string, status: RequestStatus) => void;

  // Skill Offers
  offers: SkillOfferSubmission[];
  addSkillOffer: (offer: SkillOfferSubmission) => { duplicate: boolean };

  // Learning Progress & Sessions
  progressItems: LearningProgressItem[];
  incrementProgressSession: (id: string) => void;
  sessions: LearningSession[];

  // Settings
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;

  // Shared Directory
  profiles: StudentProfile[];

  // Modals
  activeProfileModal: StudentProfile | null;
  openProfileModal: (profile: StudentProfile) => void;
  closeProfileModal: () => void;

  activeRequestModal: { partner: StudentProfile; suggestedLearn?: string; suggestedTeach?: string } | null;
  openRequestModal: (partner: StudentProfile, suggestedLearn?: string, suggestedTeach?: string) => void;
  closeRequestModal: () => void;

  // Toasts
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_SETTINGS: UserSettings = {
  emailNotifications: true,
  matchAlerts: true,
  publicProfile: true,
  preferredMode: 'Online',
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<DemoUser>(() =>
    readFromStorage<DemoUser>(STORAGE_KEYS.USER, INITIAL_DEMO_USER)
  );
  const [savedSkillIds, setSavedSkillIds] = useState<string[]>(() =>
    readFromStorage<string[]>(STORAGE_KEYS.SAVED_SKILLS, ['sk-python', 'sk-web-dev'])
  );
  const [savedProfileIds, setSavedProfileIds] = useState<string[]>(() =>
    readFromStorage<string[]>(STORAGE_KEYS.SAVED_PROFILES, ['p-priya'])
  );
  const [requests, setRequests] = useState<LearningRequest[]>(() =>
    readFromStorage<LearningRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS)
  );
  const [offers, setOffers] = useState<SkillOfferSubmission[]>(() =>
    readFromStorage<SkillOfferSubmission[]>(STORAGE_KEYS.OFFERS, [])
  );
  const [progressItems, setProgressItems] = useState<LearningProgressItem[]>(() =>
    readFromStorage<LearningProgressItem[]>(STORAGE_KEYS.PROGRESS, INITIAL_PROGRESS)
  );
  const [settings, setSettings] = useState<UserSettings>(() =>
    readFromStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  );

  const [sessions] = useState<LearningSession[]>(INITIAL_SESSIONS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeProfileModal, setActiveProfileModal] = useState<StudentProfile | null>(null);
  const [activeRequestModal, setActiveRequestModal] = useState<{
    partner: StudentProfile;
    suggestedLearn?: string;
    suggestedTeach?: string;
  } | null>(null);

  // Persist slices to LocalStorage
  useEffect(() => writeToStorage(STORAGE_KEYS.USER, user), [user]);
  useEffect(() => writeToStorage(STORAGE_KEYS.SAVED_SKILLS, savedSkillIds), [savedSkillIds]);
  useEffect(() => writeToStorage(STORAGE_KEYS.SAVED_PROFILES, savedProfileIds), [savedProfileIds]);
  useEffect(() => writeToStorage(STORAGE_KEYS.REQUESTS, requests), [requests]);
  useEffect(() => writeToStorage(STORAGE_KEYS.OFFERS, offers), [offers]);
  useEffect(() => writeToStorage(STORAGE_KEYS.PROGRESS, progressItems), [progressItems]);
  useEffect(() => writeToStorage(STORAGE_KEYS.SETTINGS, settings), [settings]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const loginDemo = useCallback(
    (email: string, fullName?: string) => {
      setUser((prev) => ({
        ...prev,
        email: email.trim(),
        fullName: fullName?.trim() || (email.includes('alex') ? 'Alex Morgan' : prev.fullName),
        isDemoAuthenticated: true,
      }));
      pushToast({
        type: 'success',
        title: 'Signed in (Demo Mode)',
        message: 'Your session and preferences are saved locally in this browser.',
      });
    },
    [pushToast]
  );

  const signupDemo = useCallback(
    (fullName: string, email: string) => {
      setUser((prev) => ({
        ...prev,
        fullName: fullName.trim(),
        email: email.trim(),
        isDemoAuthenticated: true,
      }));
      pushToast({
        type: 'success',
        title: 'Welcome to SkillSwap',
        message: 'Demo account created locally. Explore matches and customize your skills.',
      });
    },
    [pushToast]
  );

  const logoutDemo = useCallback(() => {
    setUser((prev) => ({ ...prev, isDemoAuthenticated: false }));
    pushToast({
      type: 'info',
      title: 'Signed out',
      message: 'Your saved demo data remains available in LocalStorage.',
    });
  }, [pushToast]);

  const updateUserProfile = useCallback(
    (patch: Partial<DemoUser>) => {
      setUser((prev) => ({ ...prev, ...patch }));
      pushToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Changes are saved locally in Demo Mode.',
      });
    },
    [pushToast]
  );

  const toggleSaveSkill = useCallback(
    (skillId: string, skillName: string) => {
      setSavedSkillIds((prev) => {
        const exists = prev.includes(skillId);
        const next = exists ? prev.filter((id) => id !== skillId) : [...prev, skillId];
        pushToast({
          type: exists ? 'info' : 'success',
          title: exists ? 'Removed from saved skills' : 'Skill saved',
          message: exists ? `${skillName} removed from your list.` : `${skillName} added to your saved skills.`,
        });
        return next;
      });
    },
    [pushToast]
  );

  const isSkillSaved = useCallback((skillId: string) => savedSkillIds.includes(skillId), [savedSkillIds]);

  const toggleSaveProfile = useCallback(
    (profileId: string, name: string) => {
      setSavedProfileIds((prev) => {
        const exists = prev.includes(profileId);
        const next = exists ? prev.filter((id) => id !== profileId) : [...prev, profileId];
        pushToast({
          type: exists ? 'info' : 'success',
          title: exists ? 'Partner removed' : 'Partner saved',
          message: exists ? `${name} removed from saved partners.` : `${name} saved for quick outreach.`,
        });
        return next;
      });
    },
    [pushToast]
  );

  const isProfileSaved = useCallback((profileId: string) => savedProfileIds.includes(profileId), [savedProfileIds]);

  const sendLearningRequest = useCallback(
    (req: Omit<LearningRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'direction'>) => {
      const now = new Date().toISOString();
      const newReq: LearningRequest = {
        ...req,
        id: `req-${Date.now()}`,
        direction: 'outgoing',
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      };
      setRequests((prev) => [newReq, ...prev]);
      pushToast({
        type: 'success',
        title: 'Learning request sent',
        message: `Sent to ${req.partnerName} (stored locally in Demo Mode).`,
      });
    },
    [pushToast]
  );

  const updateRequestStatus = useCallback(
    (requestId: string, status: RequestStatus) => {
      setRequests((prev) =>
        prev.map((item) =>
          item.id === requestId ? { ...item, status, updatedAt: new Date().toISOString() } : item
        )
      );
      pushToast({
        type: status === 'Declined' ? 'info' : 'success',
        title: `Request marked as ${status}`,
        message: 'Status updated in your local Demo Dashboard.',
      });
    },
    [pushToast]
  );

  const addSkillOffer = useCallback(
    (offer: SkillOfferSubmission) => {
      const duplicate = offers.some(
        (existing) =>
          existing.email.toLowerCase() === offer.email.toLowerCase() &&
          existing.skillToTeach.toLowerCase() === offer.skillToTeach.toLowerCase()
      );
      if (duplicate) {
        return { duplicate: true };
      }
      setOffers((prev) => [offer, ...prev]);
      // Reflect newly offered skill inside the demo user's profile list as well
      setUser((prev) => ({
        ...prev,
        canTeach: prev.canTeach.some((s) => s.toLowerCase() === offer.skillToTeach.toLowerCase())
          ? prev.canTeach
          : [...prev.canTeach, offer.skillToTeach],
        wantsToLearn: prev.wantsToLearn.some((s) => s.toLowerCase() === offer.skillToLearn.toLowerCase())
          ? prev.wantsToLearn
          : [...prev.wantsToLearn, offer.skillToLearn],
      }));
      return { duplicate: false };
    },
    [offers]
  );

  const incrementProgressSession = useCallback(
    (id: string) => {
      setProgressItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextCompleted = Math.min(item.totalSessions, item.completedSessions + 1);
          return { ...item, completedSessions: nextCompleted };
        })
      );
      pushToast({
        type: 'success',
        title: 'Session logged',
        message: 'Your learning progress has been updated.',
      });
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      pushToast({
        type: 'success',
        title: 'Preferences saved',
        message: 'Settings persisted locally.',
      });
    },
    [pushToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      loginDemo,
      signupDemo,
      logoutDemo,
      updateUserProfile,
      savedSkillIds,
      toggleSaveSkill,
      isSkillSaved,
      savedProfileIds,
      toggleSaveProfile,
      isProfileSaved,
      requests,
      sendLearningRequest,
      updateRequestStatus,
      offers,
      addSkillOffer,
      progressItems,
      incrementProgressSession,
      sessions,
      settings,
      updateSettings,
      profiles: STUDENT_PROFILES,
      activeProfileModal,
      openProfileModal: (p) => setActiveProfileModal(p),
      closeProfileModal: () => setActiveProfileModal(null),
      activeRequestModal,
      openRequestModal: (partner, suggestedLearn, suggestedTeach) =>
        setActiveRequestModal({ partner, suggestedLearn, suggestedTeach }),
      closeRequestModal: () => setActiveRequestModal(null),
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      user,
      loginDemo,
      signupDemo,
      logoutDemo,
      updateUserProfile,
      savedSkillIds,
      toggleSaveSkill,
      isSkillSaved,
      savedProfileIds,
      toggleSaveProfile,
      isProfileSaved,
      requests,
      sendLearningRequest,
      updateRequestStatus,
      offers,
      addSkillOffer,
      progressItems,
      incrementProgressSession,
      sessions,
      settings,
      updateSettings,
      activeProfileModal,
      activeRequestModal,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
