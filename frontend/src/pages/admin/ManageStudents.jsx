import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Users, Search, ShieldAlert, CheckCircle2,
  XCircle, Coins, PlusCircle, AlertCircle, X
} from 'lucide-react';

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Credit Adjustment Modal
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [creditAmount, setCreditAmount] = useState(1);
  const [adjustReason, setAdjustReason] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const { showToast } = useAuth();

  useEffect(() => {
    loadStudents();
  }, [search, statusFilter]);

  const loadStudents = async () => {
    try {
      const res = await api.getStudentsAdmin({ search, status: statusFilter });
      setStudents(res.students);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (studentId) => {
    try {
      const res = await api.toggleStudentStatus(studentId);
      showToast(res.message);
      loadStudents();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAdjustCredits = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;

    setAdjusting(true);
    try {
      const res = await api.adminAdjustCredits({
        user_id: selectedStudent._id || selectedStudent.id,
        amount: Number(creditAmount),
        reason: adjustReason
      });
      showToast(res.message);
      setSelectedStudent(null);
      setAdjustReason('');
      setCreditAmount(1);
      loadStudents();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Manage Registered Students
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
            Inspect student credentials, audit credit balances, and manage account authorization.
          </p>
        </div>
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
            placeholder="Search by student name, email, or university..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>Status:</span>
          <select
            className="form-input"
            style={{
              width: '150px',
              backgroundColor: '#070e1c',
              borderColor: '#1e293b',
              color: '#ffffff'
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended Only</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading student roster...</div>
        ) : students.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No students match your filter criteria.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Student</th>
                <th style={{ padding: '12px 14px' }}>University</th>
                <th style={{ padding: '12px 14px' }}>Credits Balance</th>
                <th style={{ padding: '12px 14px' }}>Teaching / Learning</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st._id || st.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={st.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                        alt={st.full_name}
                        style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: '#ffffff' }}>{st.full_name}</h4>
                        <p style={{ margin: 0, fontSize: '0.76rem', color: '#94a3b8' }}>{st.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    <div>{st.university || 'Independent'}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{st.department}</div>
                  </td>
                  <td style={{ padding: '14px', fontWeight: 800, color: '#2dd4bf' }}>
                    <span className="credit-coin" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
                      <Coins size={12} /> {st.time_credits ?? 0} Credits
                    </span>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    <span style={{ color: '#2dd4bf' }}>{st.teaching_hours ?? 0}h Taught</span> &bull;{' '}
                    <span style={{ color: '#94a3b8' }}>{st.learning_hours ?? 0}h Learned</span>
                  </td>
                  <td style={{ padding: '14px' }}>
                    {st.status === 'active' ? (
                      <span className="badge badge-emerald">Active</span>
                    ) : (
                      <span className="badge badge-rose">Suspended</span>
                    )}
                  </td>
                  <td style={{ padding: '14px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => setSelectedStudent(st)}
                        style={{
                          background: 'rgba(45, 212, 191, 0.15)',
                          color: '#2dd4bf',
                          border: '1px solid rgba(45, 212, 191, 0.3)',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: 600
                        }}
                      >
                        Adjust Credits
                      </button>
                      <button
                        onClick={() => handleToggleStatus(st._id || st.id)}
                        style={{
                          background: st.status === 'active' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                          color: st.status === 'active' ? '#f87171' : '#34d399',
                          border: '1px solid rgba(255,255,255,0.1)',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: 600
                        }}
                      >
                        {st.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Credit Adjustment Modal */}
      {selectedStudent && (
        <div className="modal-backdrop" onClick={() => setSelectedStudent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ background: '#0a172e', color: '#ffffff', border: '1px solid rgba(45, 212, 191, 0.3)' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                Adjust Time Credits: {selectedStudent.full_name}
              </h3>
              <button onClick={() => setSelectedStudent(null)} style={{ background: 'transparent', color: '#94a3b8' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAdjustCredits} style={{ padding: '24px' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '10px', marginBottom: '20px' }}>
                <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>Current Credit Balance:</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2dd4bf', marginTop: '2px' }}>
                  {selectedStudent.time_credits ?? 0} Time Credits
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: '#cbd5e1' }}>Credit Adjustment Delta (+ to grant, - to deduct)</label>
                <input
                  type="number"
                  className="form-input"
                  style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: '#cbd5e1' }}>Audit Reason / Note *</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                  placeholder="e.g. Platform STEM Mentor Reward Grant"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" onClick={() => setSelectedStudent(null)} className="btn-secondary" style={{ background: 'transparent', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.2)' }}>
                  Cancel
                </button>
                <button type="submit" disabled={adjusting} className="btn-primary">
                  {adjusting ? 'Updating Ledger...' : 'Commit Credit Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
