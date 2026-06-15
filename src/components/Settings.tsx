import React, { useState } from 'react';
import { Save, KeyRound, Bell, Sliders, CheckCircle, ShieldAlert, Sparkles, User, HelpCircle } from 'lucide-react';

interface SettingsProps {
  currentUser: { fullName: string; email: string; role: string; securityQuestion?: string; hasSecurityRecovery?: boolean } | null;
  isDarkMode: boolean;
  onUpdateProfile: (data: { fullName: string; email: string; securityQuestion?: string; securityAnswer?: string }) => Promise<any>;
  onUpdateSecurity: (data: { currentPassword?: string; newPassword?: string }) => Promise<any>;
}

export default function Settings({
  currentUser,
  isDarkMode,
  onUpdateProfile,
  onUpdateSecurity
}: SettingsProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');

  // Success/error alarms
  const [profileSuccess, setProfileSuccess] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [securityErr, setSecurityErr] = useState('');

  // Form states
  const [profileForm, setProfileForm] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    securityQuestion: currentUser?.securityQuestion || 'What is your favorite book/city?',
    securityAnswer: ''
  });

  const [securityForm, setSecurityForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Notifications state
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    activityLogging: true,
    performanceReports: false
  });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileErr('');
    try {
      const res = await onUpdateProfile(profileForm);
      if (res) {
        setProfileSuccess('Profile configurations saved and synchronized successfully!');
        // clear recovery answer field
        setProfileForm(prev => ({ ...prev, securityAnswer: '' }));
      }
    } catch (err: any) {
      setProfileErr(err?.response?.data?.message || 'Failed to update profile settings.');
    }
  };

  const handleSecuritySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecuritySuccess('');
    setSecurityErr('');

    if (securityForm.newPassword !== securityForm.confirmPassword) {
      setSecurityErr('New passcodes inputs do not match.');
      return;
    }

    if (securityForm.newPassword.length < 6) {
      setSecurityErr('New passcode must be at least 6 characters in length.');
      return;
    }

    try {
      await onUpdateSecurity({
        currentPassword: securityForm.currentPassword,
        newPassword: securityForm.newPassword
      });
      setSecuritySuccess('Security password updated! Your account access is secured.');
      // Reset fields
      setSecurityForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err: any) {
      setSecurityErr(err?.response?.data?.message || 'Passcode adjustment failed.');
    }
  };

  return (
    <div id="settings-section" className="space-y-6">
      {/* Settings Navigation */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 space-x-6 text-sm">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 font-semibold transition-all border-b-2 flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'profile'
              ? 'border-blue-500 text-blue-500'
              : 'border-transparent hover:text-blue-500 text-slate-400'
          }`}
        >
          <User className="h-4.5 w-4.5" />
          <span>Profile Settings</span>
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`pb-3 font-semibold transition-all border-b-2 flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'security'
              ? 'border-blue-500 text-blue-500'
              : 'border-transparent hover:text-blue-500 text-slate-400'
          }`}
        >
          <KeyRound className="h-4.5 w-4.5" />
          <span>Security & Passwords</span>
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`pb-3 font-semibold transition-all border-b-2 flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'notifications'
              ? 'border-blue-500 text-blue-500'
              : 'border-transparent hover:text-blue-500 text-slate-400'
          }`}
        >
          <Bell className="h-4.5 w-4.5" />
          <span>SaaS Notifications</span>
        </button>
      </div>

      {/* 1. Profile Tab Panel */}
      {activeTab === 'profile' && (
        <div className={`p-6 rounded-3xl border ${
          isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-850 shadow-md'
        }`}>
          <h3 className="text-lg font-bold mb-4">Admins Profile configurations</h3>
          <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-lg">
            {profileSuccess && (
              <p className="text-xs font-bold text-emerald-500 p-2.5 rounded-xl border border-emerald-500/10 bg-emerald-500/5 flex items-center space-x-1">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{profileSuccess}</span>
              </p>
            )}
            {profileErr && (
              <p className="text-xs font-bold text-red-500 p-2.5 rounded-xl border border-red-500/10 bg-red-500/5 flex items-center space-x-1">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{profileErr}</span>
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-705 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Email Address</label>
              <input
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-705 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>

            <div className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-850 space-y-4">
              <div>
                <h4 className="text-sm font-bold flex items-center space-x-1.5 mb-1 text-indigo-400">
                  <HelpCircle className="h-4 w-4" />
                  <span>Security Recovery Question</span>
                </h4>
                <p className="text-xs text-slate-450 dark:text-slate-500 mb-3">
                  This question is utilized to reset credentials if password is lost.
                </p>
                <input
                  type="text"
                  required
                  placeholder="What is your favorite book/city?"
                  value={profileForm.securityQuestion}
                  onChange={(e) => setProfileForm({ ...profileForm, securityQuestion: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-800 border-slate-705 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                  } focus:outline-none`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Answer Key Response</label>
                <input
                  type="password"
                  placeholder="e.g. Springfield"
                  value={profileForm.securityAnswer}
                  onChange={(e) => setProfileForm({ ...profileForm, securityAnswer: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-800 border-slate-705 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Leave completely blank if you do not want to alter/override your existing recovery answer key.
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Configurations</span>
            </button>
          </form>
        </div>
      )}

      {/* 2. Security Tab Panel */}
      {activeTab === 'security' && (
        <div className={`p-6 rounded-3xl border ${
          isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-850 shadow-md'
        }`}>
          <h3 className="text-lg font-bold mb-4">Account Passcode Lock</h3>
          <form onSubmit={handleSecuritySubmit} className="space-y-4 max-w-lg">
            {securitySuccess && (
              <p className="text-xs font-bold text-emerald-500 p-2.5 rounded-xl border border-emerald-500/10 bg-emerald-500/5 flex items-center space-x-1">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{securitySuccess}</span>
              </p>
            )}
            {securityErr && (
              <p className="text-xs font-bold text-red-500 p-2.5 rounded-xl border border-red-500/10 bg-red-500/5 flex items-center space-x-1">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{securityErr}</span>
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Current Password</label>
              <input
                type="password"
                required
                value={securityForm.currentPassword}
                onChange={(e) => setSecurityForm({ ...securityForm, currentPassword: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-705 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                } focus:outline-none`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={securityForm.newPassword}
                  onChange={(e) => setSecurityForm({ ...securityForm, newPassword: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-805 border-slate-705 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={securityForm.confirmPassword}
                  onChange={(e) => setSecurityForm({ ...securityForm, confirmPassword: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-805 border-slate-705 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              <span>Modify Acc Password</span>
            </button>
          </form>
        </div>
      )}

      {/* 3. Notifications Tab Panel */}
      {activeTab === 'notifications' && (
        <div className={`p-6 rounded-3xl border ${
          isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-850 shadow-md'
        }`}>
          <h3 className="text-lg font-bold mb-4">SaaS System Notifications Alerts</h3>
          <p className="text-xs text-slate-450 dark:text-slate-550 mb-6">
            Configure system messaging and automated roll summaries delivery schedules.
          </p>

          <div className="space-y-5 max-w-lg">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-500/5 border border-indigo-550/10">
              <div>
                <p className="text-sm font-bold">Transmit Daily Roll Summaries via Email</p>
                <p className="text-[11px] text-slate-450 mt-0.5">Sends automated attendance records sheets to instructors each night.</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.emailAlerts}
                onChange={() => setNotifications({ ...notifications, emailAlerts: !notifications.emailAlerts })}
                className="w-5 h-5 rounded-md accent-blue-500 bg-slate-100 shrink-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-500/5 border border-indigo-550/10">
              <div>
                <p className="text-sm font-bold">Retain Audit System Logging Trails</p>
                <p className="text-[11px] text-slate-450 mt-0.5">Records administrator roll actions directly in recent school activities console.</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.activityLogging}
                onChange={() => setNotifications({ ...notifications, activityLogging: !notifications.activityLogging })}
                className="w-5 h-5 rounded-md accent-blue-500 bg-slate-100 shrink-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-500/5 border border-indigo-550/10">
              <div>
                <p className="text-sm font-bold">Mail Parent Progress Report Cards</p>
                <p className="text-[11px] text-slate-450 mt-0.5">Triggers automatic progress messages when a final exam evaluation is completed.</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.performanceReports}
                onChange={() => setNotifications({ ...notifications, performanceReports: !notifications.performanceReports })}
                className="w-5 h-5 rounded-md accent-blue-500 bg-slate-100 shrink-0 cursor-pointer"
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-dashed border-slate-105 dark:border-slate-800">
              <span className="text-[10px] uppercase font-black text-emerald-500 tracking-wider flex items-center space-x-1">
                <Sparkles className="h-4 w-4" />
                <span>Automatic Dynamic Live Save</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
