import { LearningRequest, SkillOfferSubmission } from '../types';

/**
 * Backend-ready API service abstraction.
 *
 * When VITE_API_BASE_URL is configured (e.g. Node/Express + PostgreSQL or Supabase),
 * these methods can dispatch live REST requests. Without a configured backend,
 * IS_DEMO_MODE is true and all persistence is handled transparently in LocalStorage.
 */
export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) || '',
  get isDemoMode(): boolean {
    return !this.baseUrl;
  },
};

export interface ApiResponse<T> {
  data: T;
  source: 'local-demo' | 'remote-api';
}

export async function submitSkillOffer(
  payload: SkillOfferSubmission
): Promise<ApiResponse<SkillOfferSubmission>> {
  if (API_CONFIG.isDemoMode) {
    // Realistic brief pause for interactive loading feedback in Demo Mode
    await new Promise((resolve) => setTimeout(resolve, 650));
    return { data: payload, source: 'local-demo' };
  }

  const res = await fetch(`${API_CONFIG.baseUrl}/api/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to submit skill offer to server.');
  }
  const data = (await res.json()) as SkillOfferSubmission;
  return { data, source: 'remote-api' };
}

export async function createLearningRequest(
  payload: LearningRequest
): Promise<ApiResponse<LearningRequest>> {
  if (API_CONFIG.isDemoMode) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return { data: payload, source: 'local-demo' };
  }

  const res = await fetch(`${API_CONFIG.baseUrl}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to send learning request to server.');
  }
  const data = (await res.json()) as LearningRequest;
  return { data, source: 'remote-api' };
}
