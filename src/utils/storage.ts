export function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function removeFromStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore gracefully
  }
}

export const STORAGE_KEYS = {
  USER: 'skillswap_demo_user_v1',
  SAVED_SKILLS: 'skillswap_saved_skills_v1',
  SAVED_PROFILES: 'skillswap_saved_profiles_v1',
  REQUESTS: 'skillswap_learning_requests_v1',
  OFFERS: 'skillswap_skill_offers_v1',
  PROGRESS: 'skillswap_learning_progress_v1',
  SETTINGS: 'skillswap_settings_v1',
  PASSWORD_RESET: 'skillswap_demo_reset_v1',
} as const;
