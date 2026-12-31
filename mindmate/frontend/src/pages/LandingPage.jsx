import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  Leaf,
  Lock,
  MessageCircleHeart,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const FEATURES = [
  {
    icon: MessageCircleHeart,
    title: 'Empathetic AI Companion',
    description:
      'Talk through exam stress, burnout, or daily worries in a calm, non-judgmental space.',
    tone: 'bg-[#EEF3EE] text-[#426B55]',
  },
  {
    icon: SmilePlus,
    title: 'Gentle Mood Tracking',
    description:
      'Check in with your emotions each day and discover meaningful weekly and monthly patterns.',
    tone: 'bg-[#E5EFF5] text-[#466F89]',
  },
  {
    icon: BookOpen,
    title: 'Private Daily Journal',
    description:
      'Write freely in a distraction-free journal with instant search and full privacy.',
    tone: 'bg-[#F2EBDD] text-[#6D5F47]',
  },
  {
    icon: Sparkles,
    title: 'Personalized Wellness Habits',
    description:
      'Receive low-risk breathing, sleep, and study-break ideas tailored to your mood and goals.',
    tone: 'bg-[#EAE5F4] text-[#534175]',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Arrive & Create Your Space',
    description: 'Sign up in seconds with Argon2-secured credentials and isolated personal storage.',
  },
  {
    step: '02',
    title: 'Check In With Yourself',
    description: 'Log your daily mood or jot down a quick reflection whenever you need a pause.',
  },
  {
    step: '03',
    title: 'Reflect & Grow Steadily',
    description: 'Chat with MindMate AI and build small, sustainable habits at your own pace.',
  },
];

