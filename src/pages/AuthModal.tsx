import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { UserRole } from '../types';
import { ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register';
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, desc?: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'login',
  onShowToast,
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [role, setRole] = useState<UserRole>('Student');
  const [name, setName] = useState('');
  const [enrollment, setEnrollment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollment.trim() || !password.trim()) {
      onShowToast('warning', 'Missing Fields', 'Please enter your Enrollment ID and Password.');
      return;
    }

    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login(enrollment.trim(), password.trim(), role);
        onShowToast('success', 'Logged In', 'Welcome back to Bahria Table!');
      } else {
        if (!name.trim()) {
          onShowToast('warning', 'Name Required', 'Please enter your full name.');
          setSubmitting(false);
          return;
        }
        await register({
          name: name.trim(),
          enrollment: enrollment.trim(),
          password: password.trim(),
          role,
          email: email.trim() || undefined,
        });
        onShowToast('success', 'Account Registered', 'Your campus account has been created.');
      }
      onClose();
    } catch (err: any) {
      onShowToast('error', 'Authentication Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'login' ? 'Sign In to Bahria Table' : 'Create Bahria Table Account'}
      subtitle="Role-Based Access Control (RBAC) authentication for cafeteria patrons and kitchen staff."
    >
      <div className="space-y-5 text-xs">
        {/* Tab switch */}
        <div className="flex bg-stone-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${
              mode === 'login' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${
              mode === 'register' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Select Your Role</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Student', 'Faculty', 'Cook', 'Admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 px-2 rounded-xl border text-center font-bold text-[11px] transition-all ${
                    role === r
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Your Full Name"
                required
                className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-zinc-900"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Enrollment / Staff ID No *
            </label>
            <input
              type="text"
              value={enrollment}
              onChange={(e) => setEnrollment(e.target.value)}
              placeholder="02-XXXXXX-XXX (e.g. 02-123456-789)"
              required
                className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-zinc-900"
            />
          </div>

          {(role === 'Admin' || role === 'Faculty' || mode === 'register') && (
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Official Email Address {role === 'Admin' || role === 'Faculty' ? '*' : '(Optional)'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu.pk"
                required={role === 'Admin' || role === 'Faculty'}
                className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-zinc-900"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
              className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-zinc-900"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-zinc-900 text-white font-semibold text-xs hover:bg-zinc-800 transition-colors disabled:opacity-50 shadow-xs flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
