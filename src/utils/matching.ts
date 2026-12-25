import { SkillMatchResult, StudentProfile } from '../types';

function normalizeSkill(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Computes exact, deterministic skill overlap between a learner's profile
 * (canTeach / wantsToLearn) and a candidate partner profile.
 * Zero random numbers are used.
 */
export function computeSkillMatch(
  userCanTeach: string[],
  userWantsToLearn: string[],
  partner: StudentProfile
): SkillMatchResult {
  const userTeachNorm = new Set(userCanTeach.map(normalizeSkill));
  const userLearnNorm = new Set(userWantsToLearn.map(normalizeSkill));

  // Skills user can teach that partner wants to learn
  const userTeachesPartner = partner.wantsToLearn.filter((skill) =>
    userTeachNorm.has(normalizeSkill(skill))
  );

  // Skills partner can teach that user wants to learn
  const partnerTeachesUser = partner.canTeach.filter((skill) =>
    userLearnNorm.has(normalizeSkill(skill))
  );

  // Any secondary overlap (teaching same things / wanting to learn same things for study groups)
  const sharedInterests = partner.wantsToLearn.filter((skill) =>
    userLearnNorm.has(normalizeSkill(skill))
  );

  const isReciprocal = userTeachesPartner.length > 0 && partnerTeachesUser.length > 0;

  // Deterministic scoring formula based strictly on real overlap counts:
  // - Coverage of user's learning goals (up to 45 pts)
  // - Coverage of partner's learning goals (up to 45 pts)
  // - Shared learning topic bonus for co-study (up to 10 pts)
  const userLearnDenom = Math.max(1, Math.min(userWantsToLearn.length, 2));
  const partnerLearnDenom = Math.max(1, Math.min(partner.wantsToLearn.length, 2));

  const learnScore = Math.min(1, partnerTeachesUser.length / userLearnDenom) * 45;
  const teachScore = Math.min(1, userTeachesPartner.length / partnerLearnDenom) * 45;
  const sharedBonus = Math.min(1, sharedInterests.length / 2) * 10;

  const rawScore = Math.round(learnScore + teachScore + sharedBonus);
  const compatibilityScore = Math.min(100, rawScore);

  let matchLabel: SkillMatchResult['matchLabel'] = 'Shared Interest';
  if (isReciprocal && compatibilityScore >= 85) {
    matchLabel = 'Perfect Skill Match';
  } else if (isReciprocal) {
    matchLabel = 'Strong Mutual Fit';
  } else if (partnerTeachesUser.length > 0 || userTeachesPartner.length > 0) {
    matchLabel = 'One-Way Learning Fit';
  }

  return {
    partner,
    userTeachesPartner,
    partnerTeachesUser,
    isReciprocal,
    compatibilityScore,
    matchLabel,
  };
}

export function rankSkillMatches(
  userCanTeach: string[],
  userWantsToLearn: string[],
  partners: StudentProfile[]
): SkillMatchResult[] {
  return partners
    .map((partner) => computeSkillMatch(userCanTeach, userWantsToLearn, partner))
    .sort((a, b) => {
      if (a.isReciprocal !== b.isReciprocal) return a.isReciprocal ? -1 : 1;
      if (b.compatibilityScore !== a.compatibilityScore) {
        return b.compatibilityScore - a.compatibilityScore;
      }
      return b.partner.exchangesCompleted - a.partner.exchangesCompleted;
    });
}
