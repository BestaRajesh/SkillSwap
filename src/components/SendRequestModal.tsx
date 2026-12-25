import React, { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';
import { LearningMode } from '../types';
import { createLearningRequest } from '../services/api';

export const SendRequestModal: React.FC = () => {
  const { activeRequestModal, closeRequestModal, user, sendLearningRequest } = useApp();
  const [skillToLearn, setSkillToLearn] = useState('');
  const [skillToTeach, setSkillToTeach] = useState('');
  const [preferredMode, setPreferredMode] = useState<LearningMode>('Online');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!activeRequestModal) return;
    setSkillToLearn(activeRequestModal.suggestedLearn || activeRequestModal.partner.canTeach[0] || '');
    setSkillToTeach(activeRequestModal.suggestedTeach || user.canTeach[0] || '');
    setPreferredMode(activeRequestModal.partner.learningMode || 'Online');
    setMessage(
      `Hi ${activeRequestModal.partner.name.split(' ')[0]}, I'd love to exchange weekly learning sessions. I can help you with ${
        activeRequestModal.suggestedTeach || user.canTeach[0] || 'my skills'
      } while learning ${
        activeRequestModal.suggestedLearn || activeProfileSkillFallback(activeRequestModal.partner.canTeach)
      }.`
    );
    setError('');
  }, [activeRequestModal, user.canTeach]);

  if (!activeRequestModal) return null;
  const { partner } = activeRequestModal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillToLearn.trim() || !skillToTeach.trim()) {
      setError('Please select both the skill you want to learn and the skill you can offer.');
      return;
    }
    if (message.trim().length < 15) {
      setError('Please include a brief introduction (at least 15 characters).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await createLearningRequest({
        id: `tmp-${Date.now()}`,
        direction: 'outgoing',
        partnerId: partner.id,
        partnerName: partner.name,
        skillToLearn,
        skillToTeach,
        preferredMode,
        message: message.trim(),
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      sendLearningRequest({
        partnerId: partner.id,
        partnerName: partner.name,
        skillToLearn,
        skillToTeach,
        preferredMode,
        message: message.trim(),
      });
      closeRequestModal();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(activeRequestModal)}
      onClose={closeRequestModal}
      title={`Connect with ${partner.name}`}
      subtitle="Requests are saved locally in Demo Mode so you can track status in your dashboard."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="req-learn" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Skill you want to learn
            </label>
            <select
              id="req-learn"
              value={skillToLearn}
              onChange={(e) => setSkillToLearn(e.target.value)}
              className="w-full h-11 px-3 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
            >
              {partner.canTeach.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="req-teach" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Skill you will share
            </label>
            <select
              id="req-teach"
              value={skillToTeach}
              onChange={(e) => setSkillToTeach(e.target.value)}
              className="w-full h-11 px-3 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
            >
              {Array.from(new Set([...user.canTeach, ...partner.wantsToLearn])).map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
            Preferred session mode
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['Online', 'In Person', 'Both'] as LearningMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPreferredMode(mode)}
                className={`py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  preferredMode === mode
                    ? 'bg-[var(--theme-primary-soft)] border-[var(--theme-primary)] text-[var(--theme-primary)]'
                    : 'bg-[var(--theme-surface)] border-[var(--theme-border-input)] text-[var(--theme-text-body)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="req-message" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
            Introduction message
          </label>
          <textarea
            id="req-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your goals, availability, and what you'd like to collaborate on..."
            className="w-full p-3 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] placeholder:text-[var(--theme-secondary-muted)] focus:border-[var(--theme-primary)] outline-none resize-none"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={closeRequestModal}
            className="px-4 py-2.5 text-sm font-medium text-[var(--theme-text-body)] hover:text-[var(--theme-heading)] hover:bg-[var(--theme-surface-subtle)] rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] disabled:opacity-60 rounded-lg transition-colors"
          >
            {submitting ? 'Sending...' : 'Send Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

function activeProfileSkillFallback(skills: string[]): string {
  return skills[0] || 'a new skill';
}
