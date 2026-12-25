import React from 'react';
import { ArrowLeftRight, Bookmark, Calendar, Globe, MapPin } from 'lucide-react';
import { Modal } from './Modal';
import { Avatar } from './Avatar';
import { useApp } from '../context/AppContext';
import { computeSkillMatch } from '../utils/matching';

export const ProfileDetailModal: React.FC = () => {
  const {
    activeProfileModal,
    closeProfileModal,
    user,
    isProfileSaved,
    toggleSaveProfile,
    openRequestModal,
  } = useApp();

  if (!activeProfileModal) return null;

  const match = computeSkillMatch(user.canTeach, user.wantsToLearn, activeProfileModal);
  const saved = isProfileSaved(activeProfileModal.id);

  return (
    <Modal
      isOpen={Boolean(activeProfileModal)}
      onClose={closeProfileModal}
      title={activeProfileModal.name}
      subtitle={`${activeProfileModal.role} · Fictional demo profile`}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <Avatar
            src={activeProfileModal.avatarUrl}
            name={activeProfileModal.name}
            initials={activeProfileModal.initials}
            toneClass={activeProfileModal.avatarTone}
            size="xl"
          />
          <div className="space-y-1.5 flex-1 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-sm text-[var(--theme-secondary)]">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              {activeProfileModal.location}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm text-[var(--theme-secondary)]">
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              {activeProfileModal.availability}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm text-[var(--theme-secondary)]">
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              {activeProfileModal.learningMode} sessions · {activeProfileModal.experienceLevel}
            </p>
          </div>
        </div>

        <p className="text-sm text-[var(--theme-text)] leading-relaxed">{activeProfileModal.bio}</p>

        {/* Deterministic match breakdown */}
        <div className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-heading)]">
              <ArrowLeftRight
                className={`w-4 h-4 ${match.isReciprocal ? 'text-[var(--theme-success)]' : 'text-[var(--theme-primary)]'}`}
                aria-hidden="true"
              />
              {match.matchLabel}
            </span>
            <span className="font-mono text-sm font-semibold text-[var(--theme-heading)] tabular-nums">
              {match.compatibilityScore}% compatibility
            </span>
          </div>
          <p className="text-xs text-[var(--theme-secondary)] leading-relaxed">
            Calculated directly from overlap between your profile skills and {activeProfileModal.name}&apos;s preferences.
          </p>
          {(match.partnerTeachesUser.length > 0 || match.userTeachesPartner.length > 0) && (
            <div className="pt-2 border-t border-[var(--theme-border)] grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <p className="font-semibold text-[var(--theme-heading)] mb-0.5">You can learn</p>
                <p className="text-[var(--theme-success-ink)]">
                  {match.partnerTeachesUser.length > 0
                    ? match.partnerTeachesUser.join(' · ')
                    : 'No direct overlap yet'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--theme-heading)] mb-0.5">You can teach</p>
                <p className="text-[var(--theme-primary-ink)]">
                  {match.userTeachesPartner.length > 0
                    ? match.userTeachesPartner.join(' · ')
                    : 'No direct overlap yet'}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-5 text-sm">
          <div>
            <h3 className="font-display text-xs font-semibold text-[var(--theme-secondary)] mb-2">
              Skills they can teach
            </h3>
            <ul className="space-y-1.5 text-[var(--theme-heading)] font-medium">
              {activeProfileModal.canTeach.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-xs font-semibold text-[var(--theme-secondary)] mb-2">
              Skills they want to learn
            </h3>
            <ul className="space-y-1.5 text-[var(--theme-heading)] font-medium">
              {activeProfileModal.wantsToLearn.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--theme-divider)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => toggleSaveProfile(activeProfileModal.id, activeProfileModal.name)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors ${
              saved
                ? 'border-[var(--theme-primary)]/40 bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]'
                : 'border-[var(--theme-border-input)] text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save Profile'}
          </button>

          <button
            type="button"
            onClick={() => {
              const partner = activeProfileModal;
              closeProfileModal();
              openRequestModal(
                partner,
                match.partnerTeachesUser[0] || partner.canTeach[0],
                match.userTeachesPartner[0] || partner.wantsToLearn[0]
              );
            }}
            className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg transition-colors"
          >
            Send Learning Request
          </button>
        </div>
      </div>
    </Modal>
  );
};
