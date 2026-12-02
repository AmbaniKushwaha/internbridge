import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { AuthShell } from '../../components/auth/AuthShell';
import { Modal } from '../../components/common/Modal';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const LoginPage = () => {
  const { currentUser, login, addToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const getDashboardPathForRole = (r) => {
    if (r === 'student') return '/student/dashboard';
    if (r === 'business') return '/business/dashboard';
    if (r === 'admin') return '/admin/dashboard';
    return '/';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim()) {
      setErrorMessage('Please enter your account email.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your account password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const loggedUser = await login(email.trim(), role, password);
      if (loggedUser) {
        const actualRole = loggedUser?.role || role;
        const targetPath = location.state?.from || getDashboardPathForRole(actualRole);
        navigate(targetPath, { replace: true });
      }
    } catch (err) {
      const msg = err.message || 'Authentication failed. Please check your credentials.';
      setErrorMessage(msg);
      addToast('Sign In Error', msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setForgotModalOpen(false);
    addToast(
      'Password Reset Link Sent',
      `Simulated instructions sent to ${forgotEmail || 'your email'}. Check your inbox.`,
      'info'
    );
  };

  return (
    <AuthShell
      badgeText="Welcome Back"
      welcomeTitle="Welcome Back to InternBridge"
      welcomeSubtitle="Continue your journey. Connect, collaborate and build something meaningful."
      highlights={[
        'Verified student & squad project matching',
        'Direct collaboration with business founders',
        'Portfolio-first opportunity discovery',
      ]}
    >
      <div className="space-y-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="space-y-1.5"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Sign in to your account
          </h1>
          <p className="text-sm text-slate-500">
            Welcome back! Please enter your details.
          </p>
        </motion.div>

        {/* Active Session Banner */}
        {currentUser && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-2xl flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                Signed in as {currentUser.name}
              </div>
              <div className="text-[11px] text-[#1463E8] font-medium capitalize">
                Role: {currentUser.role}
              </div>
            </div>
            <Link
              to={getDashboardPathForRole(currentUser.role)}
              className="text-xs font-semibold text-white bg-gradient-to-r from-[#1463E8] to-indigo-600 hover:from-blue-600 hover:to-indigo-500 px-3.5 py-2 rounded-full whitespace-nowrap shadow-xs transition-all"
            >
              Go to Workspace &rarr;
            </Link>
          </motion.div>
        )}

        {/* Error Alert Banner */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">{errorMessage}</div>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role Selection */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Sign In As
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100/90 rounded-xl border border-slate-200/80">
              {['student', 'business', 'admin'].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => {
                    setRole(r);
                    setErrorMessage('');
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                    role === r
                      ? 'bg-white text-[#1463E8] shadow-xs ring-1 ring-blue-100 font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Email */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
          >
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative group">
              <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'student' ? 'e.g. rohan.verma@college.edu' : 'e.g. contact@techretail.in'}
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 pl-10 pr-4 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>
          </motion.div>

          {/* Password */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22 }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-slate-700">
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-xs font-semibold text-[#1463E8] hover:text-indigo-700 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative group">
              <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 pl-10 pr-10 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.28 }}
            className="pt-1"
          >
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-6 rounded-full bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-[#1463E8]/25 hover:shadow-xl hover:shadow-[#1463E8]/35 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Sign In to {role.toUpperCase()} Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.div>

          <div className="text-center text-xs sm:text-sm text-slate-500 pt-4 border-t border-slate-100">
            Don&apos;t have an account yet?{' '}
            <Link to="/register" className="font-semibold text-[#1463E8] hover:text-indigo-700 hover:underline">
              Create an account
            </Link>
          </div>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <Modal
          isOpen={forgotModalOpen}
          onClose={() => setForgotModalOpen(false)}
          title="Reset Password"
          description="Enter your email to receive a password reset link."
        >
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">Your Email</label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#1463E8] to-indigo-600 hover:from-blue-600 hover:to-indigo-500 rounded-full cursor-pointer shadow-sm"
              >
                Send Reset Link
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AuthShell>
  );
};
