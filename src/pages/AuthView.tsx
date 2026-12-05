import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { BrandMark } from '../components/BrandMark';

interface AuthViewProps {
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, desc?: string) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onShowToast }) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login fields
  const [loginEnrollment, setLoginEnrollment] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields
  const [signupEnrollment, setSignupEnrollment] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupRole, setSignupRole] = useState<UserRole>('Student');

  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEnrollment.trim() || !loginPassword.trim()) {
      onShowToast('warning', 'Missing Credentials', 'Please enter your Enrollment ID and Password.');
      return;
    }

    try {
      setSubmitting(true);
      await login(loginEnrollment.trim(), loginPassword.trim());
      onShowToast('success', 'Welcome Back', 'Successfully signed in to Bahria Table.');
    } catch (err: any) {
      onShowToast('error', 'Login Failed', err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupEnrollment.trim() || !signupPassword.trim()) {
      onShowToast('warning', 'Missing Fields', 'Enrollment Number and Password are required.');
      return;
    }

    try {
      setSubmitting(true);
      await register({
        enrollment: signupEnrollment.trim(),
        password: signupPassword.trim(),
        name: signupName.trim() || undefined as any,
        role: signupRole,
      });
      onShowToast('success', 'Account Registered', 'Your campus profile was created and signed in.');
    } catch (err: any) {
      onShowToast('error', 'Registration Failed', err.message || 'Could not complete registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#243b53] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center space-y-4 text-center">
          <BrandMark size="large" />
          <p className="max-w-sm text-xs font-normal leading-relaxed text-zinc-500">
            Bahria University Cafeteria & Kitchen Management System
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-xs p-6 space-y-6">
          {/* Mode Switcher */}
          <div className="flex p-1 bg-zinc-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Enrollment / Staff ID
                </label>
                <input
                  type="text"
                  value={loginEnrollment}
                  onChange={(e) => setLoginEnrollment(e.target.value)}
                  placeholder="e.g. 02-123456-789"
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-50/80 rounded-xl border border-zinc-200 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-zinc-900 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-zinc-700">
                    Password
                  </label>
                </div>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-50/80 rounded-xl border border-zinc-200 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-zinc-900 focus:bg-white transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors disabled:opacity-50 shadow-xs mt-2"
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Enrollment / Student ID *
                </label>
                <input
                  type="text"
                  value={signupEnrollment}
                  onChange={(e) => setSignupEnrollment(e.target.value)}
                  placeholder="e.g. 02-123456-789"
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-50/80 rounded-xl border border-zinc-200 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-zinc-900 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Password *
                </label>
                <input
                  type="password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-50/80 rounded-xl border border-zinc-200 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-zinc-900 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Full Name (Optional)
                </label>
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="e.g. Your Full Name"
                  className="w-full px-3.5 py-2.5 bg-zinc-50/80 rounded-xl border border-zinc-200 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-zinc-900 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Campus Role
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Student', 'Faculty', 'Cook', 'Admin'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSignupRole(r)}
                      className={`py-2 px-1.5 rounded-lg border text-center text-xs font-medium transition-colors ${
                        signupRole === r
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors disabled:opacity-50 shadow-xs mt-2"
              >
                {submitting ? 'Creating account...' : 'Create Account & Sign In'}
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
