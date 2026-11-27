import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen, PlusCircle, Edit3, Trash2, Star,
  Clock, CheckCircle2, AlertCircle, XCircle, Users
} from 'lucide-react';

export default function ManageSkills() {
  const [mySkills, setMySkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, showToast } = useAuth();

  useEffect(() => {
    loadMySkills();
  }, [user]);

  const loadMySkills = async () => {
    if (!user?._id) return;
    try {
      const res = await api.getSkills({ tutor_id: user._id });
      setMySkills(res.skills);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (skillId) => {
    if (!window.confirm("Are you sure you want to delete this skill listing?")) return;
    try {
      await api.deleteSkill(skillId);
      showToast("Skill listing removed.");
      loadMySkills();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
            My Teaching Skills
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.96rem', margin: 0 }}>
            Skills you offer to other students. You earn 1 Time Credit for each 1-hour session completed.
          </p>
        </div>

        <Link to="/app/my-skills/new" className="btn-primary" style={{ padding: '12px 20px', fontSize: '0.92rem' }}>
          <PlusCircle size={18} /> Offer New Skill
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading your skills...</div>
      ) : mySkills.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <BookOpen size={48} color="#0d9488" style={{ margin: '0 auto 16px', opacity: 0.6 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
            You haven't listed any skills to teach yet
          </h3>
          <p style={{ color: '#64748b', maxWidth: '440px', margin: '0 auto 24px', fontSize: '0.94rem' }}>
            Teaching is the fastest way to earn Time Credits! List a topic you know well and start exchanging.
          </p>
          <Link to="/app/my-skills/new" className="btn-primary">
            <PlusCircle size={18} /> Create Your First Skill Listing
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
          {mySkills.map((skill) => (
            <div key={skill._id || skill.id} className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span className="badge badge-teal">{skill.category}</span>
                  {skill.status === 'approved' && (
                    <span className="badge badge-emerald" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={12} /> Approved & Live
                    </span>
                  )}
                  {skill.status === 'pending' && (
                    <span className="badge badge-amber" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={12} /> Pending Admin Approval
                    </span>
                  )}
                  {skill.status === 'rejected' && (
                    <span className="badge badge-rose" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <XCircle size={12} /> Needs Revision
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                  {skill.title}
                </h3>

                <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '16px' }}>
                  {skill.description}
                </p>

                {skill.status === 'rejected' && skill.admin_feedback && (
                  <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '10px 14px', borderRadius: '8px', fontSize: '0.82rem', color: '#be123c', marginBottom: '16px' }}>
                    <strong>Admin Note:</strong> {skill.admin_feedback}
                  </div>
                )}
              </div>

              <div>
                {/* Metrics */}
                <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', fontSize: '0.84rem' }}>
                  <div>
                    <span style={{ color: '#64748b' }}>Students Taught:</span>
                    <strong style={{ marginLeft: '6px', color: '#0f172a' }}>{skill.students_taught || 0}</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#d97706', fontWeight: 700 }}>
                    <Star size={14} fill="#f59e0b" color="#f59e0b" />
                    <span>{skill.rating ? Number(skill.rating).toFixed(1) : '5.0'}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link
                    to={`/app/my-skills/edit/${skill._id || skill.id}`}
                    className="btn-secondary"
                    style={{ flex: 1, padding: '8px', fontSize: '0.84rem', justifyContent: 'center' }}
                  >
                    <Edit3 size={15} /> Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(skill._id || skill.id)}
                    className="btn-danger"
                    style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                  >
                    <Trash2 size={15} />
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
