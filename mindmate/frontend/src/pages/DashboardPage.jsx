import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  MessageCircleHeart,
  SmilePlus,
  Sparkles,
  Target,
  Wind,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardApi, moodsApi, recommendationsApi } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import MoodSelector from '../components/MoodSelector';
import MoodBadge from '../components/MoodBadge';
import { MoodTrendChart } from '../components/MoodChart';
import ProgressCard from '../components/ProgressCard';
import WellnessTip from '../components/WellnessTip';
import ToastNotification from '../components/ToastNotification';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning!';
  if (hour < 17) return 'Good afternoon!';
  return 'Good evening!';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tip, setTip] = useState(null);

  const [selectedMood, setSelectedMood] = useState('Happy');
  const [savingMood, setSavingMood] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, recRes] = await Promise.all([
        dashboardApi.stats(),
        recommendationsApi.get(),
      ]);
      setStats(statsRes);
      setTip(recRes.items?.[0] || null);
      if (statsRes?.today_mood?.mood) {
        setSelectedMood(statsRes.today_mood.mood);
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Unable to load dashboard data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveMood = async () => {
    setSavingMood(true);
    setToast(null);
    try {
      await moodsApi.create({ mood: selectedMood, note: null });
      setToast({ type: 'success', message: `Saved "${selectedMood}" for today.` });
      const updatedStats = await dashboardApi.stats();
      setStats(updatedStats);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Could not save mood check-in.' });
    } finally {
      setSavingMood(false);
    }
  };

  const firstName = (stats?.user_name || user?.full_name)?.split(' ')[0] || 'Friend';
  const weeklyEntries = stats?.weekly_mood_entries || [];
  const journals = stats?.recent_journals || [];
  const conversations = stats?.recent_conversations || [];

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Top Greeting */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between rounded-3xl border border-[#D7E4DA] bg-gradient-to-r from-[#EEF3EE] via-[#F7F8F4] to-[#E5EFF5]/80 p-6 sm:p-8 shadow-card">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#426B55]">
            Welcome, {firstName}
          </p>
          <h1 className="mt-1 font-heading text-3xl sm:text-4xl font-bold text-[#303B35]">
            {getGreeting()} 🌿
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#849087]">
            Take a moment for yourself today.
          </p>
        </div>
        {stats?.today_mood && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/85 px-4 py-2.5 border border-[#E3ECE6]">
            <span className="text-xs font-medium text-[#849087]">Today:</span>
            <MoodBadge mood={stats.today_mood.mood} />
          </div>
        )}
      </header>

      {toast && (
        <ToastNotification
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 rounded-3xl bg-white border border-[#E3ECE6] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* A. Daily Mood Card + C. Daily Inspiration */}
          <div className="grid gap-6 lg:grid-cols-3">
            <DashboardCard
              className="lg:col-span-2"
              title="How are you feeling today?"
              subtitle="Select an emotion below and save a quick check-in"
            >
              <MoodSelector value={selectedMood} onChange={setSelectedMood} compact />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#849087]">
                  Selected: <strong className="text-[#303B35]">{selectedMood}</strong>
                </p>
                <button
                  type="button"
                  onClick={handleSaveMood}
                  disabled={savingMood}
                  className="rounded-full bg-[#789B83] px-5 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition disabled:opacity-60"
                >
                  {savingMood ? 'Saving...' : 'Save Mood'}
                </button>
              </div>
            </DashboardCard>

            <WellnessTip tip={tip} />
          </div>

          {/* D. Quick Actions */}
          <section aria-label="Quick actions" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/chat"
              className="group flex items-center justify-between rounded-2xl border border-[#D7E4DA] bg-[#EEF3EE]/70 p-4 hover:bg-[#EEF3EE] transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#426B55] shadow-xs">
                  <MessageCircleHeart className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-[#303B35]">Talk to MindMate</span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#426B55] transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/moods"
              className="group flex items-center justify-between rounded-2xl border border-[#CCE0EC] bg-[#E5EFF5]/70 p-4 hover:bg-[#E5EFF5] transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#466F89] shadow-xs">
                  <SmilePlus className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-[#303B35]">Track my mood</span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#466F89] transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/journal"
              className="group flex items-center justify-between rounded-2xl border border-[#E6DAC2] bg-[#F2EBDD]/70 p-4 hover:bg-[#F2EBDD] transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#6D5F47] shadow-xs">
                  <BookOpen className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-[#303B35]">Write a journal</span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#6D5F47] transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/wellness"
              className="group flex items-center justify-between rounded-2xl border border-[#D8CEF0] bg-[#EAE5F4]/65 p-4 hover:bg-[#EAE5F4] transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#534175] shadow-xs">
                  <Wind className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-[#303B35]">Breathing exercises</span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#534175] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </section>

          {/* B. Wellness Overview */}
          <div className="grid gap-6 lg:grid-cols-3">
            <DashboardCard
              className="lg:col-span-2"
              title="Weekly Mood Overview"
              subtitle="Your emotional rhythm across recent check-ins"
              action={
                <Link to="/moods" className="text-xs font-semibold text-[#426B55] hover:underline">
                  Full Charts
                </Link>
              }
            >
              <MoodTrendChart entries={weeklyEntries} height={210} />
            </DashboardCard>

            <div className="grid gap-4">
              <ProgressCard
                icon={BookOpen}
                label="Journal Entries"
                value={stats?.journal_count ?? 0}
                hint="Private reflections saved"
                tone="beige"
              />
              <ProgressCard
                icon={Target}
                label="Wellness Goals"
                value={`${stats?.goals_completed ?? 0} / ${stats?.goals_total ?? 0}`}
                hint={
                  stats?.goals_total
                    ? `${stats.goals_pending} pending goal(s)`
                    : 'Set your first wellness goal'
                }
                tone="sage"
              />
              <ProgressCard
                icon={Sparkles}
                label="Weekly Check-ins"
                value={stats?.weekly_mood_count ?? 0}
                hint={`${stats?.conversations_count ?? 0} AI conversation(s) saved`}
                tone="lavender"
              />
            </div>
          </div>

          {/* E. Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            <DashboardCard
              title="Recent Conversations"
              action={
                <Link to="/chat" className="text-xs font-semibold text-[#426B55] hover:underline">
                  Open Companion
                </Link>
              }
            >
              {conversations.length > 0 ? (
                <div className="space-y-3">
                  {conversations.slice(0, 3).map((conv) => (
                    <Link
                      key={conv.id}
                      to={`/chat?id=${conv.id}`}
                      className="block rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4]/70 p-4 hover:bg-[#EEF3EE]/60 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#303B35]">{conv.title}</p>
                        <span className="shrink-0 text-xs text-[#849087]">
                          {new Date(conv.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                      {conv.last_message_preview && (
                        <p className="mt-1 truncate text-xs text-[#849087]">
                          {conv.last_message_preview}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#C7DACD] bg-[#F7F8F4] p-6 text-center text-sm text-[#849087]">
                  No conversations yet.{' '}
                  <Link to="/chat" className="font-semibold text-[#426B55] hover:underline">
                    Say hello to MindMate
                  </Link>
                </div>
              )}
            </DashboardCard>

            <DashboardCard
              title="Recent Journal Entries"
              action={
                <Link to="/journal" className="text-xs font-semibold text-[#426B55] hover:underline">
                  Open Journal
                </Link>
              }
            >
              {journals.length > 0 ? (
                <div className="space-y-3">
                  {journals.slice(0, 3).map((entry) => (
                    <Link
                      key={entry.id}
                      to="/journal"
                      className="block rounded-2xl border border-[#E6DAC2]/80 bg-[#FAF7F0] p-4 hover:bg-[#F2EBDD]/60 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#303B35]">{entry.title}</p>
                        <span className="shrink-0 text-xs text-[#849087]">
                          {new Date(entry.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#849087]">{entry.content}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#E6DAC2] bg-[#FAF7F0] p-6 text-center text-sm text-[#849087]">
                  Your journal is ready whenever you want to reflect.{' '}
                  <Link to="/journal" className="font-semibold text-[#426B55] hover:underline">
                    Write an entry
                  </Link>
                </div>
              )}
            </DashboardCard>
          </div>
        </>
      )}
    </div>
  );
}
