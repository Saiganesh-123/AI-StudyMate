import React, { useState } from 'react';
import { Save, GraduationCap, Mail, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import { PageHeader, Card, Button, Input, Textarea } from '../components/common/UI';
import { formatDate, getInitials } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    avatarUrl: user?.avatarUrl || '',
    institution: user?.institution || '',
    major: user?.major || '',
    academicYear: user?.academicYear || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userApi.updateProfile(form);
      updateUser(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="Student Profile" subtitle="Manage your personal information and academic background." />

      <div className="grid md:grid-cols-12 gap-6">
        <Card className="md:col-span-4 p-6 flex flex-col items-center text-center h-fit">
          <div className="w-20 h-20 rounded-full bg-brand-600 text-white text-2xl font-display font-bold flex items-center justify-center ring-4 ring-brand-100">
            {getInitials(user?.fullName)}
          </div>
          <h2 className="mt-4 text-lg font-bold text-ink-900">{user?.fullName}</h2>
          <p className="text-sm text-ink-500">{user?.major || 'Student'}</p>

          <div className="w-full mt-6 pt-5 border-t border-slate-100 space-y-3 text-left text-xs text-ink-600">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-ink-400 shrink-0" />
              <span className="truncate">{user?.email}</span>
            </div>
            {user?.institution && (
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-ink-400 shrink-0" />
                <span className="truncate">{user.institution}</span>
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-ink-400 shrink-0" />
              <span>Joined {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </Card>

        <Card className="md:col-span-8 p-6">
          <h3 className="text-base font-bold text-ink-900 mb-5">Personal Information</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Institution / University"
                placeholder="e.g. National Institute of Technology"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
              />
              <Input
                label="Major / Program"
                placeholder="e.g. Computer Science"
                value={form.major}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Academic Year"
                placeholder="e.g. 3rd Year / Semester 6"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              />
              <Input
                label="Avatar URL (Optional)"
                placeholder="https://…"
                value={form.avatarUrl}
                onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              />
            </div>
            <Textarea
              label="Short Bio"
              rows={3}
              placeholder="Share your study goals or upcoming exams…"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving}>
                <Save className="w-4 h-4" />
                Save Profile
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
