import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Save, Lock } from 'lucide-react';
import { api, formatDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [defaultReq, setDefaultReq] = useState(user?.defaultRequiredPercentage ?? 75);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        name: name.trim(),
        defaultRequiredPercentage: Number(defaultReq) || 75,
      });
      refreshUser(res.user);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await api.updatePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Could not update password.');
    } finally {
      setSavingPass(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="space-y-6 max-w-2xl animate-fade-up">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#929292]">
          Manage your profile, default attendance target, and account security.
        </p>
      </div>

      {/* Profile */}
      <form onSubmit={handleSaveProfile} className="surface-card p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#F5F5F5]">Profile Preferences</h2>
          <p className="text-xs text-[#929292] mt-0.5">
            Member since {formatDate(user?.createdAt)}.
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#929292] mb-1.5">Full Name</label>
          <input
            type="text"
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#929292] mb-1.5">Email Address</label>
          <input
            type="email"
            className="input-field opacity-60 cursor-not-allowed"
            value={user?.email || ''}
            disabled
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#929292] mb-1.5">
            Default Required Attendance (%)
          </label>
          <input
            type="number"
            min="1"
            max="100"
            className="input-field tabular max-w-[160px]"
            value={defaultReq}
            onChange={(e) => setDefaultReq(e.target.value)}
            required
          />
          <p className="mt-1 text-[11px] text-[#5F5F5F]">
            Used as the default target when adding new subjects and calculating overall status.
          </p>
        </div>

        <div className="pt-2">
          <button type="submit" disabled={savingProfile} className="btn-primary">
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Password */}
      <form onSubmit={handleChangePassword} className="surface-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#C5A46D]" />
          <h2 className="text-base font-semibold text-[#F5F5F5]">Change Password</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#929292] mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              className="input-field"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#929292] mb-1.5">New Password</label>
            <input
              type="password"
              className="input-field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
        </div>

        <div className="pt-1">
          <button type="submit" disabled={savingPass} className="btn-ghost">
            {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Session */}
      <div className="surface-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-medium text-[#F5F5F5]">Session</h2>
          <p className="text-xs text-[#929292] mt-0.5">
            Sign out of your account on this device.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#E47777]/30 bg-[#E47777]/10 text-[#E47777] text-sm font-medium px-4 py-2 hover:bg-[#E47777]/20 transition-colors self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
