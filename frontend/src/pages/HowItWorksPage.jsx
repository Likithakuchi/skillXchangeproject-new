import React from 'react';
import { Link } from 'react-router-dom';
import {
  Clock, Coins, Award, Shield, Users,
  CheckCircle2, ArrowRight, Sparkles, BookOpen
} from 'lucide-react';

export default function HowItWorksPage() {
  return (
    <div style={{ backgroundColor: '#ffffff' }}>
      {/* Header Banner */}
      <section className="hero-gradient" style={{ color: 'white', padding: '70px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <span className="badge badge-teal" style={{ marginBottom: '14px' }}>TIME BANKING REVOLUTION</span>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '16px' }}>
            Teach One Hour. Earn One Credit.<br />
            <span style={{ color: '#2dd4bf' }}>Learn Any Skill.</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#cbd5e1', lineHeight: 1.6, maxWidth: '640px', margin: '0 auto' }}>
            Skill Chain is a democratic platform built for university students where money is removed from the equation. An hour of your time is worth exactly an hour of anyone else's time.
          </p>
        </div>
      </section>

      {/* 4 Pillars */}
      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px' }}>
          <div className="card" style={{ padding: '30px' }}>
            <div style={{ background: '#f0fdfa', color: '#0d9488', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
              <Clock size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Equality of Time
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Teaching quantum physics or conversational Spanish has equal value: 1 hour spent tutoring earns you 1 credit. No hierarchical pricing.
            </p>
          </div>

          <div className="card" style={{ padding: '30px' }}>
            <div style={{ background: '#ecfeff', color: '#0891b2', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
              <Coins size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Time Credit Wallet
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Credits are stored in your secure wallet ledger. You receive 2 free starter credits upon registering so you can start learning right away.
            </p>
          </div>

          <div className="card" style={{ padding: '30px' }}>
            <div style={{ background: '#f0fdf4', color: '#16a34a', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
              <Shield size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Escrow Protection
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.6 }}>
              When you book a session, 1 credit is held in platform escrow. It is only transferred to the mentor when the session is marked completed.
            </p>
          </div>

          <div className="card" style={{ padding: '30px' }}>
            <div style={{ background: '#fffbeb', color: '#d97706', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
              <Award size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
              Verified Certificates
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Every completed learning session generates an official Certificate of Completion with a unique verification code for your resume and LinkedIn.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <Link to="/register" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
            Get Started with 2 Free Credits <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
