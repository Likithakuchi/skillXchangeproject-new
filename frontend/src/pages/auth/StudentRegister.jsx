import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Clock, Lock, Mail, User, School, Sparkles, AlertCircle, Coins } from 'lucide-react';

export default function StudentRegister() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    university: '',
    department: '',
    bio: '',
    skills_learning: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { registerStudent } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.full_name || !formData.email || !formData.password) {
      setError('Please fill in your name, email, and password.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        skills_learning: formData.skills_learning
          ? formData.skills_learning.split(',').map(s => s.trim()).filter(Boolean)
          : []
      };
      await registerStudent(payload);
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 120px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      backgroundColor: '#f8fafc'
    }}>
      <div style={{ width: '100%', maxWidth: '540px' }}>
        {/* Brand Card Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
            color: 'white',
            marginBottom: '16px',
            boxShadow: 'var(--shadow-teal)'
          }}>
            <Clock size={28} />
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
            Create Student Account
          </h1>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#ccfbf1', color: '#0f766e', padding: '4px 12px', borderRadius: '20px', fontSize: '0.84rem', fontWeight: 700 }}>
            <Coins size={14} /> Receive 2 Free Starter Time Credits Instantly!
          </div>
        </div>

        {/* Form Card */}
        <div className="card" style={{ padding: '36px', boxShadow: 'var(--shadow-lg)' }}>
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fee2e2',
              color: '#b91c1c',
              fontSize: '0.88rem',
              marginBottom: '20px'
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <div style={{ position: 'relative' }}>
                <User size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  name="full_name"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="e.g. Jordan Lee"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="student@univ.edu"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password *</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="password"
                    name="password"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">University / College</label>
                <div style={{ position: 'relative' }}>
                  <School size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    name="university"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="e.g. Stanford University"
                    value={formData.university}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Major / Department</label>
                <input
                  type="text"
                  name="department"
                  className="form-input"
                  placeholder="e.g. Computer Science"
                  value={formData.department}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Skills You Want to Learn (comma-separated)</label>
              <input
                type="text"
                name="skills_learning"
                className="form-input"
                placeholder="e.g. React.js, UI/UX Design, Spanish, Machine Learning"
                value={formData.skills_learning}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Bio / What Can You Teach?</label>
              <textarea
                name="bio"
                className="form-input"
                rows="2"
                placeholder="Tell other students what you're passionate about and what skills you'd love to share..."
                value={formData.bio}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '10px', fontSize: '0.98rem' }}
            >
              {submitting ? 'Creating Student Profile...' : 'Complete Registration & Claim 2 Credits'}
            </button>
          </form>
        </div>

        {/* Existing account link */}
        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.88rem', color: '#64748b' }}>
          Already have a student account?{' '}
          <Link to="/login" style={{ color: '#0d9488', fontWeight: 700 }}>
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
