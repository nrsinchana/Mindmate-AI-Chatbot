import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Plus, Sparkles, Target, Trash2 } from 'lucide-react';
import { goalsApi, recommendationsApi } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';

export default function WellnessPage() {
  const [recommendations, setRecommendations] = useState(null);
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingGoal, setSavingGoal] = useState(false);
  const [toast, setToast] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [recRes, goalsRes] = await Promise.all([recommendationsApi.get(), goalsApi.list()]);
      setRecommendations(recRes);
      setGoals(goalsRes);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Unable to load wellness goals.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    setToast(null);
    setSavingGoal(true);
    try {
      await goalsApi.create({ goal: newGoal.trim() });
      setNewGoal('');
      setToast({ type: 'success', message: 'Wellness goal added.' });
      await loadData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to add wellness goal.' });
    } finally {
      setSavingGoal(false);
    }
  };

  const toggleGoal = async (goal) => {
    setToast(null);
    try {
      const nextStatus = goal.status === 'active' ? 'completed' : 'active';
      await goalsApi.update(goal.id, { status: nextStatus });
      await loadData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update goal.' });
    }
  };

  const deleteGoal = async (id) => {
    setToast(null);
    try {
      await goalsApi.remove(id);
      await loadData();
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete goal.' });
    }
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <header>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#303B35]">
          Wellness Goals &amp; Gentle Habits
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#849087]">
          Personalized everyday practices shaped by your real mood history and personal goals.
        </p>
      </header>

      {toast && (
        <ToastNotification
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {recommendations?.disclaimer && (
        <div className="rounded-2xl border border-[#D8CEF0] bg-[#EAE5F4]/55 px-4 py-3 text-xs text-[#534175]">
          <strong>Note:</strong> {recommendations.disclaimer}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <DashboardCard title="Your Wellness Goals" subtitle="Add small, realistic intentions">
          <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-[#426B55]">
            <Target className="h-4 w-4" />
            <span>{goals.filter((g) => g.status === 'active').length} active goal(s)</span>
          </div>

          <form onSubmit={handleAddGoal} className="flex gap-2">
            <input
              type="text"
              maxLength={255}
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="e.g., Improve sleep routine"
              className="flex-1 rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] px-3.5 py-2.5 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
            />
            <button
              type="submit"
              disabled={savingGoal || !newGoal.trim()}
              className="inline-flex items-center justify-center rounded-2xl bg-[#789B83] px-3.5 py-2.5 text-white hover:bg-[#426B55] transition disabled:opacity-50"
              aria-label="Add goal"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {goals.length === 0 ? (
              <p className="text-xs text-[#849087] py-4 text-center">
                Add a goal (e.g., &ldquo;Manage exam stress&rdquo;, &ldquo;Better sleep&rdquo;, &ldquo;Daily focus&rdquo;) to tailor your recommendations.
              </p>
            ) : (
              goals.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4]/70 px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleGoal(g)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    {g.status === 'completed' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#426B55]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[#789B83]" />
                    )}
                    <span
                      className={`text-sm truncate ${
                        g.status === 'completed'
                          ? 'line-through text-[#849087]'
                          : 'text-[#303B35] font-medium'
                      }`}
                    >
                      {g.goal}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    className="rounded-lg p-1 text-[#849087] hover:bg-[#FAF1EF] hover:text-[#8B4A42] transition"
                    aria-label="Delete goal"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </DashboardCard>

        <section className="lg:col-span-2">
          {loading ? (
            <LoadingSpinner label="Personalizing your wellness practices..." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recommendations?.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E3ECE6] bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3EE] px-3 py-1 text-xs font-semibold text-[#426B55]">
                        <Sparkles className="h-3 w-3" />
                        {item.category}
                      </span>
                      <span className="text-xs font-medium text-[#849087]">{item.duration}</span>
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-semibold text-[#303B35]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#849087]">{item.description}</p>
                  </div>
                  <p className="mt-4 border-t border-[#EEF3EE] pt-3 text-xs font-medium text-[#426B55]">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
