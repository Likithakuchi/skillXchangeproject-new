import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare, Star, Trash2, Shield,
  CheckCircle2, AlertCircle
} from 'lucide-react';

export default function FeedbackManagement() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    try {
      const res = await api.getFeedbackAdmin();
      setFeedbackList(res.feedback);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (feedbackId) => {
    if (!window.confirm("Moderation check: Are you sure you want to delete this review?")) return;
    try {
      const res = await api.deleteFeedbackAdmin(feedbackId);
      showToast(res.message);
      loadFeedback();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
          Feedback & Review Moderation
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
          Inspect peer ratings, moderate student testimonials, and protect platform community standards.
        </p>
      </div>

      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading feedback...</div>
        ) : feedbackList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No reviews found in moderation queue.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {feedbackList.map((f) => (
              <div
                key={f._id || f.id}
                style={{
                  background: '#070e1c',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '16px'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', gap: '2px', color: '#f59e0b' }}>
                      {[...Array(f.rating || 5)].map((_, i) => (
                        <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" />
                      ))}
                    </div>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Reviewed by <strong>{f.learner_name}</strong> for Instructor <strong>{f.tutor_name}</strong>
                    </span>
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                      ({new Date(f.created_at).toLocaleDateString()})
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#2dd4bf', margin: '0 0 6px 0' }}>
                    {f.skill_title}
                  </h4>

                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                    "{f.comment}"
                  </p>
                </div>

                <button
                  onClick={() => handleDelete(f._id || f.id)}
                  className="btn-danger"
                  style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  title="Remove Review"
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
