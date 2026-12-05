import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Avatar } from '../../components/ui/Avatar';
import {
  User,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Mail,
  ShieldCheck,
} from 'lucide-react';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'recovery', label: 'Password Recovery', icon: KeyRound },
];

export const StudentSettingsPage = () => {
  const { currentUser, currentStudent, addToast } = useApp();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('profile');

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwSubmitting, setPwSubmitting] = useState(false);

  // Password Recovery state (connects to existing simulated reset flow)
  const [recoveryEmail, setRecoveryEmail] = useState(currentUser?.email || '');
  const [recoverySent, setRecoverySent] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPwError('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setPwSubmitting(true);
    try {
      await api.auth.changePassword(currentPassword, newPassword);
      setPwSuccess('Your password has been updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      addToast('Password Updated', 'Your account password was changed successfully.', 'success');
    } catch (err) {
      setPwError(err.message || 'Unable to update password. Please verify your current password.');
    } finally {
      setPwSubmitting(false);
    }
  };

  const handleRecoverySubmit = (e) => {
    e.preventDefault();
    const targetEmail = recoveryEmail.trim() || currentUser?.email || 'your email';
    setRecoverySent(true);
    addToast(
      'Password Reset Link Sent',
      `Simulated instructions sent to ${targetEmail}. Check your inbox.`,
      'info'
    );
  };

  const displayName = currentUser?.name || currentStudent?.name || 'Student';
  const displayEmail = currentUser?.email || '';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] font-extrabold tracking-tight text-[#101B3C]">
          Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your profile and account security.
        </p>
      </div>

      {/* Main Content: Left Navigation + Right Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Settings Navigation */}
        <nav
          aria-label="Settings sections"
          className="md:col-span-4 lg:col-span-3 flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0"
        >
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-[#1769F5]'
                    : 'text-slate-600 hover:text-[#101B3C] hover:bg-slate-100/80'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#1769F5]' : 'text-slate-400'}`} />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Settings Panel */}
        <div className="md:col-span-8 lg:col-span-9 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-200">
          {/* A. Profile Settings */}
          {activeSection === 'profile' && (
            <section className="p-5 sm:p-6 lg:p-7 space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#101B3C]">Profile Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your basic account identity and link to update your student profile.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar
                    src={currentUser?.avatar}
                    name={displayName}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#101B3C] truncate">
                      {displayName}
                    </div>
                    {displayEmail && (
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{displayEmail}</span>
                      </div>
                    )}
                    {currentStudent?.course && (
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        {currentStudent.course}
                        {currentStudent.college ? ` · ${currentStudent.college}` : ''}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/student/profile')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1769F5] hover:bg-[#1258D4] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <span>Edit Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* B. Account Security (Change Password) */}
          {activeSection === 'security' && (
            <section className="p-5 sm:p-6 lg:p-7 space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1769F5] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#101B3C]">Account Security</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update your password to keep your InternBridge account secure.
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4 max-w-md pt-2 border-t border-slate-100">
                {pwError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{pwError}</span>
                  </div>
                )}

                {pwSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{pwSuccess}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="settings-current-pw" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="settings-current-pw"
                      type={showCurrentPw ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full text-sm px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1769F5] focus:ring-2 focus:ring-blue-500/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw((v) => !v)}
                      aria-label={showCurrentPw ? 'Hide current password' : 'Show current password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="settings-new-pw" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="settings-new-pw"
                      type={showNewPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full text-sm px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1769F5] focus:ring-2 focus:ring-blue-500/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((v) => !v)}
                      aria-label={showNewPw ? 'Hide new password' : 'Show new password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="settings-confirm-pw" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="settings-confirm-pw"
                      type={showConfirmPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full text-sm px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1769F5] focus:ring-2 focus:ring-blue-500/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw((v) => !v)}
                      aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={pwSubmitting}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1769F5] hover:bg-[#1258D4] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    {pwSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{pwSubmitting ? 'Saving...' : 'Save Password'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('recovery')}
                    className="text-xs font-semibold text-[#1769F5] hover:underline cursor-pointer text-left sm:text-right"
                  >
                    Forgot password?
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* C. Password Recovery */}
          {activeSection === 'recovery' && (
            <section className="p-5 sm:p-6 lg:p-7 space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1769F5] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#101B3C]">Password Recovery</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Request a password reset link using the existing recovery flow.
                  </p>
                </div>
              </div>

              <form onSubmit={handleRecoverySubmit} className="space-y-4 max-w-md pt-2 border-t border-slate-100">
                {recoverySent && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2 text-xs text-[#101B3C]">
                    <CheckCircle2 className="w-4 h-4 text-[#1769F5] shrink-0 mt-0.5" />
                    <span>
                      Reset instructions have been triggered for{' '}
                      <strong>{recoveryEmail.trim() || displayEmail}</strong>.
                    </span>
                  </div>
                )}

                <div>
                  <label htmlFor="settings-recovery-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Account Email
                  </label>
                  <input
                    id="settings-recovery-email"
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1769F5] focus:ring-2 focus:ring-blue-500/10"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1769F5] hover:bg-[#1258D4] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
