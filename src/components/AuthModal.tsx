import React, { useState } from 'react';
import { X, User, Mail, Phone, CheckCircle, AlertCircle, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface AuthModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  isDark,
  onClose,
  onSuccess,
  onShowToast,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const errs: { name?: string; email?: string; phone?: string } = {};

    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = 'Please enter a valid email address (e.g. user@gmail.com).';
    }

    const phoneClean = phone.replace(/\D/g, '');
    if (phoneClean.length !== 10) {
      errs.phone = 'Phone number must be exactly 10 digits.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await fetch('/api/log-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.replace(/\D/g, ''),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication error.');
      }

      const userProfile: UserProfile = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.replace(/\D/g, ''),
        loggedInAt: new Date().toISOString(),
      };

      localStorage.setItem('cuegen_user', JSON.stringify(userProfile));
      onSuccess(userProfile);
      onShowToast('Authentication successful! Logged into CUEGEN AI.', 'success');
      onClose();
    } catch (err: any) {
      onShowToast(err.message || 'Failed to authenticate.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-md p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} relative`}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-xl transition-all ${
            isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-black'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-heading font-black text-2xl text-slate-900 dark:text-slate-100">
            Welcome to CUEGEN AI
          </h3>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Enter details to unlock full 18-platform master prompt generation & history.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Field */}
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-2.5 text-sm ${getNeumorphicInsetStyle(isDark)}`}
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                placeholder="alex@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-2.5 text-sm ${getNeumorphicInsetStyle(isDark)}`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
              </p>
            )}
          </div>

          {/* Phone Field */}
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Phone Number (10 Digits)
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="tel"
                placeholder="9876543210"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, ''));
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-2.5 text-sm ${getNeumorphicInsetStyle(isDark)}`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
              </p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`w-full ${getNeumorphicButtonStyle(isDark, 'accent')} py-3`}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Authenticating...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Access Intent Studio</span>
                </div>
              )}
            </button>
          </div>

          <p className={`text-[11px] text-center mt-3 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Data securely synced with CUEGEN Sheets API. Zero spam.
          </p>
        </form>
      </div>
    </div>
  );
};
