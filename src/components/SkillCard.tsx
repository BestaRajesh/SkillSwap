import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark } from 'lucide-react';
import { Skill } from '../types';
import { SkillIcon } from './SkillIcon';
import { useApp } from '../context/AppContext';

interface SkillCardProps {
  skill: Skill;
}

const CATEGORY_ICON_BG: Record<Skill['category'], string> = {
  Technology: 'bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]',
  Creative: 'bg-[var(--theme-icon-creative-bg)] text-[var(--theme-icon-creative-ink)]',
  Professional: 'bg-[var(--theme-icon-prof-bg)] text-[var(--theme-icon-prof-ink)]',
  Academic: 'bg-[var(--theme-icon-acad-bg)] text-[var(--theme-icon-acad-ink)]',
};

export const SkillCard: React.FC<SkillCardProps> = ({ skill }) => {
  const { isSkillSaved, toggleSaveSkill } = useApp();
  const saved = isSkillSaved(skill.id);

  return (
    <article className="group bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] rounded-2xl p-6 flex flex-col h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--theme-shadow-md)]">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div
          className={`w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0 ${
            CATEGORY_ICON_BG[skill.category]
          }`}
        >
          <SkillIcon name={skill.iconName} className="w-5 h-5" />
        </div>
        <button
          type="button"
          onClick={() => toggleSaveSkill(skill.id, skill.name)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${skill.name} from saved skills` : `Save ${skill.name}`}
          className={`p-2 -mr-1.5 -mt-1.5 rounded-lg transition-colors shrink-0 ${
            saved
              ? 'text-[var(--theme-primary)] bg-[var(--theme-primary-soft)]'
              : 'text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] hover:bg-[var(--theme-surface-subtle)]'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Quiet unboxed metadata line */}
      <div className="flex items-center gap-2 text-xs text-[var(--theme-secondary)] mb-2">
        <span>{skill.category}</span>
        <span aria-hidden="true">·</span>
        <span>{skill.difficulty}</span>
      </div>

      <h3 className="font-display text-lg font-bold text-[var(--theme-heading)] leading-snug mb-2 group-hover:text-[var(--theme-primary)] transition-colors">
        <Link to={`/skills/${skill.slug}`} className="focus-visible:outline-none">
          {skill.name}
        </Link>
      </h3>

      <p className="text-sm text-[var(--theme-text-body)] leading-relaxed mb-6 flex-1">
        {skill.description}
      </p>

      <div className="pt-4 border-t border-[var(--theme-divider)] flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--theme-secondary)] tabular-nums whitespace-nowrap">
          {skill.mentorsCount} mentors (demo)
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={`/offer-skill?teach=${encodeURIComponent(skill.name)}&category=${encodeURIComponent(skill.category)}`}
            className="text-xs font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] whitespace-nowrap transition-colors"
          >
            Offer
          </Link>
          <Link
            to={`/skills/${skill.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--theme-primary)] hover:text-[var(--theme-primary-hover)] whitespace-nowrap transition-colors"
          >
            Learn More
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};
