import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar, Clock, Video, CheckCircle2, XCircle,
  Star, Award, MessageSquare, AlertCircle, X,
  Edit3, ExternalLink
} from 'lucide-react';
import {
  PlatformBadge, MeetingActionBox, MeetingPlatformSelector,
  GoogleMeetIcon, ZoomIcon
} from '../../components/MeetingPlatformBadge';

export default function BookSessions() {
  const { user, refreshUser, showToast } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'learning', 'teaching'
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Review Modal
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Edit Meeting Platform Modal
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [editPlatform, setEditPlatform] = useState('google_meet');
  const [editCustomLink, setEditCustomLink] = useState('');
  const [savingMeeting, setSavingMeeting] = useState(false);

  useEffect(() => {
    loadBookings();
  }, [activeTab]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const mode = activeTab === 'all' ? 'all' : (activeTab === 'learning' ? 'learning' : 'teaching');
      const res = await api.getBookings({ mode });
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
      await refreshUser();
      loadBookings();
      // If user is learner, open review prompt
      const b = bookings.find(x => (x._id || x.id) === bookingId);
      if (b && b.learner_id === user?._id) {
        setReviewBooking(b);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this session? The 1 Time Credit will be refunded to the learner.")) return;
    try {
      const res = await api.cancelBooking(bookingId);
      showToast(res.message);
      await refreshUser();
      loadBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openEditMeeting = (b) => {
    setEditingMeeting(b);
    setEditPlatform(b.meeting_platform || 'google_meet');
    setEditCustomLink(b.meeting_link || '');
  };

  const handleSaveMeeting = async (e) => {
    e.preventDefault();
    if (!editingMeeting) return;

    setSavingMeeting(true);
    try {
      const res = await api.updateMeeting(editingMeeting._id || editingMeeting.id, {
        meeting_platform: editPlatform,
        meeting_link: editCustomLink
      });
      showToast(res.message);
      setEditingMeeting(null);
      loadBookings();
    } catch (err) {
      showToast(err.message || 'Failed to update meeting platform', 'error');
    } finally {
      setSavingMeeting(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      await api.submitReview(reviewBooking._id || reviewBooking.id, { rating, comment });
      showToast("Thank you for submitting your review!");
      setReviewBooking(null);
      setComment('');
      loadBookings();
    } catch (err) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (statusFilter === 'all') return true;
    return b.status === statusFilter;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
            Booked Learning Sessions
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.96rem', margin: 0 }}>
            Manage upcoming live video sessions, release escrow credits, and download certificates.
          </p>
        </div>

        <Link to="/app/explore" className="btn-primary" style={{ padding: '10px 18px', fontSize: '0.9rem' }}>
          + Book New Session
        </Link>
      </div>

      {/* Tabs & Filters */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        {/* Role Tabs */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('all')}
            className={`badge ${activeTab === 'all' ? 'badge-navy' : 'badge-teal'}`}
            style={{ cursor: 'pointer', padding: '8px 16px', fontSize: '0.86rem' }}
          >
            All Sessions ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('learning')}
            className={`badge ${activeTab === 'learning' ? 'badge-navy' : 'badge-teal'}`}
            style={{ cursor: 'pointer', padding: '8px 16px', fontSize: '0.86rem' }}
          >
            I am Learning
          </button>
          <button
            onClick={() => setActiveTab('teaching')}
            className={`badge ${activeTab === 'teaching' ? 'badge-navy' : 'badge-teal'}`}
            style={{ cursor: 'pointer', padding: '8px 16px', fontSize: '0.86rem' }}
          >
            I am Teaching
          </button>
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.84rem', color: '#64748b' }}>Filter Status:</span>
          <select
            className="form-input"
            style={{ width: '150px', padding: '6px 12px', fontSize: '0.86rem' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading sessions...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px', color: '#64748b' }}>
          <Calendar size={48} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
          <h3 style={{ fontSize: '1.2rem', color: '#0f172a', marginBottom: '8px' }}>No sessions found</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '20px' }}>Book a session with a mentor or list your own skill to start teaching.</p>
          <Link to="/app/explore" className="btn-primary">
            Explore Skills
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filtered.map((b) => {
            const isTutor = b.tutor_id === user?._id;
            const isLearner = b.learner_id === user?._id;

            return (
              <div key={b._id || b.id} className="card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className={`badge ${isTutor ? 'badge-teal' : 'badge-cyan'}`}>
                        {isTutor ? 'Teaching Session' : 'Learning Session'}
                      </span>
                      <PlatformBadge platform={b.meeting_platform || 'google_meet'} />
                      {b.status === 'confirmed' && <span className="badge badge-emerald">Confirmed & Scheduled</span>}
                      {b.status === 'completed' && <span className="badge badge-teal">Completed & Escrow Settled</span>}
                      {b.status === 'cancelled' && <span className="badge badge-rose">Cancelled (Refunded)</span>}
                    </div>

                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>
                      {b.skill_title}
                    </h3>

                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                      {isTutor ? (
                        <>Learner: <strong style={{ color: '#0f172a' }}>{b.learner_name}</strong></>
                      ) : (
                        <>Mentor: <strong style={{ color: '#0f172a' }}>{b.tutor_name}</strong></>
                      )}
                    </p>
                  </div>

                  {/* Date & Time pill */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
                      <Calendar size={16} color="#0d9488" /> {b.session_date}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                      {b.session_time} (1 Hour)
                    </div>
                  </div>
                </div>

                {b.learner_notes && (
                  <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', fontSize: '0.84rem', color: '#475569', marginBottom: '18px', borderLeft: '3px solid #0d9488' }}>
                    <strong>Session Goal:</strong> {b.learner_notes}
                  </div>
                )}

                {/* Classroom Video Link Box (Google Meet / Zoom) */}
                {b.status === 'confirmed' && (
                  <MeetingActionBox booking={b} onUpdateMeeting={() => openEditMeeting(b)} />
                )}

                {/* Actions Footer */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {b.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() => handleComplete(b._id || b.id)}
                          className="btn-primary"
                          style={{ padding: '8px 16px', fontSize: '0.86rem' }}
                        >
                          <CheckCircle2 size={16} /> Complete Session & Release Escrow
                        </button>

                        <button
                          onClick={() => handleCancel(b._id || b.id)}
                          className="btn-danger"
                          style={{ padding: '8px 14px', fontSize: '0.86rem' }}
                        >
                          <XCircle size={15} /> Cancel & Refund
                        </button>
                      </>
                    )}

                    {b.status === 'completed' && (
                      <>
                        <Link
                          to="/app/certificates"
                          className="btn-secondary"
                          style={{ padding: '8px 14px', fontSize: '0.86rem', background: '#f0fdfa', borderColor: '#ccfbf1', color: '#0f766e' }}
                        >
                          <Award size={16} /> View Verified Certificate
                        </Link>
                        {isLearner && (
                          <button
                            onClick={() => setReviewBooking(b)}
                            className="btn-secondary"
                            style={{ padding: '8px 14px', fontSize: '0.86rem' }}
                          >
                            <Star size={15} color="#d97706" /> Leave Star Review
                          </button>
                        )}
                      </>
                    )}
                  </div>

                  <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                    Credit Escrow: {b.credit_cost} SC (Settled 1:1)
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {reviewBooking && (
        <div className="modal-backdrop" onClick={() => setReviewBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Review Session with {reviewBooking.tutor_name}
              </h3>
              <button onClick={() => setReviewBooking(null)} style={{ background: '#f1f5f9', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} color="#64748b" />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              {reviewError && (
                <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', fontSize: '0.86rem', marginBottom: '16px' }}>
                  {reviewError}
                </div>
              )}

              <form onSubmit={handleSubmitReview}>
                <div className="form-group">
                  <label className="form-label">Star Rating</label>
                  <div style={{ display: 'flex', gap: '8px', margin: '8px 0 16px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        style={{ background: 'transparent', padding: '4px' }}
                      >
                        <Star
                          size={28}
                          fill={star <= rating ? '#f59e0b' : 'none'}
                          color={star <= rating ? '#f59e0b' : '#cbd5e1'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Feedback / Testimonial</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    placeholder="Describe how helpful the mentor was, clarity of instruction, and skills acquired..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button type="button" onClick={() => setReviewBooking(null)} className="btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={submittingReview} className="btn-primary">
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Classroom Meeting Platform Modal */}
      {editingMeeting && (
        <div className="modal-backdrop" onClick={() => setEditingMeeting(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Classroom Meeting Platform
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  {editingMeeting.skill_title}
                </p>
              </div>
              <button
                onClick={() => setEditingMeeting(null)}
                style={{ background: '#f1f5f9', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} color="#64748b" />
              </button>
            </div>

            <form onSubmit={handleSaveMeeting} style={{ padding: '24px' }}>
              <MeetingPlatformSelector
                value={editPlatform}
                onChange={setEditPlatform}
              />

              <div className="form-group" style={{ marginTop: '16px' }}>
                <label className="form-label">
                  Custom Meeting Link (Optional)
                </label>
                <input
                  type="url"
                  className="form-input"
                  placeholder={editPlatform === 'google_meet' ? 'https://meet.google.com/xxx-yyyy-zzz' : 'https://zoom.us/j/123456789'}
                  value={editCustomLink}
                  onChange={(e) => setEditCustomLink(e.target.value)}
                />
                <p style={{ margin: '4px 0 0 0', fontSize: '0.74rem', color: '#94a3b8' }}>
                  Leave empty to automatically generate a fresh {editPlatform === 'google_meet' ? 'Google Meet code' : 'Zoom room with Passcode'}.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" onClick={() => setEditingMeeting(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={savingMeeting} className="btn-primary">
                  {savingMeeting ? 'Updating...' : 'Save & Update Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
