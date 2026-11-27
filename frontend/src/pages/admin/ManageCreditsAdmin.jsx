import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Coins, ArrowUpRight, ArrowDownLeft, Shield,
  PlusCircle, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function ManageCreditsAdmin() {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [amount, setAmount] = useState(2);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [granting, setGranting] = useState(false);
  const { showToast } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, studentsRes] = await Promise.all([
        api.getAdminStats(),
        api.getStudentsAdmin()
      ]);
      setStats(statsRes);
      setStudents(studentsRes.students);
      if (studentsRes.students.length > 0) {
        setSelectedStudentId(studentsRes.students[0]._id || studentsRes.students[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGrant = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !amount) return;

    setGranting(true);
    try {
      const res = await api.adminAdjustCredits({
        user_id: selectedStudentId,
        amount: Number(amount),
        reason: reason || "Platform Time Credit Incentive Grant"
      });
      showToast(res.message);
      setReason('');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setGranting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading credit ledger...</div>;
  }

  const { overview, recent_transactions } = stats || {};

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
          Manage Time Credits & Platform Economics
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
          Monitor system-wide credit liquidity, mint incentive credits for top mentors, and inspect the ledger.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {/* Mint / Incentive Card */}
        <div style={{ background: '#0a172e', border: '1px solid rgba(45, 212, 191, 0.3)', borderRadius: '20px', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(13, 148, 136, 0.2)', color: '#2dd4bf', padding: '8px', borderRadius: '10px' }}>
              <PlusCircle size={20} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Issue Platform Incentive Grant
            </h3>
          </div>

          <form onSubmit={handleGrant}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>Select Student</label>
              <select
                className="form-input"
                style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                {students.map((st) => (
                  <option key={st._id || st.id} value={st._id || st.id}>
                    {st.full_name} ({st.time_credits ?? 0} Credits) - {st.university}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label" style={{ color: '#cbd5e1' }}>Credits Amount</label>
                <input
                  type="number"
                  className="form-input"
                  style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="-10"
                  max="10"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ color: '#cbd5e1' }}>Grant Reason</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ backgroundColor: '#070e1c', borderColor: '#1e293b', color: '#ffffff' }}
                  placeholder="e.g. Top STEM Mentor"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={granting}
              className="btn-primary"
              style={{ width: '100%', padding: '10px', fontSize: '0.9rem', marginTop: '6px' }}
            >
              {granting ? 'Executing Grant...' : 'Commit Incentive Grant'}
            </button>
          </form>
        </div>

        {/* Platform Economics Rules */}
        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '14px' }}>
              Time Banking Monetary Policy
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem', color: '#cbd5e1' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <CheckCircle2 size={16} color="#2dd4bf" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Fixed Parity:</strong> 1 Teaching Hour = 1 Learning Hour = 1 Time Credit.</span>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <CheckCircle2 size={16} color="#2dd4bf" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Zero Cash Fees:</strong> Platform operates entirely on reciprocal educational time.</span>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <CheckCircle2 size={16} color="#2dd4bf" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Escrow Protection:</strong> Learner credit is locked at booking and released upon completion.</span>
              </div>
            </div>
          </div>

          <div style={{ background: '#070e1c', padding: '14px', borderRadius: '12px', marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Circulating Supply:</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2dd4bf' }}>
              {overview?.total_credits_in_circulation ?? 0} Credits
            </span>
          </div>
        </div>
      </div>

      {/* Global Ledger Table */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '18px' }}>
          Platform Audit Ledger (MongoDB Collections)
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Timestamp</th>
                <th style={{ padding: '12px 14px' }}>Transaction Type</th>
                <th style={{ padding: '12px 14px' }}>Audit Note</th>
                <th style={{ padding: '12px 14px' }}>Credit Delta</th>
                <th style={{ padding: '12px 14px' }}>Balance After</th>
              </tr>
            </thead>
            <tbody>
              {recent_transactions?.map((tx) => (
                <tr key={tx._id || tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 14px', color: '#94a3b8', fontSize: '0.8rem' }}>
                    {new Date(tx.created_at).toLocaleDateString()} {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span className="badge badge-teal" style={{ fontSize: '0.72rem' }}>{tx.type}</span>
                  </td>
                  <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>
                    {tx.description}
                  </td>
                  <td style={{ padding: '12px 14px', fontWeight: 800, color: tx.amount > 0 ? '#2dd4bf' : '#f87171' }}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} SC
                  </td>
                  <td style={{ padding: '12px 14px', color: '#94a3b8' }}>
                    {tx.balance_after} SC
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
