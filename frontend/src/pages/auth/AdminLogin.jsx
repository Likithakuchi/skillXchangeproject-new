import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, Mail, AlertCircle, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide administrator email and master key.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Administrator authentication rejected.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAdmin = () => {
    setEmail('admin@skillchain.org');
    setPassword('admin123');
    setError('');
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 120px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      backgroundColor: '#070e1c',
      color: '#ffffff'
    }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Brand Card Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '64px',
            height: '64px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, #0d9488, #25549e)',
            color: 'white',
            marginBottom: '16px',
            boxShadow: '0 0 30px rgba(13, 148, 136, 0.4)',
            border: '2px solid rgba(45, 212, 191, 0.4)'
          }}>
            <Shield size={32} color="#2dd4bf" />
          </div>
          <span className="badge badge-teal" style={{ marginBottom: '8px' }}>
            RESTRICTED ACCESS PORTAL
          </span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>
            Platform Administration
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
            System governance, skill validation, & time credit auditing
          </p>
        </div>

        {/* Admin Login Card */}
        <div style={{
          background: '#0a172e',
          border: '1px solid rgba(45, 212, 191, 0.25)',
          borderRadius: '20px',
          padding: '36px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
        }}>
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              fontSize: '0.88rem',
              marginBottom: '20px'
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>Admin Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  className="form-input"
                  style={{
                    paddingLeft: '38px',
                    backgroundColor: '#070e1c',
                    borderColor: '#1e293b',
                    color: '#ffffff'
                  }}
                  placeholder="admin@skillchain.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>Admin Password</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="password"
                  className="form-input"
                  style={{
                    paddingLeft: '38px',
                    backgroundColor: '#070e1c',
                    borderColor: '#1e293b',
                    color: '#ffffff'
                  }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '10px',
                fontSize: '0.98rem',
                background: 'linear-gradient(135deg, #0d9488 0%, #25549e 100%)'
              }}
            >
              {submitting ? 'Verifying Credentials...' : 'Sign In as Administrator'}
            </button>
          </form>

          {/* Quick Demo Admin helper */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700, marginBottom: '10px', textAlign: 'center' }}>
              ⚡ 1-Click Platform Admin Demo:
            </p>
            <button
              type="button"
              onClick={handleDemoAdmin}
              style={{
                width: '100%',
                background: '#132b53',
                color: '#2dd4bf',
                border: '1px solid rgba(45, 212, 191, 0.4)',
                padding: '10px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.86rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle2 size={16} /> Autofill Eleanor Vance (Admin)
            </button>
          </div>
        </div>

        {/* Notice for Students */}
        <div style={{
          marginTop: '28px',
          textAlign: 'center',
          fontSize: '0.86rem',
          color: '#94a3b8',
          background: 'rgba(255,255,255,0.03)',
          padding: '16px',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.06)'
        }}>
          Are you a student learner or mentor?
          <div style={{ marginTop: '6px' }}>
            <Link to="/login" style={{ color: '#2dd4bf', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ArrowLeft size={14} /> Back to Student Portal Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
