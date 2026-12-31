import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, Flame, Loader2, Lock, Mail, User, X } from 'lucide-react';
import { MozhiMascot } from './MozhiMascot';
import { login, signup } from '../services/authApi';
import type { AuthUser, Language, UserStreak } from '../types';

export type AuthMode = 'login' | 'signup';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  language: Language;
  showGuestOption?: boolean;
  onClose: () => void;
  onContinueGuest?: () => void;
  onSuccess: (user: AuthUser, streak: UserStreak) => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  language,
  showGuestOption = false,
  onClose,
  onContinueGuest,
  onSuccess
}: AuthModalProps) {
  const isTanglish = language === 'tanglish';
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const resetFields = () => {
    setName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setError(null);
  };

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      resetFields();
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isLoading, onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (mode === 'signup' && cleanName.length < 2) {
      setError(
        isTanglish ? 'Unga peyar (min 2 letters) type pannunga.' : 'Please enter your name (at least 2 characters).'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(isTanglish ? 'Valid email address podunga.' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError(
        isTanglish ? 'Password kammi-ya 6 characters irukkanum.' : 'Password must be at least 6 characters long.'
      );
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const result =
        mode === 'signup'
          ? await signup({ name: cleanName, email: cleanEmail, password })
          : await login({ email: cleanEmail, password });
      resetFields();
      onSuccess(result.user, result.streak);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isLoading) onClose();
            }}
            className="fixed inset-0 bg-indigoDeep/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative z-10 w-full max-w-md rounded-[2rem] bg-white border border-indigo-100 shadow-2xl overflow-hidden"
          >
            {/* Soft Gradient Header Band */}
            <div className="relative bg-gradient-to-br from-indigoDeep via-indigoMid to-violetBrand px-6 pt-6 pb-5 text-white">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close login modal"
                className="absolute top-4 right-4 h-8 w-8 rounded-full grid place-items-center bg-white/15 hover:bg-white/25 transition-colors disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3.5">
                <div className="shrink-0 rounded-2xl bg-white/15 p-1.5 backdrop-blur">
                  <MozhiMascot mood={isLoading ? 'thinking' : 'happy'} size="sm" accentColor="#34D399" />
                </div>
                <div className="min-w-0 pr-6">
                  <h2 id="auth-modal-title" className="font-display text-xl font-extrabold leading-tight">
                    {mode === 'login'
                      ? isTanglish
                        ? 'Welcome Back!'
                        : 'Welcome Back'
                      : isTanglish
                        ? 'Account Create Pannunga'
                        : 'Create Your Account'}
                  </h2>
                  <p className="text-xs text-white/80 mt-0.5 flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span>
                      {isTanglish
                        ? 'Unga daily practice streak-ah save pannunga!'
                        : 'Track your daily practice streak automatically.'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Login / Sign Up Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-surfaceLav border border-indigo-100">
                {(['login', 'signup'] as AuthMode[]).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setError(null);
                      }}
                      className={`py-2 rounded-xl font-display text-sm font-bold transition-all ${
                        active
                          ? 'bg-white text-indigoDeep shadow-sm'
                          : 'text-indigoDeep/55 hover:text-indigoDeep'
                      }`}
                    >
                      {tab === 'login' ? 'Login' : 'Sign Up'}
                    </button>
                  );
                })}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="min-w-0 flex-1 break-words">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-indigoDeep/70">Full Name</span>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-indigoDeep/40" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isTanglish ? 'E.g. Priya' : 'Your name'}
                        autoComplete="name"
                        maxLength={100}
                        required
                        className="w-full rounded-xl border border-indigo-100 bg-surfaceLav/50 pl-10 pr-4 py-2.5 text-sm text-indigoDeep placeholder:text-indigoDeep/35 focus:outline-none focus:ring-2 focus:ring-violetBrand/40 focus:border-violetBrand transition-all"
                      />
                    </div>
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-indigoDeep/70">Email</span>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-indigoDeep/40" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className="w-full rounded-xl border border-indigo-100 bg-surfaceLav/50 pl-10 pr-4 py-2.5 text-sm text-indigoDeep placeholder:text-indigoDeep/35 focus:outline-none focus:ring-2 focus:ring-violetBrand/40 focus:border-violetBrand transition-all"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-indigoDeep/70">Password</span>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-indigoDeep/40" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      required
                      className="w-full rounded-xl border border-indigo-100 bg-surfaceLav/50 pl-10 pr-10 py-2.5 text-sm text-indigoDeep placeholder:text-indigoDeep/35 focus:outline-none focus:ring-2 focus:ring-violetBrand/40 focus:border-violetBrand transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-indigoDeep/40 hover:text-indigoDeep"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-xl font-display text-sm font-bold text-white bg-gradient-to-r from-indigoDeep via-indigoMid to-violetBrand shadow-glow hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                    </>
                  ) : (
                    <span>{mode === 'login' ? 'Login & Continue' : 'Create Account'}</span>
                  )}
                </button>
              </form>

              {showGuestOption && onContinueGuest && (
                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={onContinueGuest}
                    disabled={isLoading}
                    className="text-xs font-semibold text-indigoDeep/55 hover:text-violetBrand transition-colors"
                  >
                    {isTanglish
                      ? 'Ippo login illama guest-ah continue pannunga →'
                      : 'Continue as guest without saving streaks →'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
