import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Clock, Coins, User, Shield, LogOut, BookOpen,
  Sparkles, Layers, MessageSquare, Award
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isStudent, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '14px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
            padding: '8px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
                Skill<span style={{ color: '#2dd4bf' }}>Chain</span>
              </span>
              <span className="badge badge-teal" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                1 Hr = 1 Credit
              </span>
            </div>
            <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0 }}>
              Time Credit Skill Exchange
            </p>
          </div>
        </Link>

        {/* Center Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
          <Link to="/" style={{ color: '#cbd5e1', fontWeight: 500, fontSize: '0.92rem' }}>
            Home
          </Link>
          <Link to="/explore" style={{ color: '#cbd5e1', fontWeight: 500, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} color="#2dd4bf" />
            Explore Skills
          </Link>
          <Link to="/how-it-works" style={{ color: '#cbd5e1', fontWeight: 500, fontSize: '0.92rem' }}>
            How It Works
          </Link>
        </div>

        {/* Right Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {isAuthenticated ? (
            <>
              {isStudent && (
                <>
                  <Link to="/app/wallet" className="credit-coin" title="Your Time Credit Balance">
                    <Coins size={16} />
                    <span>{user?.time_credits ?? 0} Credits</span>
                  </Link>

                  <Link to="/app/dashboard" className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
                    <Layers size={16} color="#0d9488" />
                    Student Portal
                  </Link>
                </>
              )}

              {isAdmin && (
                <Link to="/admin/dashboard" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.88rem', background: '#0f172a', border: '1px solid #334155' }}>
                  <Shield size={16} color="#2dd4bf" />
                  Admin Dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="btn-secondary"
                style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.08)', color: '#f8fafc', border: '1px solid rgba(255,255,255,0.15)' }}
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: '#ffffff', fontWeight: 600, fontSize: '0.9rem', padding: '8px 14px' }}>
                Student Login
              </Link>
              <Link to="/register" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
                Join as Student
              </Link>
              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }} />
              <Link
                to="/admin/login"
                style={{
                  color: '#94a3b8',
                  fontSize: '0.82rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <Shield size={13} color="#2dd4bf" />
                Admin Portal
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
