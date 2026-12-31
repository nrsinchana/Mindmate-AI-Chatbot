import { useEffect, useState } from 'react';
import { Edit3, SmilePlus, Trash2, X } from 'lucide-react';
import { moodsApi } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import MoodSelector from '../components/MoodSelector';
import MoodBadge from '../components/MoodBadge';
import { MoodDistributionChart, MoodTrendChart } from '../components/MoodChart';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';

export default function MoodTrackerPage() {
  const [selectedMood, setSelectedMood] = useState('Happy');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const loadMoods = async () => {
    setLoading(true);
    try {
      const [monthRes, weekRes] = await Promise.all([moodsApi.monthly(), moodsApi.weekly()]);
      setMonthlyData(monthRes);
      setWeeklyData(weekRes);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Unable to load mood history.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMoods();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setToast(null);
    setSubmitting(true);
    try {
      if (editingId) {
        await moodsApi.update(editingId, { mood: selectedMood, note: note.trim() || null });
        setToast({ type: 'success', message: 'Mood check-in updated.' });
        setEditingId(null);
      } else {
        await moodsApi.create({ mood: selectedMood, note: note.trim() || null });
        setToast({ type: 'success', message: 'Mood check-in saved.' });
      }
      setNote('');
      await loadMoods();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to save mood check-in.' });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setSelectedMood(entry.mood);
    setNote(entry.note || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNote('');
  };

  const handleDelete = async (id) => {
    setToast(null);
    try {
      await moodsApi.remove(id);
      setToast({ type: 'success', message: 'Mood entry removed.' });
      await loadMoods();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete mood entry.' });
    }
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <header>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#303B35]">
          Your emotions matter.
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#849087]">
          Take a gentle moment to notice how you feel and observe your patterns over time.
        </p>
      </header>

      {toast && (
        <ToastNotification
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <DashboardCard
          className="lg:col-span-2"
          title={editingId ? 'Edit mood check-in' : 'How are you feeling right now?'}
          subtitle="Choose the emotion that feels closest to your current state"
          action={
            editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-[#849087] hover:bg-[#EEF3EE] hover:text-[#303B35] transition"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )
          }
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <MoodSelector value={selectedMood} onChange={setSelectedMood} />

            <div>
              <label htmlFor="moodNote" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                Optional Note
              </label>
              <textarea
                id="moodNote"
                rows={2}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What's on your mind right now? (e.g., Finished a tough assignment, slept well...)"
                className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] px-4 py-3 text-sm text-[#303B35] placeholder:text-[#849087] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#789B83] px-6 py-3 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition disabled:opacity-60"
            >
              <SmilePlus className="h-4 w-4" />
              {submitting ? 'Saving...' : editingId ? 'Update Mood' : 'Save Mood'}
            </button>
          </form>
        </DashboardCard>

        <DashboardCard
          tone="mist"
          title="Today's Check-In"
          subtitle="Your most recent mood recorded today"
        >
          {loading ? (
            <LoadingSpinner label="Checking today's mood..." size="sm" />
          ) : monthlyData?.today_mood ? (
            <div className="space-y-3">
              <MoodBadge mood={monthlyData.today_mood.mood} />
              {monthlyData.today_mood.note && (
                <p className="rounded-2xl bg-white/80 p-3.5 text-sm text-[#303B35] leading-relaxed">
                  &ldquo;{monthlyData.today_mood.note}&rdquo;
                </p>
              )}
              <p className="text-xs text-[#849087]">
                Logged at{' '}
                {new Date(monthlyData.today_mood.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#849087] leading-relaxed">
              You haven&apos;t logged a mood today yet. Whenever you&apos;re ready, pick an emoji on
              the left.
            </p>
          )}
        </DashboardCard>
      </div>

      {/* Recharts Visualizations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardCard
          title="Weekly Mood Chart"
          subtitle="Your last 7 days of mood check-ins"
        >
          {loading ? (
            <LoadingSpinner label="Loading weekly chart..." size="sm" />
          ) : (
            <MoodTrendChart entries={weeklyData?.entries || []} height={230} />
          )}
        </DashboardCard>

        <DashboardCard
          title="Mood Distribution (30 Days)"
          subtitle={`${monthlyData?.entries?.length || 0} check-in(s) recorded this month`}
        >
          {loading ? (
            <LoadingSpinner label="Loading distribution..." size="sm" />
          ) : (
            <MoodDistributionChart distribution={monthlyData?.distribution || {}} height={230} />
          )}
        </DashboardCard>
      </div>

      <DashboardCard
        title="Monthly Mood History"
        subtitle="Trend across your last 30 days of check-ins"
      >
        {loading ? (
          <LoadingSpinner label="Loading monthly trend..." size="sm" />
        ) : (
          <MoodTrendChart entries={monthlyData?.entries || []} height={240} />
        )}
      </DashboardCard>

      {/* Weekly History List */}
      <DashboardCard title="Recent Check-Ins (7 Days)">
        {loading ? (
          <LoadingSpinner label="Loading entries..." size="sm" />
        ) : !weeklyData?.entries?.length ? (
          <p className="text-sm text-[#849087]">No mood entries recorded in the past 7 days.</p>
        ) : (
          <div className="divide-y divide-[#EEF3EE]">
            {weeklyData.entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <MoodBadge mood={entry.mood} />
                    <span className="text-xs text-[#849087]">
                      {new Date(entry.created_at).toLocaleString()}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1.5 text-sm text-[#303B35]/90">{entry.note}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(entry)}
                    className="rounded-xl p-2 text-[#849087] hover:bg-[#EAE5F4] hover:text-[#534175] transition"
                    aria-label="Edit mood entry"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="rounded-xl p-2 text-[#849087] hover:bg-[#FAF1EF] hover:text-[#8B4A42] transition"
                    aria-label="Delete mood entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </DashboardCard>
    </div>
  );
}
