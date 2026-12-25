import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  initials: string;
  toneClass?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  initials,
  toneClass = 'bg-[var(--theme-primary-soft)] text-[var(--theme-primary-ink)]',
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`Portrait of ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover object-top shrink-0 bg-[var(--theme-surface-muted)] ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`Avatar for ${name}`}
      className={`${SIZE_CLASSES[size]} ${toneClass} rounded-full inline-flex items-center justify-center font-display font-semibold shrink-0 select-none ${className}`}
    >
      {initials}
    </div>
  );
};
