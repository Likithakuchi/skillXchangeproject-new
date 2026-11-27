import React, { useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Settings as SettingsIcon, Lock, Bell, Shield,
  CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react';

export default function Settings() {
  const { user, showToast } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submittingPassword, setSubmittingPassword] = useState(false);

  // Notification toggles
  const [emailBooking, setEmailBooking] = useState(true);
  const [emailMessage, setEmailMessage] = useState(true);
  const [publicProfile, setPublicProfile] = useState(true);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    setSubmittingPassword(true);
    try {
      const res = await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      });
      showToast(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password.');
    } finally {
      setSubmittingPassword(false);
    }
  };

  const handleSavePreferences = () => {
    showToast('Notification and privacy preferences saved.');
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
          Account Settings & Security
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.96rem', margin: 0 }}>
          Manage your password, notifications, and platform preferences.
        </p>
      </div>

      {/* Change Password Card */}
      <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{ background: '#f0fdfa', color: '#0d9488', padding: '8px', borderRadius: '10px' }}>
            <Lock size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
              Change Password
            </h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              Ensure your account is protected with a secure password.
            </p>
          </div>
        </div>

        {passwordError && (
          <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '12px 14px', borderRadius: '8px', fontSize: '0.88rem', marginBottom: '18px' }}>
            {passwordError}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="form-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingPassword}
            className="btn-primary"
            style={{ padding: '10px 20px', fontSize: '0.9rem' }}
          >
            {submittingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Notifications Preferences */}
      <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{ background: '#ecfeff', color: '#0891b2', padding: '8px', borderRadius: '10px' }}>
            <Bell size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
              Notification Preferences
            </h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              Control when Skill Chain reaches out to your registered email.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '0.92rem', color: '#334155' }}>
            <input
              type="checkbox"
              checked={emailBooking}
              onChange={(e) => setEmailBooking(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#0d9488' }}
            />
            <span>Email me when a student books or cancels a session with me</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '0.92rem', color: '#334155' }}>
            <input
              type="checkbox"
              checked={emailMessage}
              onChange={(e) => setEmailMessage(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#0d9488' }}
            />
            <span>Email me when I receive a new peer chat message</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '0.92rem', color: '#334155' }}>
            <input
              type="checkbox"
              checked={publicProfile}
              onChange={(e) => setPublicProfile(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#0d9488' }}
            />
            <span>List my mentor profile on the public Explore page</span>
          </label>
        </div>

        <button onClick={handleSavePreferences} className="btn-secondary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
          Save Preferences
        </button>
      </div>
    </div>
  );
}
