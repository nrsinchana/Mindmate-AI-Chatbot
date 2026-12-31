import { useEffect, useState } from 'react';
import { BookOpen, Plus, Search, X } from 'lucide-react';
import { journalApi } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import JournalCard from '../components/JournalCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';

export default function JournalPage() {
  const [entries, setEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadEntries = async (query = '') => {
    setLoading(true);
    try {
      const data = await journalApi.list(query);
      setEntries(data);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Unable to load journal entries.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadEntries(searchQuery);
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setToast(null);
    if (!title.trim() || !content.trim()) {
      setToast({ type: 'error', message: 'Please add both a title and your reflection.' });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await journalApi.update(editingId, {
          title: title.trim(),
          content: content.trim(),
        });
        setToast({ type: 'success', message: 'Journal entry updated.' });
      } else {
        await journalApi.create({
          title: title.trim(),
          content: content.trim(),
        });
        setToast({ type: 'success', message: 'Journal entry saved.' });
      }
      resetForm();
      await loadEntries(searchQuery);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to save journal entry.' });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await journalApi.remove(deleteTarget.id);
      if (editingId === deleteTarget.id) resetForm();
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Journal entry deleted.' });
      await loadEntries(searchQuery);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete journal entry.' });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <header>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#303B35]">
          Your thoughts deserve a space.
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#849087]">
          A quiet, private journal to untangle your thoughts at your own pace.
        </p>
      </header>

      {toast && (
        <ToastNotification
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Distraction-free Warm Beige & Soft Lavender Editor */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[2rem] border border-[#E6DAC2] bg-gradient-to-br from-[#FAF7F0] via-white to-[#F6F4FB] p-6 sm:p-8 shadow-card space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAE5F4] text-[#534175]">
              <BookOpen className="h-4 w-4" />
            </div>
            <h2 className="font-heading text-lg font-semibold text-[#303B35]">
              {editingId ? 'Edit Reflection' : 'New Reflection'}
            </h2>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[#849087] hover:bg-[#F2EBDD] hover:text-[#303B35] transition"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <input
          type="text"
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give this reflection a title..."
          className="w-full rounded-2xl border border-[#E6DAC2] bg-white/90 px-4 py-3 font-heading text-base font-semibold text-[#303B35] placeholder:text-[#849087] focus:border-[#789B83] focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
        />

        <textarea
          rows={7}
          maxLength={10000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Let your thoughts flow freely here—no judgment, no rush..."
          className="w-full rounded-2xl border border-[#E6DAC2] bg-white/90 px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#303B35] placeholder:text-[#849087] focus:border-[#789B83] focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#789B83] px-6 py-3 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
          </button>
        </div>
      </form>

      {/* Search & Previous Entries */}
      <div className="space-y-5">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-[#849087]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value === '') loadEntries('');
              }}
              placeholder="Search your journal by title or keyword..."
              className="w-full rounded-full border border-[#E3ECE6] bg-white py-3 pl-11 pr-4 text-sm text-[#303B35] placeholder:text-[#849087] focus:border-[#789B83] focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-full border border-[#C7DACD] bg-[#EEF3EE] px-6 py-3 text-sm font-semibold text-[#426B55] hover:bg-[#E3ECE6] transition"
          >
            Search
          </button>
        </form>

        {loading ? (
          <LoadingSpinner label="Loading your reflections..." />
        ) : entries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#E6DAC2] bg-[#FAF7F0]/70 p-12 text-center text-sm text-[#849087]">
            {searchQuery
              ? 'No journal entries matched your search.'
              : 'Your journal is empty. Write your first reflection above whenever you feel ready.'}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {entries.map((entry) => (
              <JournalCard
                key={entry.id}
                entry={entry}
                onEdit={startEdit}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete journal entry?"
        description="This entry will be permanently removed from your account."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
