import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from '../components/BrandLogo';

const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/[0-9]/, 'Include at least one number.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type SignupFormValues = z.infer<typeof signupSchema>;

function evaluatePasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (!pw) return { score: 0, label: 'Enter a password', color: 'bg-[var(--theme-border)]' };
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-[var(--theme-primary)]' };
  return { score: 4, label: 'Strong', color: 'bg-[var(--theme-success)]' };
}

export const Signup: React.FC = () => {
  const { signupDemo } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const passwordVal = watch('password') || '';
  const strength = evaluatePasswordStrength(passwordVal);

  const onSubmit = async (values: SignupFormValues) => {
    await new Promise((r) => setTimeout(r, 350));
    signupDemo(values.fullName, values.email);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-7 sm:p-9 shadow-[var(--theme-shadow-md)]">
        <div className="mb-6">
          <BrandLogo className="mb-5" />
          <h1 className="font-display text-2xl font-extrabold text-[var(--theme-heading)]">
            Create your account
          </h1>
          <p className="text-sm text-[var(--theme-secondary)] mt-1">
            Start sharing what you know and learning with peers.
          </p>
        </div>

        <div className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--theme-text-body)] mb-6">
          <Info className="w-4 h-4 text-[var(--theme-primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Running in local <strong>Demo Mode</strong>. Account details stay in this browser&apos;s LocalStorage; no backend authentication server is connected.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              {...register('fullName')}
              placeholder="e.g. Jordan Taylor"
              className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
            />
            {errors.fullName && (
              <p className="text-xs text-red-600 mt-1" role="alert">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              placeholder="you@university.edu"
              className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('password')}
                placeholder="At least 8 characters"
                className="w-full h-11 pl-3.5 pr-10 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--theme-secondary)] hover:text-[var(--theme-heading)]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Password Strength Meter */}
            <div className="mt-2 space-y-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    className={`h-1 rounded-full transition-colors ${
                      strength.score >= idx ? strength.color : 'bg-[var(--theme-surface-seg)]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[var(--theme-secondary)]">Strength: {strength.label}</p>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600 mt-1" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              {...register('confirmPassword')}
              placeholder="Re-enter your password"
              className="w-full h-11 px-3.5 border border-[var(--theme-border-input)] rounded-xl text-sm text-[var(--theme-heading)] focus:border-[var(--theme-primary)] outline-none"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 mt-1" role="alert">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] disabled:opacity-65 rounded-xl transition-colors mt-2"
          >
            {isSubmitting ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-xs text-center text-[var(--theme-secondary)] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--theme-primary)] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};
