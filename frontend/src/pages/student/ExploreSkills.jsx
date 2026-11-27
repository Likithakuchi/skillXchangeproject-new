import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Search, Filter, Clock, Coins, Star,
  BookOpen, Calendar, CheckCircle2, User, X,
  AlertCircle, MessageSquare
} from 'lucide-react';
import { MeetingPlatformSelector, PlatformBadge } from '../../components/MeetingPlatformBadge';

export default function ExploreSkills() {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('16:00 - 17:00');
  const [meetingPlatform, setMeetingPlatform] = useState('google_meet');
  const [learnerNotes, setLearnerNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUser, showToast, isAuthenticated } = useAuth();

  useEffect(() => {
    async function loadData() {
      try {
        const [skillsRes, catsRes] = await Promise.all([
          api.getSkills(),
          api.getCategories()
        ]);
        setSkills(skillsRes.skills);
        setCategories(catsRes.categories);

        // Check if query param skill ID was passed (from Landing Page)
        const paramSkillId = searchParams.get('skill');
        if (paramSkillId) {
          const found = skillsRes.skills.find(s => (s._id || s.id) === paramSkillId);
          if (found) {
            handleOpenDetails(found);
          }
        }
      } catch (err) {
        console.error("Error loading skills:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [searchParams]);

  const handleOpenDetails = async (skill) => {
    try {
      const res = await api.getSkillDetails(skill._id || skill.id);
      setSelectedSkill(res.skill);
      // default booking date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setBookingDate(tomorrow.toISOString().split('T')[0]);
      setBookingError('');
    } catch (e) {
      setSelectedSkill(skill);
    }
  };

  const handleBookSession = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setBookingError('');
    setBookingLoading(true);

    try {
      const res = await api.createBooking({
        skill_id: selectedSkill._id || selectedSkill.id,
        session_date: bookingDate,
        session_time: bookingTime,
        meeting_platform: meetingPlatform,
        learner_notes: learnerNotes
      });
      showToast(res.message);
      await refreshUser();
      setSelectedSkill(null);
      navigate('/app/sessions');
    } catch (err) {
      setBookingError(err.message || 'Failed to book session.');
    } finally {
      setBookingLoading(false);
    }
  };

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      skill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.tutor_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
    const matchesLevel = selectedLevel === 'All' || skill.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
          Explore Peer Learning Skills
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.96rem' }}>
          Discover hands-on skills taught by verified student mentors. 1 Hour = 1 Time Credit.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="card" style={{ padding: '20px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <div style={{ flex: '1 1 300px', position: 'relative' }}>
            <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '38px' }}
              placeholder="Search by skill name, topic, or mentor name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <select
              className="form-input"
              style={{ width: '180px' }}
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          <button
            onClick={() => setSelectedCategory('All')}
            className={`badge ${selectedCategory === 'All' ? 'badge-navy' : 'badge-teal'}`}
            style={{ cursor: 'pointer', padding: '6px 14px', fontSize: '0.82rem' }}
          >
            All Categories ({skills.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedCategory(c.name)}
              className={`badge ${selectedCategory === c.name ? 'badge-navy' : 'badge-teal'}`}
              style={{ cursor: 'pointer', padding: '6px 14px', fontSize: '0.82rem' }}
            >
              {c.name} ({c.count})
            </button>
          ))}
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading skills...</div>
      ) : filteredSkills.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <BookOpen size={48} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
          <h3 style={{ fontSize: '1.2rem', color: '#0f172a', marginBottom: '8px' }}>No skills match your filters</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '20px' }}>Try searching with different keywords or clear the category filter.</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setSelectedLevel('All'); }}
            className="btn-secondary"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
          {filteredSkills.map((skill) => (
            <div key={skill._id || skill.id} className="card card-hover" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span className="badge badge-teal">{skill.category}</span>
                  <span className="badge badge-cyan">{skill.level}</span>
                </div>

                <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px', lineHeight: 1.3 }}>
                  {skill.title}
                </h3>

                <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {skill.description}
                </p>
              </div>

              <div>
                {/* Tutor Row */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src={skill.tutor_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                      alt={skill.tutor_name}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <p style={{ margin: 0, fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>{skill.tutor_name}</p>
                      <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8' }}>{skill.tutor_university || 'Student Mentor'}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#d97706', fontSize: '0.88rem', fontWeight: 700 }}>
                    <Star size={15} fill="#f59e0b" color="#f59e0b" />
                    <span>{skill.rating ? Number(skill.rating).toFixed(1) : '5.0'}</span>
                  </div>
                </div>

                {/* Footer Price & Button */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div className="credit-coin" style={{ fontSize: '0.82rem', padding: '6px 12px' }}>
                    <Clock size={13} /> 1 Hr = 1 Credit
                  </div>
                  <button
                    onClick={() => handleOpenDetails(skill)}
                    className="btn-primary"
                    style={{ flex: 1, padding: '8px 14px', fontSize: '0.86rem' }}
                  >
                    View & Book
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skill Details & Booking Modal */}
      {selectedSkill && (
        <div className="modal-backdrop" onClick={() => setSelectedSkill(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
            <div style={{ padding: '28px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <span className="badge badge-teal">{selectedSkill.category}</span>
                  <span className="badge badge-cyan">{selectedSkill.level}</span>
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  {selectedSkill.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedSkill(null)}
                style={{ background: '#f1f5f9', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} color="#64748b" />
              </button>
            </div>

            <div style={{ padding: '28px', maxHeight: '70vh', overflowY: 'auto' }}>
              {/* Tutor Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#f8fafc', padding: '16px', borderRadius: '14px', marginBottom: '24px' }}>
                <img
                  src={selectedSkill.tutor_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                  alt={selectedSkill.tutor_name}
                  style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{selectedSkill.tutor_name}</h4>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>{selectedSkill.tutor_university || 'Student Mentor'}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#d97706', fontWeight: 700, fontSize: '1rem' }}>
                    <Star size={16} fill="#f59e0b" color="#f59e0b" />
                    <span>{selectedSkill.rating ? Number(selectedSkill.rating).toFixed(1) : '5.0'}</span>
                  </div>
                  <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                    {selectedSkill.students_taught || 0} students taught
                  </span>
                </div>
              </div>

              {/* Description */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>About This Skill</h4>
                <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.6 }}>{selectedSkill.description}</p>
              </div>

              {/* Syllabus */}
              {selectedSkill.syllabus && selectedSkill.syllabus.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>What You Will Learn (1 Hour Session)</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedSkill.syllabus.map((topic, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.88rem', color: '#334155' }}>
                        <CheckCircle2 size={16} color="#0d9488" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prerequisites */}
              {selectedSkill.prerequisites && (
                <div style={{ marginBottom: '24px', background: '#f0fdfa', padding: '12px 16px', borderRadius: '10px', border: '1px solid #ccfbf1' }}>
                  <strong style={{ fontSize: '0.84rem', color: '#0f766e' }}>Prerequisites:</strong>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#134e4a' }}>{selectedSkill.prerequisites}</p>
                </div>
              )}

              {/* Booking Form */}
              <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: '20px' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={18} color="#0d9488" /> Book This Learning Session
                </h4>

                {bookingError && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    borderRadius: '8px',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fee2e2',
                    color: '#b91c1c',
                    fontSize: '0.88rem',
                    marginBottom: '16px'
                  }}>
                    <AlertCircle size={18} />
                    <span>{bookingError}</span>
                  </div>
                )}

                <form onSubmit={handleBookSession}>
                  <MeetingPlatformSelector value={meetingPlatform} onChange={setMeetingPlatform} />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Preferred Date *</label>
                      <input
                        type="date"
                        className="form-input"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Preferred Time Slot *</label>
                      <select
                        className="form-input"
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                      >
                        <option value="10:00 - 11:00 AM">10:00 - 11:00 AM</option>
                        <option value="14:00 - 15:00">2:00 - 3:00 PM</option>
                        <option value="16:00 - 17:00">4:00 - 5:00 PM</option>
                        <option value="18:00 - 19:00">6:00 - 7:00 PM</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Note for Mentor (Goals / Questions)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. I want to build a portfolio project using React components..."
                      value={learnerNotes}
                      onChange={(e) => setLearnerNotes(e.target.value)}
                    />
                  </div>

                  <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                    <div>
                      <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Cost (Time Banking Escrow)</span>
                      <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>1 Time Credit (1 Teaching Hour)</p>
                    </div>
                    <div className="credit-coin">
                      <Coins size={14} /> Your Balance: {user?.time_credits ?? 0}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="btn-primary"
                    style={{ width: '100%', padding: '12px', fontSize: '0.98rem' }}
                  >
                    {bookingLoading ? 'Reserving Session...' : 'Confirm Booking & Reserve 1 Credit in Escrow'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