const BENEFITS = [
  {
    icon: Sun,
    title: 'Calmer Exam Weeks',
    text: 'Break overwhelming workloads into gentle, manageable moments of clarity.',
  },
  {
    icon: Heart,
    title: 'Emotional Awareness',
    text: 'Notice what lifts your energy and what drains it with real visual mood trends.',
  },
  {
    icon: Leaf,
    title: 'Zero Pressure, Always Here',
    text: 'No streaks to break, no clinical jargon—just steady support whenever you open the tab.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F4] text-[#303B35]">
      <Navbar variant="public" />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Soft nature-inspired background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#EEF3EE] blur-3xl opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 -right-24 h-96 w-96 rounded-full bg-[#EAE5F4]/70 blur-3xl opacity-75"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 lg:pt-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="animate-fade-in">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C7DACD] bg-[#EEF3EE] px-4 py-1.5 text-xs font-semibold text-[#426B55]">
                <Leaf className="h-3.5 w-3.5" />
                Mindful Student Wellness
              </span>

              <h1 className="mt-6 font-heading text-4xl sm:text-5xl font-bold tracking-tight text-[#303B35] leading-[1.15]">
                A little space to breathe, a place to feel heard.
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#849087] max-w-xl">
                Your personal AI wellness companion, here to support your everyday well-being.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={user ? '/dashboard' : '/auth?mode=register'}
                  className="inline-flex items-center gap-2 rounded-full bg-[#789B83] px-7 py-3.5 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition"
                >
                  {user ? 'Go to Dashboard' : 'Start Your Journey'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C7DACD] bg-white px-7 py-3.5 text-sm font-semibold text-[#426B55] hover:bg-[#EEF3EE] transition"
                >
                  Explore MindMate
                </a>
              </div>
            </div>

            {/* Calming Wellness Illustration */}
            <div className="relative flex items-center justify-center">
              <div className="relative w-full max-w-md rounded-[2rem] border border-[#E3ECE6] bg-white/90 p-7 shadow-float backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-[#EEF3EE] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF3EE] text-[#426B55] animate-breathe">
                      <Leaf className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-heading text-sm font-bold text-[#303B35]">MindMate</p>
                      <p className="text-xs text-[#789B83] font-medium">Listening with care</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#EAE5F4] px-3 py-1 text-[11px] font-semibold text-[#534175]">
                    Safe Space
                  </span>
                </div>

                {/* Nature SVG Accent */}
                <div className="my-5 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#EEF3EE] via-[#F7F8F4] to-[#EAE5F4]/60 p-5">
                  <svg
                    viewBox="0 0 260 120"
                    className="w-full h-28"
                    role="img"
                    aria-label="Calming botanical wellness illustration"
                  >
                    <circle cx="130" cy="60" r="46" fill="#E5EFF5" opacity="0.8" />
                    <circle cx="130" cy="60" r="32" fill="#EEF3EE" />
                    <path
                      d="M130 92 C130 66, 130 48, 130 28"
                      stroke="#426B55"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M130 66 C110 64, 102 50, 108 38 C122 40, 128 52, 130 66 Z"
                      fill="#789B83"
                      opacity="0.85"
                    />
                    <path
                      d="M130 56 C150 54, 158 40, 152 28 C138 30, 132 42, 130 56 Z"
                      fill="#426B55"
                      opacity="0.8"
                    />
                    <circle cx="74" cy="40" r="6" fill="#EAE5F4" />
                    <circle cx="188" cy="78" r="8" fill="#F2EBDD" />
                  </svg>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#789B83] px-4 py-2.5 text-white">
                    My mind is racing before tomorrow&apos;s exam.
                  </div>
                  <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-[#EAE5F4] bg-[#FBF9FE] px-4 py-3 text-[#303B35] leading-relaxed">
                    It&apos;s completely natural to feel that pressure. Let&apos;s take one slow breath
                    together, and then look at just one gentle next step.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-heading text-3xl font-bold text-[#303B35]">
            Designed for quiet clarity
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#849087]">
            Every tool in MindMate works together to help you slow down, reflect, and care for your
            well-being.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-3xl border border-[#E3ECE6] bg-white p-6 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-soft"
              >
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${feat.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold text-[#303B35]">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#849087]">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How MindMate Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-[2rem] border border-[#D7E4DA] bg-[#EEF3EE]/75 p-8 sm:p-12">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#303B35]">
              How MindMate Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#849087]">
              Three gentle steps to build a calmer daily rhythm.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="rounded-3xl bg-white p-6 border border-[#E3ECE6] shadow-card">
                <span className="inline-block rounded-full bg-[#EAE5F4] px-3 py-1 text-xs font-bold text-[#534175]">
                  Step {item.step}
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-[#303B35]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#849087]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wellness Benefits */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="rounded-3xl border border-[#E6DAC2]/80 bg-[#F2EBDD]/45 p-6"
              >
                <Icon className="h-5 w-5 text-[#426B55]" />
                <h3 className="mt-3 font-heading text-lg font-semibold text-[#303B35]">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#849087]">{benefit.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy and Safety */}
      <section id="safety" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#C7DACD] bg-[#EEF3EE]/70 p-7">
            <div className="flex items-center gap-2.5 text-[#426B55] font-heading font-semibold text-lg">
              <Lock className="h-5 w-5" />
              <h3>Privacy &amp; Personal Isolation</h3>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-[#303B35]/90">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#426B55] shrink-0 mt-0.5" />
                <span>Passwords are hashed with Argon2 and accounts are protected with JWT.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#426B55] shrink-0 mt-0.5" />
                <span>Conversations, moods, journals, and goals are isolated to your account.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#426B55] shrink-0 mt-0.5" />
                <span>Delete individual entries or your entire account anytime in Settings.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#D8CEF0] bg-[#EAE5F4]/55 p-7">
            <div className="flex items-center gap-2.5 text-[#534175] font-heading font-semibold text-lg">
              <ShieldCheck className="h-5 w-5" />
              <h3>Safety &amp; Boundaries</h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#303B35]/90">
              MindMate is an AI wellness companion, <strong>not</strong> a doctor, therapist,
              diagnostic tool, or emergency service. It never diagnoses conditions or recommends
              medications.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#303B35]/90">
              If you are in immediate danger or experiencing thoughts of self-harm, please call{' '}
              <strong>112</strong> (in India) or reach out to a trusted person or campus counselor
              right away.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E3ECE6] bg-white/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-[#849087]">
          <div className="flex items-center gap-2 font-semibold text-[#303B35]">
            <Leaf className="h-4 w-4 text-[#426B55]" />
            <span>MindMate – AI Wellness Companion</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-[#426B55] transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#426B55] transition">
              How It Works
            </a>
            <a href="#safety" className="hover:text-[#426B55] transition">
              Safety
            </a>
            <Link to="/auth" className="hover:text-[#426B55] transition">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
