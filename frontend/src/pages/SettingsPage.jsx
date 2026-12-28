import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Lock, Sliders, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import { PageHeader, Card, Button, Input, Select } from '../components/common/UI';
import { ConfirmDialog } from '../components/common/Modal';

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [prefs, setPrefs] = useState({
    dailyStudyGoalHours: user?.dailyStudyGoalHours ?? 3,
    preferredStudyTime: user?.preferredStudyTime || 'MORNING',
    preferredSessionMinutes: user?.preferredSessionMinutes ?? 45,
    preferredBreakMinutes: user?.preferredBreakMinutes ?? 10,
    learningStyle: user?.learningStyle || 'BALANCED',
    emailNotifications: user?.emailNotifications ?? true,
    studyReminders: user?.studyReminders ?? true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const updated = await userApi.updatePreferences({
        ...prefs,
        dailyStudyGoalHours: Number(prefs.dailyStudyGoalHours),
        preferredSessionMinutes: Number(prefs.preferredSessionMinutes),
        preferredBreakMinutes: Number(prefs.preferredBreakMinutes),
      });
      updateUser(updated);
      toast.success('Learning preferences saved.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update preferences.'));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPw(true);
    try {
      await userApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not change password.'));
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userApi.deleteAccount();
      await logout();
      toast.success('Your account has been deleted.');
      navigate('/');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete account.'));
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Customize your learning preferences, security credentials, and account settings."
      />

      {/* Learning Preferences */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink-900">Learning Preferences</h2>
            <p className="text-xs text-ink-500">Default goals used across your workspace and AI study planner.</p>
          </div>
        </div>

        <form onSubmit={handleSavePrefs} className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Daily Study Goal (hrs)"
              type="number"
              min="0.5"
              max="16"
              step="0.5"
              value={prefs.dailyStudyGoalHours}
              onChange={(e) => setPrefs({ ...prefs, dailyStudyGoalHours: e.target.value })}
            />
            <Input
              label="Focus Session (min)"
              type="number"
              min="15"
              max="180"
              step="5"
              value={prefs.preferredSessionMinutes}
              onChange={(e) => setPrefs({ ...prefs, preferredSessionMinutes: e.target.value })}
            />
            <Input
              label="Break Interval (min)"
              type="number"
              min="5"
              max="60"
              step="5"
              value={prefs.preferredBreakMinutes}
              onChange={(e) => setPrefs({ ...prefs, preferredBreakMinutes: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label="Preferred Study Time"
              value={prefs.preferredStudyTime}
              onChange={(e) => setPrefs({ ...prefs, preferredStudyTime: e.target.value })}
            >
              <option value="MORNING">Morning</option>
              <option value="AFTERNOON">Afternoon</option>
              <option value="EVENING">Evening</option>
              <option value="LATE_NIGHT">Late Night</option>
            </Select>
            <Select
              label="Learning Style"
              value={prefs.learningStyle}
              onChange={(e) => setPrefs({ ...prefs, learningStyle: e.target.value })}
            >
              <option value="BALANCED">Balanced</option>
              <option value="VISUAL">Visual</option>
              <option value="PRACTICE_FIRST">Practice First</option>
              <option value="READING_WRITING">Reading &amp; Notes</option>
            </Select>
          </div>

          <div className="pt-2 space-y-2.5">
            <label className="flex items-center gap-3 text-sm text-ink-700 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.emailNotifications}
                onChange={(e) => setPrefs({ ...prefs, emailNotifications: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Enable email summary notifications
            </label>
            <label className="flex items-center gap-3 text-sm text-ink-700 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.studyReminders}
                onChange={(e) => setPrefs({ ...prefs, studyReminders: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Enable daily study session reminders
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={savingPrefs}>
              <Save className="w-4 h-4" />
              Save Preferences
            </Button>
          </div>
        </form>
      </Card>

      {/* Password Change */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-xl bg-slate-100 text-ink-700 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink-900">Change Password</h2>
            <p className="text-xs text-ink-500">Use a strong password of at least 8 characters.</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              minLength={8}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={savingPw}>
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card className="p-6 border-rose-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-rose-700">Delete Account</h2>
            <p className="text-xs text-ink-500 mt-0.5">
              Permanently remove your profile, subjects, study plans, quizzes, and chat history.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteAccount}
        loading={deleting}
        confirmText="Permanently Delete"
        title="Delete Your Account?"
        message="This action cannot be undone. All of your subjects, topics, study plans, quizzes, analytics, and chat history will be permanently deleted."
      />
    </div>
  );
}
