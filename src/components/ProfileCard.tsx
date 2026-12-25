import React from 'react';
import { ArrowLeftRight, Bookmark, MapPin } from 'lucide-react';
import { SkillMatchResult } from '../types';
import { Avatar } from './Avatar';
import { useApp } from '../context/AppContext';

interface ProfileCardProps {
  match: SkillMatchResult;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ match }) => {
  const { partner, isReciprocal, compatibilityScore, matchLabel, userTeachesPartner, partnerTeachesUser } = match;
  const { isProfileSaved, toggleSaveProfile, openProfileModal, openRequestModal } = useApp();
  const saved = isProfileSaved(partner.id);

  return (
    <article className="bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] rounded-2xl p-6 flex flex-col h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--theme-shadow-md)]">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar
            src={partner.avatarUrl}
            name={partner.name}
            initials={partner.initials}
            toneClass={partner.avatarTone}
            size="lg"
          />
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-[var(--theme-heading)] truncate">
              {partner.name}
            </h3>
            <p className="text-xs text-[var(--theme-secondary)] truncate">{partner.role}</p>
            <p className="inline-flex items-center gap-1 text-xs text-[var(--theme-secondary)] mt-0.5 truncate">
              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
              {partner.location}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => toggleSaveProfile(partner.id, partner.name)}
          aria-pressed={saved}
          aria-label={saved ? `Unsave ${partner.name}` : `Save ${partner.name}`}
          className={`p-2 -mr-1.5 -mt-1.5 rounded-lg transition-colors shrink-0 ${
            saved
              ? 'text-[var(--theme-primary)] bg-[var(--theme-primary-soft)]'
              : 'text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] hover:bg-[var(--theme-surface-subtle)]'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Match indicator line — derived deterministically from real overlap */}
      <div className="flex items-center justify-between gap-2 text-xs py-2.5 border-y border-[var(--theme-divider)] mb-4">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--theme-heading)]">
          <ArrowLeftRight
            className={`w-3.5 h-3.5 ${isReciprocal ? 'text-[var(--theme-success)]' : 'text-[var(--theme-primary)]'}`}
            aria-hidden="true"
          />
          <span className={isReciprocal ? 'text-[var(--theme-success-ink)]' : 'text-[var(--theme-primary-ink)]'}>
            {matchLabel}
          </span>
        </span>
        <span className="font-mono text-xs text-[var(--theme-text-body)] tabular-nums whitespace-nowrap">
          {compatibilityScore}% fit
        </span>
      </div>

      <p className="text-sm text-[var(--theme-text-body)] leading-relaxed mb-4 line-clamp-2">
        {partner.bio}
      </p>

      {/* Skills lists rendered as clean unboxed rows */}
      <div className="space-y-3 text-xs mb-5 flex-1">
        <div>
          <p className="font-semibold text-[var(--theme-heading)] mb-1">Can teach</p>
          <p className="text-[var(--theme-text-body)] leading-relaxed">
            {partner.canTeach.join(' · ')}
          </p>
        </div>
        <div>
          <p className="font-semibold text-[var(--theme-heading)] mb-1">Wants to learn</p>
          <p className="text-[var(--theme-text-body)] leading-relaxed">
            {partner.wantsToLearn.join(' · ')}
          </p>
        </div>
      </div>

      <div className="text-xs text-[var(--theme-secondary)] mb-4 flex items-center gap-2 flex-wrap">
        <span>{partner.availability}</span>
        <span aria-hidden="true">·</span>
        <span>{partner.experienceLevel}</span>
        <span aria-hidden="true">·</span>
        <span>Sample</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-[var(--theme-divider)]">
        <button
          type="button"
          onClick={() => openProfileModal(partner)}
          className="py-2 px-3 text-xs font-semibold text-[var(--theme-text)] bg-[var(--theme-surface-subtle)] hover:bg-[var(--theme-surface-hover)] rounded-lg whitespace-nowrap transition-colors"
        >
          View Profile
        </button>
        <button
          type="button"
          onClick={() =>
            openRequestModal(
              partner,
              partnerTeachesUser[0] || partner.canTeach[0],
              userTeachesPartner[0] || partner.wantsToLearn[0]
            )
          }
          className="py-2 px-3 text-xs font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-lg whitespace-nowrap transition-colors"
        >
          Send Request
        </button>
      </div>
    </article>
  );
};
