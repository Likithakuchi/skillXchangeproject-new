import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Shield, Award, Heart, Sparkles, BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#070e1c',
      color: '#94a3b8',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '60px 24px 30px'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '40px',
          marginBottom: '50px'
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ background: '#0d9488', padding: '6px', borderRadius: '8px', color: 'white' }}>
                <Clock size={20} />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>
                Skill<span style={{ color: '#2dd4bf' }}>Chain</span>
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '18px', color: '#94a3b8' }}>
              <strong>Teach One Hour. Earn One Credit. Learn Any Skill.</strong>
              <br />
              The democratic, decentralized time credit exchange empowering students to share knowledge equally.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-teal">Zero Cash Needed</span>
              <span className="badge badge-cyan">Verified Certificates</span>
            </div>
          </div>

          {/* Student Quick Links */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>
              Student Portal
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><Link to="/explore" style={{ color: '#cbd5e1' }}>Explore All Skills</Link></li>
              <li><Link to="/app/my-skills/new" style={{ color: '#cbd5e1' }}>Teach a Skill (+1 Credit/hr)</Link></li>
              <li><Link to="/app/wallet" style={{ color: '#cbd5e1' }}>Time Credit Wallet</Link></li>
              <li><Link to="/app/certificates" style={{ color: '#cbd5e1' }}>Verified Certificates</Link></li>
              <li><Link to="/login" style={{ color: '#cbd5e1' }}>Student Sign In</Link></li>
            </ul>
          </div>

          {/* Admin & Security */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>
              Platform Governance
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
              <li><Link to="/admin/login" style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}><Shield size={14} color="#2dd4bf" /> Admin Sign In</Link></li>
              <li><Link to="/how-it-works" style={{ color: '#cbd5e1' }}>Time Credit Economics</Link></li>
              <li><Link to="/admin/login" style={{ color: '#cbd5e1' }}>Skill Quality Standards</Link></li>
              <li><span style={{ color: '#64748b' }}>MongoDB Distributed Storage</span></li>
            </ul>
          </div>

          {/* Core Philosophy */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>
              The Time Banking Motto
            </h4>
            <div style={{
              background: 'rgba(13, 148, 136, 0.08)',
              border: '1px solid rgba(20, 184, 166, 0.2)',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '0.85rem',
              color: '#ccfbf1'
            }}>
              <p style={{ margin: 0, fontStyle: 'italic', lineHeight: 1.6 }}>
                "Everyone has something valuable to teach. Everyone has something exciting to learn. One hour of your time equals one hour of anyone else's time."
              </p>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '0.82rem'
        }}>
          <div>
            &copy; 2026 Skill Chain Platform. All rights reserved. Built with React, Django & MongoDB.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
            <span>Navy & Teal Edition</span>
            <span>&bull;</span>
            <Link to="/admin/login" style={{ color: '#2dd4bf' }}>Admin Gate</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
