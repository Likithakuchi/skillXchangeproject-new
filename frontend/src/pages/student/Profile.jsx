import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  User, School, BookOpen, Star, Coins,
  Clock, Edit3, Award, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function Profile() {
  const { user, refreshUser, showToast } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    university: '',
    department: '',
    bio: '',
    avatar: '',
    skills_learning: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        university: user.university || '',
        department: user.department || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
        skills_learning: Array.isArray(user.skills_learning) ? user.skills_learning.join(', ') : (user.skills_learning || '')
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        skills_learning: formData.skills_learning
          ? formData.skills_learning.split(',').map(s => s.trim()).filter(Boolean)
          : []
      };
      await api.updateProfile(payload);
      await refreshUser();
      showToast('Profile updated successfully.');
      setEditing(false);
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Profile Header Card */}
      <div className="card" style={{ padding: '36px', marginBottom: '28px', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '110px',
          background: 'linear-gradient(135deg, #0a172e 0%, #0d9488 100%)'
        }} />

        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', marginTop: '40px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '20px' }}>
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
              alt={user?.full_name}
              style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '4px solid #ffffff',
                boxShadow: 'var(--shadow-md)',
                backgroundColor: 'white'
              }}
            />
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                {user?.full_name}
              </h1>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <School size={16} /> {user?.university || 'University Scholar'} &bull; {user?.department || 'Department of Studies'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setEditing(!editing)}
            className={editing ? "btn-secondary" : "btn-primary"}
            style={{ padding: '10px 18px', fontSize: '0.88rem' }}
          >
            <Edit3 size={15} /> {editing ? 'Cancel Editing' : 'Edit Profile'}
          </button>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', background: '#f8fafc', padding: '16px 20px', borderRadius: '14px', marginBottom: '24px' }}>
          <div>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Time Credits</span>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0d9488', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Coins size={16} /> {user?.time_credits ?? 0} SC
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Teaching Hours</span>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>
              {user?.teaching_hours ?? 0} Hrs
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Learning Hours</span>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>
              {user?.learning_hours ?? 0} Hrs
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Mentor Rating</span>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#d97706', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" /> {user?.rating ? Number(user.rating).toFixed(1) : '5.0'}
            </div>
          </div>
        </div>

        {/* Bio & Skills */}
        {!editing ? (
          <div>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>About Me</h4>
              <p style={{ color: '#475569', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {user?.bio || "No biography provided yet. Click 'Edit Profile' to introduce yourself to fellow students!"}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>Skills I Want to Learn</h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {Array.isArray(user?.skills_learning) && user.skills_learning.length > 0 ? (
                  user.skills_learning.map((sk, i) => (
                    <span key={i} className="badge badge-teal" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
                      {sk}
                    </span>
                  ))
                ) : (
                  <span style={{ color: '#94a3b8', fontSize: '0.88rem' }}>None specified.</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ borderTop: '1px solid #e2e8f0', paddingTop: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>
              Update Profile Information
            </h3>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="full_name"
                className="form-input"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">University / Institution</label>
                <input
                  type="text"
                  name="university"
                  className="form-input"
                  value={formData.university}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department / Major</label>
                <input
                  type="text"
                  name="department"
                  className="form-input"
                  value={formData.department}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Avatar Image URL</label>
              <input
                type="url"
                name="avatar"
                className="form-input"
                placeholder="https://images.unsplash.com/..."
                value={formData.avatar}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Skills You Want to Learn (comma-separated)</label>
              <input
                type="text"
                name="skills_learning"
                className="form-input"
                value={formData.skills_learning}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Biography</label>
              <textarea
                name="bio"
                className="form-input"
                rows="3"
                value={formData.bio}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
