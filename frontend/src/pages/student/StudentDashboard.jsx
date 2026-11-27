import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  Clock, Coins, BookOpen, Calendar, Award,
  ArrowRight, Video, CheckCircle2, AlertCircle,
  PlusCircle, Sparkles, TrendingUp
} from 'lucide-react';
import { PlatformBadge, GoogleMeetIcon, ZoomIcon } from '../../components/MeetingPlatformBadge';

export default function StudentDashboard() {
  const { user, refreshUser, showToast } = useAuth();
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [walletStats, setWalletStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [bookingsRes, walletRes] = await Promise.all([
          api.getBookings({ status: 'confirmed' }),
          api.getWallet()
        ]);
        setUpcomingBookings(bookingsRes.bookings.slice(0, 3));
        setRecentTransactions(walletRes.transactions.slice(0, 4));
        setWalletStats(walletRes);
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const handleCompleteSession = async (bookingId) => {
    try {
      const res = await api.completeSession(bookingId);
      showToast(res.message);
      await refreshUser();
      // Refresh list
      const bookingsRes = await api.getBookings({ status: 'confirmed' });
      setUpcomingBookings(bookingsRes.bookings.slice(0, 3));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0a172e 0%, #132b53 100%)',
        borderRadius: '20px',
        padding: '32px 36px',
        color: 'white',
        marginBottom: '32px',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(20, 184, 166, 0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', color: '#2dd4bf', fontWeight: 600, marginBottom: '10px' }}>
            <Sparkles size={14} /> Student Dashboard
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginBottom: '6px' }}>
            Hello, {user?.full_name?.split(' ')[0] || 'Scholar'}!
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.96rem', margin: 0 }}>
            You have <strong style={{ color: '#2dd4bf' }}>{user?.time_credits ?? 0} Time Credits</strong> in your wallet. Teach 1 hour to earn another credit!
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/app/explore" className="btn-primary" style={{ padding: '12px 20px', fontSize: '0.92rem' }}>
            Explore Skills <ArrowRight size={16} />
          </Link>
          <Link to="/app/my-skills/new" className="btn-secondary" style={{ padding: '12px 20px', fontSize: '0.92rem', background: 'rgba(255,255,255,0.08)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
            + Offer New Skill
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>Credit Balance</span>
            <div style={{ background: '#f0fdfa', color: '#0d9488', padding: '8px', borderRadius: '10px' }}>
              <Coins size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
            {user?.time_credits ?? 0} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Credits</span>
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.78rem', color: '#0f766e', fontWeight: 600 }}>
            1 Credit = 1 Hour of Learning
          </p>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>Teaching Hours</span>
            <div style={{ background: '#ecfeff', color: '#0891b2', padding: '8px', borderRadius: '10px' }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
            {user?.teaching_hours ?? 0} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Hrs</span>
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.78rem', color: '#0369a1', fontWeight: 600 }}>
            Taught to fellow students
          </p>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>Learning Hours</span>
            <div style={{ background: '#f5f3ff', color: '#7c3aed', padding: '8px', borderRadius: '10px' }}>
              <BookOpen size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
            {user?.learning_hours ?? 0} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Hrs</span>
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.78rem', color: '#6d28d9', fontWeight: 600 }}>
            Learned from peers
          </p>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>Student Rating</span>
            <div style={{ background: '#fffbeb', color: '#d97706', padding: '8px', borderRadius: '10px' }}>
              <Award size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
            {user?.rating ? Number(user.rating).toFixed(1) : '5.0'} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>★</span>
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.78rem', color: '#b45309', fontWeight: 600 }}>
            Verified peer reviews
          </p>
        </div>
      </div>

      {/* Main 2-Column Split: Upcoming Sessions vs Wallet Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '28px' }}>
        {/* Upcoming Sessions */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calendar size={20} color="#0d9488" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                Upcoming Sessions
              </h3>
            </div>
            <Link to="/app/sessions" style={{ fontSize: '0.84rem', color: '#0d9488', fontWeight: 600 }}>
              View All &rarr;
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
              <Calendar size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
              <p style={{ fontSize: '0.94rem', marginBottom: '14px' }}>No upcoming sessions scheduled.</p>
              <Link to="/app/explore" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
                Book a Session (1 Credit)
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {upcomingBookings.map((b) => {
                const isTutor = b.tutor_id === user?._id;
                return (
                  <div key={b._id || b.id} style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '16px',
                    backgroundColor: '#ffffff'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className={`badge ${isTutor ? 'badge-teal' : 'badge-cyan'}`}>
                          {isTutor ? 'You are Teaching' : 'You are Learning'}
                        </span>
                        <PlatformBadge platform={b.meeting_platform || 'google_meet'} />
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                        {b.session_date} &bull; {b.session_time}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                      {b.skill_title}
                    </h4>

                    <p style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '14px' }}>
                      {isTutor ? `Learner: ${b.learner_name}` : `Tutor: ${b.tutor_name}`}
                    </p>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <a
                        href={b.meeting_link || (b.meeting_platform === 'zoom' ? 'https://zoom.us' : 'https://meet.google.com')}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: b.meeting_platform === 'zoom' ? '#2D8CFF' : '#00832D',
                          color: '#ffffff',
                          padding: '6px 14px',
                          borderRadius: '8px',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                          boxShadow: b.meeting_platform === 'zoom' ? '0 2px 8px rgba(45, 140, 255, 0.3)' : '0 2px 8px rgba(0, 131, 45, 0.3)'
                        }}
                      >
                        {b.meeting_platform === 'zoom' ? <ZoomIcon size={14} /> : <GoogleMeetIcon size={14} />}
                        <span>{b.meeting_platform === 'zoom' ? 'Join Zoom' : 'Join Meet'}</span>
                      </a>
                      <button
                        onClick={() => handleCompleteSession(b._id || b.id)}
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                      >
                        <CheckCircle2 size={14} color="#16a34a" /> Complete Session
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Wallet Transactions */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Coins size={20} color="#0d9488" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                Recent Wallet Activity
              </h3>
            </div>
            <Link to="/app/wallet" style={{ fontSize: '0.84rem', color: '#0d9488', fontWeight: 600 }}>
              Full Ledger &rarr;
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
              <Coins size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
              <p style={{ fontSize: '0.94rem' }}>No wallet transactions yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentTransactions.map((tx) => (
                <div key={tx._id || tx.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #f1f5f9'
                }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}>
                      {tx.description}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.74rem', color: '#94a3b8' }}>
                      {new Date(tx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span style={{
                    fontWeight: 700,
                    fontSize: '0.94rem',
                    color: tx.amount > 0 ? '#0d9488' : '#e11d48'
                  }}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Credits
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
