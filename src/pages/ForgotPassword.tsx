import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const { pushToast } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
    pushToast({
      type: 'info',
      title: 'Reset preview ready (Demo Mode)',
      message: 'No real email was dispatched. Continue to the reset password page.',
    });
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-7 sm:p-9 shadow-[var(--theme-shadow-md)]">
        <BrandLogo className="mb-5" />

        {sent ? (
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-xl bg-[var(--theme-icon-prof-bg)] text-[var(--theme-icon-prof-ink)] inline-flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--theme-heading)]">
              Reset step ready
            </h1>
            <p className="text-sm text-[var(--theme-text-body)] leading-relaxed">
              In Demo Mode, no actual email is sent to <strong>{email}</strong>. You can preview the password reset screen directly below.
            </p>
            <Link
              to="/reset-password"
              className="block text-center w-full py-2.5 px-4 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
            >
              Open Reset Password
            </Link>
            <Link to="/login" className="block text-center text-xs font-medium text-[var(--theme-secondary)] hover:text-[var(--theme-heading)]">
              Back to Log In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-extrabold text-[var(--theme-heading)]">Forgot password</h1>
            <p className="text-sm text-[var(--theme-secondary)] mt-1 mb-6">
              Enter your email address to preview the password reset flow in demo mode.
            </p>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
                  Email address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
                />
                {error && (
                  <p className="text-xs text-red-600 mt-1" role="alert">
                    {error}
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="w-full h-11 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
              >
                Continue
              </button>
            </form>
            <p className="text-xs text-center text-[var(--theme-secondary)] mt-6">
              Remembered your password?{' '}
              <Link to="/login" className="font-semibold text-[var(--theme-primary)] hover:underline">
                Log in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};
