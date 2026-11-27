import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import {
  Users, BookOpen, Clock, Coins, Shield,
  CheckCircle2, AlertCircle, XCircle, TrendingUp,
  Award, ArrowRight, BarChart3, Calendar
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getAdminStats();
        setStats(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading admin metrics...</div>;
  }

  const { overview, category_stats, monthly_trends, recent_transactions } = stats || {};

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(45, 212, 191, 0.12)', color: '#2dd4bf', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}>
            <Shield size={14} /> SYSTEM GOVERNANCE OVERVIEW
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Platform Administration Dashboard
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.96rem', marginTop: '4px' }}>
            Real-time monitoring of peer teaching sessions, time credit circulation, and user integrity.
          </p>
        </div>

        {overview?.pending_skills > 0 && (
          <Link
            to="/admin/review-skills"
            style={{
              background: '#f59e0b',
              color: '#000000',
              padding: '10px 18px',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
            }}
          >
            <AlertCircle size={18} /> {overview.pending_skills} Skills Pending Approval &rarr;
          </Link>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontWeight: 600 }}>Total Students</span>
            <div style={{ background: 'rgba(13, 148, 136, 0.2)', color: '#2dd4bf', padding: '8px', borderRadius: '10px' }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff' }}>
            {overview?.total_students ?? 0}
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem', color: '#2dd4bf' }}>
            {overview?.active_students ?? 0} Active Accounts
          </p>
        </div>

        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontWeight: 600 }}>Time Credits in Play</span>
            <div style={{ background: 'rgba(20, 184, 166, 0.2)', color: '#2dd4bf', padding: '8px', borderRadius: '10px' }}>
              <Coins size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff' }}>
            {overview?.total_credits_in_circulation ?? 0} <span style={{ fontSize: '1rem', color: '#2dd4bf', fontWeight: 600 }}>SC</span>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
            100% Student-Backed Hours
          </p>
        </div>

        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontWeight: 600 }}>Sessions Completed</span>
            <div style={{ background: 'rgba(37, 84, 158, 0.25)', color: '#60a5fa', padding: '8px', borderRadius: '10px' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff' }}>
            {overview?.completed_sessions ?? 0}
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
            {overview?.certificates_issued ?? 0} Certificates Issued
          </p>
        </div>

        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.84rem', color: '#94a3b8', fontWeight: 600 }}>Pending Approvals</span>
            <div style={{ background: overview?.pending_skills > 0 ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255,255,255,0.05)', color: overview?.pending_skills > 0 ? '#f59e0b' : '#94a3b8', padding: '8px', borderRadius: '10px' }}>
              <AlertCircle size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: overview?.pending_skills > 0 ? '#f59e0b' : '#ffffff' }}>
            {overview?.pending_skills ?? 0}
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
            {overview?.approved_skills ?? 0} Approved & Live
          </p>
        </div>
      </div>

      {/* Visual Charts: Monthly Activity & Category Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {/* Monthly Activity SVG Chart */}
        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                Platform Exchange Velocity
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                Completed 1-Hour Learning Sessions per Month
              </p>
            </div>
            <span className="badge badge-teal">+38% Growth</span>
          </div>

          {/* SVG Bar Chart */}
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '16px', padding: '20px 0 10px' }}>
            {monthly_trends?.map((m, idx) => {
              const maxVal = 100;
              const heightPercent = Math.min(100, Math.round((m.sessions / maxVal) * 100));
              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.74rem', color: '#2dd4bf', fontWeight: 700 }}>{m.sessions}</span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '38px',
                      height: `${heightPercent}%`,
                      background: 'linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%)',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.4s ease'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Skill Category Distribution */}
        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Top Teaching Categories
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
              Skill distribution across academic and technical disciplines
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {category_stats?.map((cat, i) => {
              const totalSkills = overview?.approved_skills || 1;
              const pct = Math.round((cat.count / totalSkills) * 100);
              return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                    <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{cat.category}</span>
                    <span style={{ color: '#2dd4bf', fontWeight: 700 }}>{cat.count} Skills ({pct}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: '#0d9488', borderRadius: '4px' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
            Recent Platform Audit Transactions
          </h3>
          <Link to="/admin/credits" style={{ fontSize: '0.84rem', color: '#2dd4bf', fontWeight: 600 }}>
            View Full System Ledger &rarr;
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Date</th>
                <th style={{ padding: '12px 14px' }}>Type</th>
                <th style={{ padding: '12px 14px' }}>Audit Description</th>
                <th style={{ padding: '12px 14px' }}>Credit Delta</th>
              </tr>
            </thead>
            <tbody>
              {recent_transactions?.map((tx) => (
                <tr key={tx._id || tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 14px', color: '#94a3b8', fontSize: '0.8rem' }}>
                    {new Date(tx.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span className="badge badge-teal" style={{ fontSize: '0.72rem' }}>
                      {tx.type}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>
                    {tx.description}
                  </td>
                  <td style={{ padding: '12px 14px', fontWeight: 700, color: tx.amount > 0 ? '#2dd4bf' : '#f87171' }}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} SC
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
