import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar, Search, Video, CheckCircle2,
  XCircle, Filter, ArrowRight
} from 'lucide-react';
import { PlatformBadge } from '../../components/MeetingPlatformBadge';

export default function ManageBookingsAdmin() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useAuth();

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const loadBookings = async () => {
    try {
      const res = await api.getBookings({ status: statusFilter });
      setBookings(res.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (bookingId) => {
    try {
      const res = await api.completeSession(bookingId);
      showToast(res.message);
      loadBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Admin override: are you sure you want to cancel and refund 1 credit?")) return;
    try {
      const res = await api.cancelBooking(bookingId);
      showToast(res.message);
      loadBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Manage Platform Bookings
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.94rem', marginTop: '4px' }}>
            Full system audit of all learning reservations across students.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '18px 24px', marginBottom: '28px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>Filter Booking Status:</span>
          <select
            className="form-input"
            style={{
              width: '180px',
              backgroundColor: '#070e1c',
              borderColor: '#1e293b',
              color: '#ffffff'
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Bookings</option>
            <option value="confirmed">Confirmed / Ongoing</option>
            <option value="completed">Completed & Settled</option>
            <option value="cancelled">Cancelled & Refunded</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div style={{ background: '#0a172e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No bookings found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Skill</th>
                <th style={{ padding: '12px 14px' }}>Instructor</th>
                <th style={{ padding: '12px 14px' }}>Learner</th>
                <th style={{ padding: '12px 14px' }}>Session Schedule</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Admin Controls</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id || b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px', maxWidth: '240px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>
                      {b.skill_title}
                    </h4>
                    <div style={{ marginTop: '4px' }}>
                      <PlatformBadge platform={b.meeting_platform || 'google_meet'} />
                    </div>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    <strong>{b.tutor_name}</strong>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1' }}>
                    <strong>{b.learner_name}</strong>
                  </td>
                  <td style={{ padding: '14px', color: '#cbd5e1', fontSize: '0.82rem' }}>
                    <div>{b.session_date}</div>
                    <div style={{ color: '#94a3b8' }}>{b.session_time}</div>
                  </td>
                  <td style={{ padding: '14px' }}>
                    {b.status === 'confirmed' && <span className="badge badge-emerald">Confirmed</span>}
                    {b.status === 'completed' && <span className="badge badge-teal">Completed</span>}
                    {b.status === 'cancelled' && <span className="badge badge-rose">Cancelled</span>}
                  </td>
                  <td style={{ padding: '14px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      {b.status === 'confirmed' && (
                        <>
                          <button
                            onClick={() => handleComplete(b._id || b.id)}
                            style={{
                              background: 'rgba(16, 185, 129, 0.15)',
                              color: '#34d399',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              fontSize: '0.76rem',
                              fontWeight: 600
                            }}
                          >
                            Mark Completed
                          </button>
                          <button
                            onClick={() => handleCancel(b._id || b.id)}
                            style={{
                              background: 'rgba(239, 68, 68, 0.15)',
                              color: '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              fontSize: '0.76rem',
                              fontWeight: 600
                            }}
                          >
                            Cancel & Refund
                          </button>
                        </>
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
