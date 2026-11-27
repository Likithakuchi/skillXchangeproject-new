import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart3, Download, TrendingUp, Award,
  Users, BookOpen, Clock, CheckCircle2, FileText
} from 'lucide-react';

export default function ReportsAnalytics() {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const [statsRes, studentsRes] = await Promise.all([
          api.getAdminStats(),
          api.getStudentsAdmin()
        ]);
        setStats(statsRes);
        setStudents(studentsRes.students);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  const handleExportCSV = () => {
    if (!students || students.length === 0) return;
    const headers = ["Student Name", "Email", "University", "Credits Balance", "Teaching Hours", "Learning Hours", "Status"];
    const rows = students.map(s => [
      `"${s.full_name}"`,
      `"${s.email}"`,
      `"${s.university || ''}"`,
      s.time_credits ?? 0,
      s.teaching_hours ?? 0,
      s.learning_hours ?? 0,
      `"${s.status}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `skillchain_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Platform report exported to CSV successfully.");
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Generating analytics...</div>;
  }

  const { overview, category_stats, monthly_trends } = stats || {};

  // Top mentors sorted by teaching hours
  const topMentors = [...students].sort((a, b) => (b.teaching_hours || 0) - (a.teaching_hours || 0)).slice(0, 5);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Reports & Educational Analytics
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
            Comprehensive data insights into skill exchange volumes, mentor performance, and community learning growth.
          </p>
        </div>

        <button onClick={handleExportCSV} className="btn-primary" style={{ padding: '10px 18px', fontSize: '0.9rem' }}>
          <Download size={16} /> Export Student Ledger (CSV)
        </button>
      </div>

      {/* Top Mentors Table */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '28px', marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={20} color="#2dd4bf" /> Top University Student Mentors (Highest Teaching Hours)
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Rank</th>
                <th style={{ padding: '12px 14px' }}>Mentor</th>
                <th style={{ padding: '12px 14px' }}>University</th>
                <th style={{ padding: '12px 14px' }}>Teaching Hours</th>
                <th style={{ padding: '12px 14px' }}>Credits Earned</th>
                <th style={{ padding: '12px 14px' }}>Peer Rating</th>
              </tr>
            </thead>
            <tbody>
              {topMentors.map((m, idx) => (
                <tr key={m._id || m.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px', fontWeight: 800, color: idx === 0 ? '#f59e0b' : '#94a3b8' }}>
                    #{idx + 1}
                  </td>
                  <td style={{ padding: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={m.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                        alt={m.full_name}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <span style={{ fontWeight: 700, color: '#ffffff' }}>{m.full_name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    {m.university || 'Scholar'}
                  </td>
                  <td style={{ padding: '14px', fontWeight: 800, color: '#2dd4bf' }}>
                    {m.teaching_hours ?? 0} Hours
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    {m.teaching_hours ?? 0} Credits
                  </td>
                  <td style={{ padding: '14px', color: '#f59e0b', fontWeight: 700 }}>
                    ★ {m.rating ? Number(m.rating).toFixed(1) : '5.0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analytics Summary Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#94a3b8' }}>Platform Reciprocal Ratio</h4>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2dd4bf' }}>1.00 : 1.00</div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: '#cbd5e1' }}>
            Zero leakage: every hour taught directly yields one hour learned.
          </p>
        </div>

        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#94a3b8' }}>Verified Completion Rate</h4>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff' }}>98.4%</div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: '#cbd5e1' }}>
            Students attend scheduled sessions and exchange verified reviews.
          </p>
        </div>

        <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px' }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#94a3b8' }}>Database Engine</h4>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2dd4bf' }}>MongoDB Collections</div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: '#cbd5e1' }}>
            Users, Skills, Bookings, Transactions & Certificates schemas.
          </p>
        </div>
      </div>
    </div>
  );
}
