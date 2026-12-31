import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ variant = 'public', mobileOpen = false, onToggleMobile }) {
  const { user } = useAuth();

  if (variant === 'app') {
    return (
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#E3ECE6] bg-white/90 px-4 py-3 backdrop-blur-md">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#789B83] to-[#426B55] text-white shadow-card">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="font-heading text-lg font-bold text-[#303B35]">MindMate</span>
        </Link>
        <button
          type="button"
          onClick={onToggleMobile}
          className="rounded-xl p-2 text-[#303B35] hover:bg-[#EEF3EE] transition"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3ECE6]/80 bg-[#F7F8F4]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#789B83] to-[#426B55] text-white shadow-soft">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="font-heading text-xl font-bold text-[#303B35]">MindMate</span>
            <span className="hidden sm:inline text-xs text-[#849087] ml-2.5">
              AI Wellness Companion
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#849087]">
          <a href="#features" className="hover:text-[#426B55] transition">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-[#426B55] transition">
            How It Works
          </a>
          <a href="#safety" className="hover:text-[#426B55] transition">
            Privacy &amp; Safety
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-[#426B55] px-5 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-[#365845] transition"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#303B35] hover:bg-[#EEF3EE] transition"
              >
                Log In
              </Link>
              <Link
                to="/auth?mode=register"
                className="rounded-full bg-[#789B83] px-5 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition"
              >
                Start Your Journey
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
