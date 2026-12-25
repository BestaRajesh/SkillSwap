import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from '../components/BrandLogo';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { loginDemo } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    await new Promise((r) => setTimeout(r, 350));
    loginDemo(values.email);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-3xl p-7 sm:p-9 shadow-[var(--theme-shadow-md)]">
        <div className="mb-6">
          <BrandLogo className="mb-5" />
          <h1 className="font-display text-2xl font-extrabold text-[var(--theme-heading)]">Log in to SkillSwap</h1>
          <p className="text-sm text-[var(--theme-secondary)] mt-1">
            Continue tracking your exchanges, saved skills, and matches.
          </p>
        </div>

        <div className="bg-[var(--theme-bg)] border border-[var(--theme-border)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--theme-text-body)] mb-6">
          <Info className="w-4 h-4 text-[var(--theme-primary)] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[var(--theme-heading)]">Demo authentication mode</p>
            <p className="mt-0.5">
              Sign-in is simulated locally in your browser—do not enter real passwords.{' '}
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'jordan.taylor@demo.skillswap.edu');
                  setValue('password', 'DemoPass123!');
                }}
                className="font-semibold text-[var(--theme-primary)] hover:underline"
              >
                Fill demo account
              </button>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--theme-heading)] mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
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
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-[var(--theme-heading)]">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-medium text-[var(--theme-primary)] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                {...register('password')}
                placeholder="Enter your password"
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
            {errors.password && (
              <p className="text-xs text-red-600 mt-1" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] disabled:opacity-65 rounded-xl transition-colors mt-2"
          >
            {isSubmitting ? 'Signing in...' : 'Log In'}
          </button>
        </form>

        <p className="text-xs text-center text-[var(--theme-secondary)] mt-6">
          New to SkillSwap?{' '}
          <Link to="/signup" className="font-semibold text-[var(--theme-primary)] hover:underline">
            Create a demo account
          </Link>
        </p>
      </div>
    </div>
  );
};
