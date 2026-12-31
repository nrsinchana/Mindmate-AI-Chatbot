import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, LogOut, Shield, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import DashboardCard from '../components/DashboardCard';
import ToastNotification from '../components/ToastNotification';

export default function ProfilePage() {
  const { user, setUser, logout, clearSession } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [allowAiMoodContext, setAllowAiMoodContext] = useState(
    Boolean(user?.allow_ai_mood_context ?? true)
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setToast(null);
    setSavingProfile(true);
    try {
      const updated = await profileApi.update({
        full_name: fullName.trim(),
        email: email.trim(),
        allow_ai_mood_context: allowAiMoodContext,
      });
      setUser(updated);
      setToast({ type: 'success', message: 'Profile and privacy settings updated.' });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setToast(null);
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setToast({
        type: 'error',
        message: 'New password must be at least 8 characters with letters and numbers.',
      });
      return;
    }
    setSavingPassword(true);
    try {
      await profileApi.update({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setToast({ type: 'success', message: 'Password changed successfully.' });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to change password.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setToast(null);
    try {
      await profileApi.deleteAccount();
      clearSession();
      navigate('/');
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete account.' });
      setDeleting(false);
      setConfirmDeleteOpen(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <header>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#303B35]">
          Profile &amp; Settings
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#849087]">
          Manage your personal details, privacy preferences, and security.
        </p>
      </header>

      {toast && (
        <ToastNotification
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <DashboardCard title="Account & Privacy Preferences">
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profileName" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-[#849087]" />
                <input
                  id="profileName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] py-2.5 pl-10 pr-4 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
                />
              </div>
            </div>
            <div>
              <label htmlFor="profileEmail" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                Email Address
              </label>
              <input
                id="profileEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] px-4 py-2.5 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-[#D8CEF0]/70 bg-[#EAE5F4]/40 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={allowAiMoodContext}
              onChange={(e) => setAllowAiMoodContext(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#C7DACD] text-[#426B55] focus:ring-[#789B83]"
            />
            <div>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-[#303B35]">
                <Shield className="h-4 w-4 text-[#534175]" />
                Share recent mood check-in with MindMate AI
              </span>
              <p className="mt-0.5 text-xs text-[#849087]">
                When enabled, your most recent mood label is shared as context to make AI replies
                more supportive.
              </p>
            </div>
          </label>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-full bg-[#789B83] px-6 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </DashboardCard>

      <DashboardCard title="Change Password">
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="curPass" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#849087]" />
                <input
                  id="curPass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] py-2.5 pl-10 pr-4 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
                />
              </div>
            </div>
            <div>
              <label htmlFor="newPass" className="block text-xs font-semibold text-[#303B35] mb-1.5">
                New Password
              </label>
              <input
                id="newPass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, letters + numbers"
                className="w-full rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] px-4 py-2.5 text-sm text-[#303B35] focus:border-[#789B83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#789B83]/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword || !currentPassword || !newPassword}
            className="rounded-full border border-[#C7DACD] bg-[#EEF3EE] px-6 py-2.5 text-sm font-semibold text-[#426B55] hover:bg-[#E3ECE6] transition disabled:opacity-50"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </DashboardCard>

      <div className="rounded-3xl border border-[#E8CFCB] bg-white p-6 shadow-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading text-base font-semibold text-[#303B35]">
            Session &amp; Account Removal
          </h2>
          <p className="mt-1 text-xs text-[#849087]">
            Deleting your account permanently removes your profile, chats, moods, journals, and goals.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-[#E3ECE6] bg-[#F7F8F4] px-4 py-2.5 text-sm font-semibold text-[#303B35] hover:bg-[#EEF3EE] transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#B36A62] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9B5750] transition"
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Permanently delete your account?"
        description="This action cannot be undone. All your conversations, mood entries, journal entries, and wellness goals will be erased."
        confirmLabel="Yes, Delete Everything"
        danger
        loading={deleting}
        onConfirm={handleDeleteAccount}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
