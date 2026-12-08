import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { ThemeSelector } from '../components/ui/ThemeSelector';
import { ApiError } from '../lib/api';

const loginSchema = z.object({
  email: z.string().email('Enter a valid university email'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid university email'),
  department: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'student@adityauniversity.edu', role: 'Self-Service Portal' },
  { label: 'IT Agent', email: 'agent@adityauniversity.edu', role: 'Agent Workspace' },
  { label: 'Manager', email: 'manager@adityauniversity.edu', role: 'Management Analytics' },
  { label: 'Admin', email: 'admin@adityauniversity.edu', role: 'Full Platform' },
];

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [submitting, setSubmitting] = useState(false);
  const { login, register: registerAccount } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const regForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', department: '', password: '' },
  });

  const handleLogin = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const user = await login(values.email, values.password);
      pushToast(`Welcome back, ${user.name}`, 'success');
      if (user.role === 'MANAGER') navigate('/management');
      else if (user.role === 'AGENT' || user.role === 'ADMIN') navigate('/agent');
      else navigate('/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in';
      pushToast('Sign in failed', 'error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (values: RegisterValues) => {
    setSubmitting(true);
    try {
      const user = await registerAccount(values);
      pushToast('Account created', 'success', `Signed in as ${user.name}`);
      navigate('/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Registration failed';
      pushToast('Registration failed', 'error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string) => {
    setMode('login');
    loginForm.setValue('email', email);
    loginForm.setValue('password', 'CampusCare@2026');
  };

  return (
    <div className="min-h-screen bg-cc-bg text-cc-text flex flex-col justify-between p-4 sm:p-8">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <BrandLogo />
        <ThemeSelector />
      </header>

      <main className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Value Proposition */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cc-primary-soft text-cc-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            HACKNOW 2026 · Aditya University
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            One Campus. One Helpdesk. One Intelligent Support Experience.
          </h1>
          <p className="text-cc-muted text-base leading-relaxed">
            Centralized university IT support with live CampusPulse service visibility, deterministic duplicate
            ticket linking, and workload-weighted SLA risk intelligence.
          </p>

          {/* Demo Account Quick-Fill */}
          <div className="rounded-2xl border border-cc-border bg-cc-surface p-4 space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cc-muted">
                Demo Seed Accounts
              </span>
              <span className="text-[11px] text-cc-muted font-mono">Pass: CampusCare@2026</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="text-left p-2.5 rounded-xl border border-cc-border hover:border-cc-primary hover:bg-cc-primary-soft/40 transition-colors"
                >
                  <p className="text-xs font-semibold text-cc-text">{acc.label}</p>
                  <p className="text-[11px] text-cc-muted truncate">{acc.role}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-cc-border bg-cc-surface p-6 sm:p-8 shadow-elevated">
            <div className="flex items-center gap-2 p-1 rounded-xl bg-cc-bg-secondary mb-6">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                  mode === 'login' ? 'bg-cc-surface text-cc-text shadow-sm' : 'text-cc-muted hover:text-cc-text'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                  mode === 'register' ? 'bg-cc-surface text-cc-text shadow-sm' : 'text-cc-muted hover:text-cc-text'
                }`}
              >
                Student Sign Up
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="login-email">
                    University Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    {...loginForm.register('email')}
                    placeholder="you@adityauniversity.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-xs text-rose-500 mt-1">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="login-password">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    {...loginForm.register('password')}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
                  />
                  {loginForm.formState.errors.password && (
                    <p className="text-xs text-rose-500 mt-1">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  Sign In to CampusCare
                </button>
              </form>
            ) : (
              <form onSubmit={regForm.handleSubmit(handleRegister)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-name">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    {...regForm.register('name')}
                    placeholder="Aarav Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
                  />
                  {regForm.formState.errors.name && (
                    <p className="text-xs text-rose-500 mt-1">{regForm.formState.errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-email">
                    University Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    {...regForm.register('email')}
                    placeholder="rollno@adityauniversity.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
                  />
                  {regForm.formState.errors.email && (
                    <p className="text-xs text-rose-500 mt-1">{regForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-dept">
                    Department (Optional)
                  </label>
                  <input
                    id="reg-dept"
                    type="text"
                    {...regForm.register('department')}
                    placeholder="Computer Science & Engineering"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5" htmlFor="reg-pass">
                    Password (min 8 characters)
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    {...regForm.register('password')}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cc-border bg-cc-bg text-sm focus:border-cc-primary outline-none"
                  />
                  {regForm.formState.errors.password && (
                    <p className="text-xs text-rose-500 mt-1">{regForm.formState.errors.password.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  Create Student Account
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-cc-muted">
        CampusCare · Team Agentic Minds · Aditya University · HACKNOW 2026
      </footer>
    </div>
  );
}
