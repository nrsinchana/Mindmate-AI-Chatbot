import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Leaf, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ToastNotification from '../components/ToastNotification';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const validateForm = () => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        return 'Full name must be at least 2 characters.';
      }
      if (password.length < 8) {
        return 'Password must be at least 8 characters long.';
      }
      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return 'Password must include at least one letter and one number.';
      }
      if (password !== confirmPassword) {
        return 'Passwords do not match.';
      }
    } else if (!password) {
      return 'Please enter your password.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
        });
      } else {
        await login({
          email: email.trim(),
          password,
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-gradient-to-br from-[#F7F8F4] via-[#EEF3EE]/50 to-[#EAE5F4]/40 px-4 py-10">
      <div className="mx-auto w-full max-w-md animate-fade-in">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#849087] hover:text-[#426B55] mb-6 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="rounded-[2rem] border border-[#E3ECE6] bg-white p-8 shadow-float">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#789B83] to-[#426B55] text-white shadow-soft">
              <Leaf className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold text-[#303B35]">
              {mode === 'login' ? 'Welcome back' : 'Begin your MindMate space'}
            </h1>
            <p className="mt-1 text-sm text-[#849087]">
              {mode === 'login'
                ? 'Sign in to continue your calm daily rhythm.'
                : 'A private, supportive space for your well-being.'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 rounded-2xl bg-[#EEF3EE] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-white text-[#426B55] shadow-xs'
                  : 'text-[#849087] hover:text-[#303B35]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'bg-white text-[#426B55] shadow-xs'
                  : 'text-[#849087] hover:text-[#303B35]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mt-5">
              <ToastNotification type="error" message={error} onClose={() => setError('')} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {mode === 'register' && (
              <div>
                <label htmlFor="fullName" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#849087]" />
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] py-2.5 pl-10 pr-4 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#849087]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] py-2.5 pl-10 pr-4 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#849087]" />
                <input
                  id="password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Min 8 chars, letters + numbers' : 'Enter your password'}
                  className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] py-2.5 pl-10 pr-4 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="confirmPassword" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#849087]" />
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] py-2.5 pl-10 pr-4 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#789B83] py-3 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition disabled:opacity-60"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
