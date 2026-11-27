import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Settings, Save, Database, ShieldCheck,
  CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    platform_name: 'Skill Chain',
    tagline: 'Teach One Hour. Earn One Credit. Learn Any Skill.',
    starter_credits: 2,
    auto_approve_skills: false,
    credit_per_hour: 1,
    support_email: 'support@skillchain.org'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { showToast } = useAuth();

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.getPlatformSettings();
        if (res.settings) {
          setSettings(res.settings);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updatePlatformSettings(settings);
      showToast(res.message);
    } catch (err) {
      showToast(err.message || 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReSeed = async () => {
    if (!window.confirm("Reload initial seed database with fresh demo students, skills, and transactions?")) return;
    setSeeding(true);
    try {
      const res = await api.seedDatabase(true);
      showToast("Demo database re-seeded successfully!");
    } catch (err) {
      showToast(err.message || "Failed to reseed database.", 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading settings...</div>;
  }

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
          Platform Settings & System Rules
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
          Configure time credit monetary policy, auto-approval gates, and system identity.
        </p>
      </div>

      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '32px', marginBottom: '28px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>Platform Brand Name</label>
            <input
              type="text"
              name="platform_name"
              className="form-input"
              style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
              value={settings.platform_name || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>Platform Tagline</label>
            <input
              type="text"
              name="tagline"
              className="form-input"
              style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
              value={settings.tagline || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>Starter Credits on Registration</label>
              <input
                type="number"
                name="starter_credits"
                className="form-input"
                style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                value={settings.starter_credits || 2}
                onChange={handleChange}
                min="0"
                max="10"
                required
              />
              <p style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '4px' }}>
                Default: 2 credits so new students can immediately book learning sessions.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>Platform Support Email</label>
              <input
                type="email"
                name="support_email"
                className="form-input"
                style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                value={settings.support_email || ''}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Toggle Switches */}
          <div style={{ background: '#070e1c', padding: '16px 20px', borderRadius: '12px', margin: '20px 0', border: '1px solid rgba(255,255,255,0.06)' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <strong style={{ color: '#ffffff', fontSize: '0.92rem' }}>Auto-Approve Submitted Skills</strong>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
                  If disabled, newly created skills remain "Pending" until an admin reviews and approves them.
                </p>
              </div>
              <input
                type="checkbox"
                name="auto_approve_skills"
                checked={settings.auto_approve_skills || false}
                onChange={handleChange}
                style={{ width: '20px', height: '20px', accentColor: '#0d9488' }}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary"
            style={{ padding: '12px 24px', fontSize: '0.92rem' }}
          >
            <Save size={16} /> {saving ? 'Saving...' : 'Save Platform Rules'}
          </button>
        </form>
      </div>

      {/* Database Maintenance Tools */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Database size={18} color="#2dd4bf" /> Database Maintenance & Demo Seed
        </h3>
        <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginBottom: '18px' }}>
          Re-seed the MongoDB database with default student mentors (Alex, Priya, Marcus, Sophia, David), skills, bookings, and certificates.
        </p>

        <button
          onClick={handleReSeed}
          disabled={seeding}
          style={{
            background: 'rgba(255,255,255,0.06)',
            color: '#e2e8f0',
            border: '1px solid rgba(255,255,255,0.15)',
            padding: '10px 18px',
            borderRadius: '10px',
            fontSize: '0.86rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={15} className={seeding ? 'animate-spin' : ''} />
          {seeding ? 'Re-seeding Collections...' : 'Re-Seed Demo Data'}
        </button>
      </div>
    </div>
  );
}
