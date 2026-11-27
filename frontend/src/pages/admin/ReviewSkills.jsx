import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  CheckSquare, CheckCircle2, XCircle, AlertCircle,
  Clock, BookOpen, User, Star, ArrowRight
} from 'lucide-react';

export default function ReviewSkills() {
  const [pendingSkills, setPendingSkills] = useState([]);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();

  useEffect(() => {
    loadPending();
  }, []);

  const loadPending = async () => {
    setLoading(true);
    try {
      const res = await api.getSkills({ status: 'pending' });
      setPendingSkills(res.skills);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (skillId, decision) => {
    const feedback = feedbackMap[skillId] || '';
    try {
      const res = await api.adminSetSkillStatus(skillId, {
        status: decision,
        admin_feedback: feedback
      });
      showToast(res.message);
      loadPending();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleFeedbackChange = (skillId, val) => {
    setFeedbackMap({ ...feedbackMap, [skillId]: val });
  };

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}>
          <AlertCircle size={14} /> QUALITY ASSURANCE QUEUE
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
          Approve or Reject Submitted Skills
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.96rem', marginTop: '4px' }}>
          Review teaching curriculum standards, learning prerequisites, and approve offerings for the public exchange.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading pending reviews...</div>
      ) : pendingSkills.length === 0 ? (
        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', textAlign: 'center', padding: '70px 24px' }}>
          <CheckCircle2 size={56} color="#34d399" style={{ margin: '0 auto 16px', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
            All Skill Submissions Have Been Reviewed!
          </h3>
          <p style={{ color: '#94a3b8', maxWidth: '440px', margin: '0 auto', fontSize: '0.92rem' }}>
            There are currently no new skill proposals waiting in the approval queue.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {pendingSkills.map((sk) => (
            <div
              key={sk._id || sk.id}
              style={{
                background: '#0a172e',
                border: '1px solid rgba(45, 212, 191, 0.3)',
                borderRadius: '20px',
                padding: '32px',
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.4)'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <span className="badge badge-amber">Awaiting Approval</span>
                    <span className="badge badge-teal">{sk.category}</span>
                    <span className="badge badge-cyan">{sk.level}</span>
                  </div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    {sk.title}
                  </h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.05)', padding: '8px 14px', borderRadius: '10px' }}>
                  <img
                    src={sk.tutor_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                    alt={sk.tutor_name}
                    style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700, color: '#ffffff' }}>{sk.tutor_name}</h4>
                    <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8' }}>{sk.tutor_university || 'Student Mentor'}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#2dd4bf', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Overview & Methodology
                </h4>
                <p style={{ color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                  {sk.description}
                </p>
              </div>

              {/* Syllabus */}
              {sk.syllabus && sk.syllabus.length > 0 && (
                <div style={{ marginBottom: '20px', background: '#070e1c', padding: '16px', borderRadius: '12px' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#2dd4bf', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Curriculum / Hour Plan
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {sk.syllabus.map((topic, i) => (
                      <li key={i}>{topic}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Prerequisites & Availability */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px', fontSize: '0.84rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px 14px', borderRadius: '8px' }}>
                  <strong style={{ color: '#94a3b8' }}>Prerequisites:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#ffffff' }}>{sk.prerequisites || 'None specified'}</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px 14px', borderRadius: '8px' }}>
                  <strong style={{ color: '#94a3b8' }}>Standard Rate:</strong>
                  <p style={{ margin: '4px 0 0 0', color: '#2dd4bf', fontWeight: 700 }}>1 Hour = 1 Time Credit</p>
                </div>
              </div>

              {/* Admin Decision Bar */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '6px' }}>
                    Admin Review Note / Guidance (Visible to Tutor):
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                    placeholder="e.g. Excellent syllabus structure. Approved for live exchange!"
                    value={feedbackMap[sk._id || sk.id] || ''}
                    onChange={(e) => handleFeedbackChange(sk._id || sk.id, e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => handleDecision(sk._id || sk.id, 'rejected')}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      padding: '10px 20px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <XCircle size={16} /> Reject with Note
                  </button>

                  <button
                    onClick={() => handleDecision(sk._id || sk.id, 'approved')}
                    style={{
                      background: 'linear-gradient(135deg, #0d9488 0%, #10b981 100%)',
                      color: '#ffffff',
                      padding: '10px 24px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)'
                    }}
                  >
                    <CheckCircle2 size={16} /> Approve & Publish Live
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
