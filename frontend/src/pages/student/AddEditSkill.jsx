import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen, ArrowLeft, CheckCircle2, AlertCircle,
  Clock, Coins, Sparkles
} from 'lucide-react';

export default function AddEditSkill() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { showToast } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Technology',
    level: 'Beginner',
    description: '',
    prerequisites: '',
    syllabus: '',
    availability: ''
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    'Technology', 'Design', 'Data Science', 'Languages',
    'Business & Communication', 'Finance', 'Creative Arts', 'Science & Engineering'
  ];

  useEffect(() => {
    if (isEditing) {
      async function fetchSkill() {
        try {
          const res = await api.getSkillDetails(id);
          const s = res.skill;
          setFormData({
            title: s.title || '',
            category: s.category || 'Technology',
            level: s.level || 'Beginner',
            description: s.description || '',
            prerequisites: s.prerequisites || '',
            syllabus: Array.isArray(s.syllabus) ? s.syllabus.join('\n') : (s.syllabus || ''),
            availability: Array.isArray(s.availability) ? s.availability.join('\n') : (s.availability || '')
          });
        } catch (err) {
          setError("Failed to load skill details.");
        } finally {
          setLoading(false);
        }
      }
      fetchSkill();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.description) {
      setError('Please provide a title and detailed description.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await api.updateSkill(id, formData);
        showToast('Skill updated successfully.');
      } else {
        const res = await api.createSkill(formData);
        showToast(res.message);
      }
      navigate('/app/my-skills');
    } catch (err) {
      setError(err.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading...</div>;
  }

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto' }}>
      <Link to="/app/my-skills" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
        <ArrowLeft size={16} /> Back to My Skills
      </Link>

      <div className="card" style={{ padding: '36px', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ marginBottom: '28px' }}>
          <span className="badge badge-teal" style={{ marginBottom: '8px' }}>
            {isEditing ? 'UPDATE LISTING' : 'NEW TEACHING OFFER'}
          </span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
            {isEditing ? 'Edit Your Skill Listing' : 'Offer a New Skill to Teach'}
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
            Every 1-hour session you teach awards you 1 Time Credit.
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            borderRadius: '10px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fee2e2',
            color: '#b91c1c',
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Skill Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              placeholder="e.g. Practical Machine Learning with Python & Scikit-Learn"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                name="category"
                className="form-input"
                value={formData.category}
                onChange={handleChange}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Difficulty Level</label>
              <select
                name="level"
                className="form-input"
                value={formData.level}
                onChange={handleChange}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Overview & Teaching Methodology *</label>
            <textarea
              name="description"
              className="form-input"
              rows="4"
              placeholder="Describe what you will cover, how you structure the hour, and what practical outcomes the learner will achieve..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Prerequisites</label>
            <input
              type="text"
              name="prerequisites"
              className="form-input"
              placeholder="e.g. Basic JavaScript knowledge, VS Code installed"
              value={formData.prerequisites}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Curriculum / Topics Covered (One topic per line)</label>
            <textarea
              name="syllabus"
              className="form-input"
              rows="4"
              placeholder={`1. Introduction & environment setup\n2. Hands-on coding exercises\n3. Real-world project implementation\n4. Q&A and next steps`}
              value={formData.syllabus}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Your General Availability (One slot per line)</label>
            <textarea
              name="availability"
              className="form-input"
              rows="3"
              placeholder={`Monday 4:00 PM - 6:00 PM\nWednesday 5:00 PM - 7:00 PM\nSaturday 10:00 AM - 1:00 PM`}
              value={formData.availability}
              onChange={handleChange}
            />
          </div>

          {/* Time Credit Standard Notice */}
          <div style={{
            background: '#f0fdfa',
            border: '1px solid #ccfbf1',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '24px'
          }}>
            <Clock size={20} color="#0d9488" />
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#0f766e', lineHeight: 1.4 }}>
              <strong>Platform Standard:</strong> Each session is 1 hour long and transfers exactly 1 Time Credit upon completion.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => navigate('/app/my-skills')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ minWidth: '160px' }}
            >
              {submitting ? 'Saving...' : (isEditing ? 'Save Changes' : 'Publish Skill Listing')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
