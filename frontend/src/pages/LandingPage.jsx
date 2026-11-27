import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Clock, Coins, Sparkles, BookOpen, Shield,
  Award, ArrowRight, CheckCircle2, Users, Star,
  GraduationCap, TrendingUp, Zap
} from 'lucide-react';

export default function LandingPage() {
  const [featuredSkills, setFeaturedSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, isStudent, isAdmin, loginStudent, loginAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        const [skillsRes, catsRes] = await Promise.all([
          api.getSkills(),
          api.getCategories()
        ]);
        setFeaturedSkills(skillsRes.skills.slice(0, 6));
        setCategories(catsRes.categories);
      } catch (err) {
        console.error("Error loading landing data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleQuickDemoStudent = async () => {
    try {
      await loginStudent('alex@skillchain.org', 'password123');
      navigate('/app/dashboard');
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickDemoAdmin = async () => {
    try {
      await loginAdmin('admin@skillchain.org', 'admin123');
      navigate('/admin/dashboard');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ backgroundColor: '#ffffff' }}>
      {/* Hero Section */}
      <section className="hero-gradient" style={{ color: 'white', padding: '90px 24px 110px', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative background circles */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(20, 184, 166, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '50px', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(20, 184, 166, 0.12)', border: '1px solid rgba(45, 212, 191, 0.3)', padding: '6px 14px', borderRadius: '30px', marginBottom: '20px' }}>
              <Clock size={16} color="#2dd4bf" />
              <span style={{ color: '#2dd4bf', fontSize: '0.85rem', fontWeight: 700 }}>
                TIME BANKING ECOSYSTEM FOR STUDENTS
              </span>
            </div>

            <h1 style={{ fontSize: '3.4rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px', letterSpacing: '-0.02em' }}>
              Teach One Hour.<br />
              <span style={{ background: 'linear-gradient(135deg, #2dd4bf, #0d9488)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Earn One Credit.
              </span><br />
              Learn Any Skill.
            </h1>

            <p style={{ fontSize: '1.18rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '32px', maxWidth: '540px' }}>
              Skill Chain transforms teaching time into reciprocal currency. No money is exchanged. Every hour you spend mentoring fellow students earns 1 Time Credit you can redeem to learn any skill.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '40px' }}>
              <Link to="/register" className="btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
                Start Learning Free <ArrowRight size={18} />
              </Link>
              <Link to="/explore" className="btn-secondary" style={{ padding: '14px 28px', fontSize: '1rem', background: 'rgba(255,255,255,0.06)', color: 'white', border: '1px solid rgba(255,255,255,0.18)' }}>
                Browse 10+ Skills
              </Link>
            </div>

            {/* Quick Demo Login Box */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(45, 212, 191, 0.25)',
              borderRadius: '14px',
              padding: '16px 20px',
              maxWidth: '520px'
            }}>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700, marginBottom: '10px' }}>
                ⚡ 1-Click Interactive Demo Access:
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleQuickDemoStudent}
                  className="btn-primary"
                  style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                >
                  <GraduationCap size={15} /> Student Demo (Alex)
                </button>
                <button
                  onClick={handleQuickDemoAdmin}
                  style={{
                    background: '#1e293b',
                    color: '#e2e8f0',
                    border: '1px solid #334155',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Shield size={15} color="#2dd4bf" /> Admin Demo (Eleanor)
                </button>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div style={{ position: 'relative' }}>
            <div style={{
              background: 'linear-gradient(135deg, #0e203f 0%, #173463 100%)',
              border: '1px solid rgba(45, 212, 191, 0.3)',
              borderRadius: '24px',
              padding: '36px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
              {/* Header inside card */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <span className="badge badge-teal" style={{ marginBottom: '6px' }}>TIME VALUE PROOF</span>
                  <h3 style={{ fontSize: '1.3rem', color: 'white' }}>1 Hour = 1 Credit</h3>
                </div>
                <div className="credit-coin" style={{ fontSize: '1.1rem', padding: '8px 18px' }}>
                  <Coins size={20} /> 1.00 SC
                </div>
              </div>

              {/* Reciprocal Loop Demonstration */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#0d9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen size={18} color="white" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>Step 1: Teach</p>
                    <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: 'white' }}>Alex teaches React Web Dev for 1 Hour</p>
                  </div>
                  <span style={{ color: '#2dd4bf', fontWeight: 700, fontSize: '0.95rem' }}>+1 Credit</span>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#25549e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={18} color="white" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>Step 2: Learn</p>
                    <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: 'white' }}>Alex redeems 1 Credit to learn Spanish from Sophia</p>
                  </div>
                  <span style={{ color: '#f87171', fontWeight: 700, fontSize: '0.95rem' }}>-1 Credit</span>
                </div>
              </div>

              {/* Escrow Guarantee */}
              <div style={{
                background: 'rgba(20, 184, 166, 0.1)',
                border: '1px dashed #2dd4bf',
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Shield size={22} color="#2dd4bf" />
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#ccfbf1', lineHeight: 1.4 }}>
                  <strong>Escrow Security:</strong> Credits are held safely and only released when the 1-hour session is marked completed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section style={{ padding: '90px 24px', backgroundColor: '#f8fafc' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 60px' }}>
            <span className="badge badge-teal" style={{ marginBottom: '12px' }}>SIMPLE 3-STEP CYCLE</span>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '14px' }}>
              How Skill Chain Works
            </h2>
            <p style={{ color: '#64748b', fontSize: '1.05rem', lineHeight: 1.6 }}>
              A zero-friction, peer-to-peer ecosystem where student knowledge is the only currency.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
            <div className="card card-hover" style={{ padding: '36px', position: 'relative' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: '#f0fdfa', color: '#0d9488', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <BookOpen size={28} />
              </div>
              <span style={{ position: 'absolute', top: '24px', right: '24px', fontSize: '2.5rem', fontWeight: 900, color: '#e2e8f0' }}>01</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                List Your Skill
              </h3>
              <p style={{ color: '#64748b', lineHeight: 1.6, fontSize: '0.94rem' }}>
                Are you great at Python, Figma, Spanish, or Public Speaking? Post a skill outline, duration (1 hr), and your open schedule availability slots.
              </p>
            </div>

            <div className="card card-hover" style={{ padding: '36px', position: 'relative' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: '#ecfeff', color: '#0891b2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Coins size={28} />
              </div>
              <span style={{ position: 'absolute', top: '24px', right: '24px', fontSize: '2.5rem', fontWeight: 900, color: '#e2e8f0' }}>02</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                Teach & Earn Credits
              </h3>
              <p style={{ color: '#64748b', lineHeight: 1.6, fontSize: '0.94rem' }}>
                Host your 1-hour session over the built-in video link. When finished, 1 Time Credit is transferred directly into your Time Wallet.
              </p>
            </div>

            <div className="card card-hover" style={{ padding: '36px', position: 'relative' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Award size={28} />
              </div>
              <span style={{ position: 'absolute', top: '24px', right: '24px', fontSize: '2.5rem', fontWeight: 900, color: '#e2e8f0' }}>03</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                Learn & Get Certified
              </h3>
              <p style={{ color: '#64748b', lineHeight: 1.6, fontSize: '0.94rem' }}>
                Spend your earned credits to learn any skill from peer mentors. Receive a cryptographic verified Certificate of Completion for your portfolio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Skills Carousel / Grid */}
      <section style={{ padding: '90px 24px', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="badge badge-teal" style={{ marginBottom: '10px' }}>EXPLORE POPULAR MENTORSHIPS</span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0f172a' }}>
                Learn From Top Student Mentors
              </h2>
            </div>
            <Link to="/explore" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              View All Skills <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
            {featuredSkills.map((skill) => (
              <div key={skill._id || skill.id} className="card card-hover" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span className="badge badge-teal">{skill.category}</span>
                    <span className="credit-coin" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
                      <Clock size={12} /> 1 Hr = 1 Credit
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px', lineHeight: 1.3 }}>
                    {skill.title}
                  </h3>

                  <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {skill.description}
                  </p>
                </div>

                <div>
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={skill.tutor_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                        alt={skill.tutor_name}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <p style={{ margin: 0, fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}>{skill.tutor_name}</p>
                        <p style={{ margin: 0, fontSize: '0.74rem', color: '#94a3b8' }}>{skill.tutor_university || 'Student Mentor'}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#d97706', fontSize: '0.88rem', fontWeight: 700 }}>
                      <Star size={15} fill="#f59e0b" color="#f59e0b" />
                      <span>{skill.rating ? Number(skill.rating).toFixed(1) : '5.0'}</span>
                    </div>
                  </div>

                  <Link
                    to={`/explore?skill=${skill._id || skill.id}`}
                    className="btn-primary"
                    style={{ width: '100%', padding: '10px 0', fontSize: '0.88rem' }}
                  >
                    View Curriculum & Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Stats Bar */}
      <section style={{ backgroundColor: '#0a172e', color: 'white', padding: '60px 24px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '30px', textAlign: 'center' }}>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: '#2dd4bf', marginBottom: '6px' }}>100%</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', margin: 0 }}>Cash-Free Skill Swapping</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>1 Hr</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', margin: 0 }}>Standard Learning Unit</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: '#2dd4bf', marginBottom: '6px' }}>2 Free</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', margin: 0 }}>Starter Credits on Sign-up</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: '#ffffff', marginBottom: '6px' }}>Verified</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', margin: 0 }}>MongoDB Backed Audit Ledger</p>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section style={{ padding: '80px 24px', textAlign: 'center', backgroundColor: '#f0fdfa' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px' }}>
            Ready to exchange knowledge?
          </h2>
          <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '32px', lineHeight: 1.6 }}>
            Join hundreds of university students teaching coding, design, languages, and sciences. Receive 2 free credits immediately.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              Create Student Account
            </Link>
            <Link to="/login" className="btn-secondary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
