import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen, Search, CheckCircle2, XCircle,
  AlertCircle, Star, Clock, Filter, Eye
} from 'lucide-react';

export default function ManageSkillsAdmin() {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();

  useEffect(() => {
    loadSkills();
  }, [search, statusFilter]);

  const loadSkills = async () => {
    try {
      const res = await api.getSkills({ search, status: statusFilter });
      setSkills(res.skills);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (skillId, newStatus) => {
    try {
      const res = await api.adminSetSkillStatus(skillId, { status: newStatus });
      showToast(res.message);
      loadSkills();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Manage Platform Skills
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
            All teaching offerings submitted across the university network.
          </p>
        </div>

        <Link
          to="/admin/review-skills"
          className="btn-primary"
          style={{ background: '#f59e0b', color: '#000000', padding: '10px 18px', fontSize: '0.88rem' }}
        >
          <AlertCircle size={16} /> Open Skill Review Queue &rarr;
        </Link>
      </div>

      {/* Filter Bar */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '18px 24px', marginBottom: '28px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 300px', position: 'relative' }}>
          <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="form-input"
            style={{
              paddingLeft: '38px',
              backgroundColor: '#070e1c',
              borderColor: '#1e293b',
              color: '#ffffff'
            }}
            placeholder="Search by skill title, description, or mentor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>Status Filter:</span>
          <select
            className="form-input"
            style={{
              width: '160px',
              backgroundColor: '#070e1c',
              borderColor: '#1e293b',
              color: '#ffffff'
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="approved">Approved Only</option>
            <option value="pending">Pending Approval</option>
            <option value="rejected">Rejected Only</option>
          </select>
        </div>
      </div>

      {/* Skills Table */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading skills...</div>
        ) : skills.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No skills found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Skill Title</th>
                <th style={{ padding: '12px 14px' }}>Category</th>
                <th style={{ padding: '12px 14px' }}>Instructor</th>
                <th style={{ padding: '12px 14px' }}>Rating</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((sk) => (
                <tr key={sk._id || sk.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px', maxWidth: '320px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: '#ffffff' }}>
                      {sk.title}
                    </h4>
                    <p style={{ margin: '2px 0 0 0', fontSize: '0.76rem', color: '#94a3b8', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {sk.description}
                    </p>
                  </td>
                  <td style={{ padding: '14px' }}>
                    <span className="badge badge-teal" style={{ fontSize: '0.74rem' }}>{sk.category}</span>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    <div style={{ fontWeight: 600 }}>{sk.tutor_name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{sk.tutor_university || 'Student Mentor'}</div>
                  </td>
                  <td style={{ padding: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontWeight: 700 }}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      <span>{sk.rating ? Number(sk.rating).toFixed(1) : '5.0'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px' }}>
                    {sk.status === 'approved' && <span className="badge badge-emerald">Approved</span>}
                    {sk.status === 'pending' && <span className="badge badge-amber">Pending Approval</span>}
                    {sk.status === 'rejected' && <span className="badge badge-rose">Rejected</span>}
                  </td>
                  <td style={{ padding: '14px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      {sk.status !== 'approved' && (
                        <button
                          onClick={() => handleUpdateStatus(sk._id || sk.id, 'approved')}
                          style={{
                            background: 'rgba(16, 185, 129, 0.15)',
                            color: '#34d399',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 600
                          }}
                        >
                          Approve
                        </button>
                      )}
                      {sk.status !== 'rejected' && (
                        <button
                          onClick={() => handleUpdateStatus(sk._id || sk.id, 'rejected')}
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            color: '#f87171',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 600
                          }}
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
