import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Sliders, Video, CheckCircle2, XCircle,
  Coins, Clock, ShieldCheck, ExternalLink
} from 'lucide-react';
import { PlatformBadge, GoogleMeetIcon, ZoomIcon } from '../../components/MeetingPlatformBadge';

export default function ManageSessionsAdmin() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const res = await api.getBookings();
      setSessions(res.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleForceComplete = async (bookingId) => {
    try {
      const res = await api.completeSession(bookingId);
      showToast(res.message);
      loadSessions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleForceCancel = async (bookingId) => {
    if (!window.confirm("Confirm admin cancellation and full escrow refund.")) return;
    try {
      const res = await api.cancelBooking(bookingId);
      showToast(res.message);
      loadSessions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
          Manage Platform Sessions & Escrow
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
          Live session room monitoring, dispute resolution, and time credit escrow management.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {sessions.map((s) => (
          <div
            key={s._id || s.id}
            style={{
              background: '#0a172e',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className={`badge ${
                    s.status === 'confirmed' ? 'badge-emerald' :
                    s.status === 'completed' ? 'badge-teal' : 'badge-rose'
                  }`}>
                    {s.status?.toUpperCase()}
                  </span>
                  <PlatformBadge platform={s.meeting_platform || 'google_meet'} />
                </div>
                <span style={{ fontSize: '0.76rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                  {s._id?.substring(0, 14)}
                </span>
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
                {s.skill_title}
              </h3>

              <div style={{ fontSize: '0.84rem', color: '#cbd5e1', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div>Instructor: <strong style={{ color: '#2dd4bf' }}>{s.tutor_name}</strong></div>
                <div>Learner: <strong style={{ color: '#ffffff' }}>{s.learner_name}</strong></div>
                <div>Schedule: {s.session_date} &bull; {s.session_time}</div>
              </div>

              {s.meeting_link && (
                <div style={{ background: '#070e1c', padding: '10px 14px', borderRadius: '8px', fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                    {s.meeting_link}
                  </span>
                  <a href={s.meeting_link} target="_blank" rel="noreferrer" style={{ color: '#2dd4bf', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Inspect <ExternalLink size={12} />
                  </a>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Escrow: 1 Credit
              </div>
              {s.status === 'confirmed' && (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => handleForceComplete(s._id || s.id)}
                    style={{
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: '#34d399',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 600
                    }}
                  >
                    Release Escrow
                  </button>
                  <button
                    onClick={() => handleForceCancel(s._id || s.id)}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 600
                    }}
                  >
                    Force Refund
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
