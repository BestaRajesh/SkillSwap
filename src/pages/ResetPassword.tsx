import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { pushToast } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    pushToast({
      type: 'success',
      title: 'Password reset simulated',
      message: 'This flow runs in local Demo Mode. You can log in now.',
    });
    navigate('/login');
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-7 sm:p-9 shadow-[var(--theme-shadow-md)]">
        <BrandLogo className="mb-5" />
        <h1 className="font-display text-2xl font-extrabold text-[var(--theme-heading)]">Reset password</h1>
        <p className="text-sm text-[var(--theme-secondary)] mt-1 mb-6">
          Choose a new password for your demo session.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-pw" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              New password
            </label>
            <div className="relative">
              <input
                id="reset-pw"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full h-11 pl-3.5 pr-10 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
              />
              <button
                type="button"
                onClick={() => setShow((prev) => !prev)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--theme-secondary)]"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              type={show ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter password"
              className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl transition-colors"
          >
            Update Password
          </button>
        </form>

        <p className="text-xs text-center text-[var(--theme-secondary)] mt-6">
          <Link to="/login" className="font-semibold text-[var(--theme-primary)] hover:underline">
            Back to Log In
          </Link>
        </p>
      </div>
    </div>
  );
};
