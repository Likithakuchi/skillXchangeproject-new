import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Compass, PlusCircle, Calendar,
  MessageSquare, Wallet, Award, User, Settings,
  LogOut, Coins, BookOpen
} from 'lucide-react';

export default function StudentSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/app/explore', label: 'Explore Skills', icon: Compass },
    { to: '/app/my-skills', label: 'My Teaching Skills', icon: BookOpen },
    { to: '/app/sessions', label: 'Booked Sessions', icon: Calendar },
    { to: '/app/messages', label: 'Messages', icon: MessageSquare },
    { to: '/app/wallet', label: 'Time Credit Wallet', icon: Wallet },
    { to: '/app/certificates', label: 'Certificates', icon: Award },
    { to: '/app/profile', label: 'My Profile', icon: User },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside style={{
      width: '260px',
      backgroundColor: '#ffffff',
      borderRight: '1px solid #e2e8f0',
      minHeight: 'calc(100vh - 72px)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px 16px',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div>
        {/* User Mini Profile Card */}
        <div style={{
          background: 'linear-gradient(135deg, #0a172e, #132b53)',
          borderRadius: '16px',
          padding: '16px',
          color: 'white',
          marginBottom: '24px',
          boxShadow: 'var(--shadow-md)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
              alt={user?.full_name}
              style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #2dd4bf' }}
            />
            <div style={{ overflow: 'hidden' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, margin: 0, textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                {user?.full_name}
              </h4>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0 }}>
                {user?.university || "Student Learner"}
              </p>
            </div>
          </div>

          {/* Live Credit Display */}
          <div style={{
            background: 'rgba(20, 184, 166, 0.15)',
            border: '1px solid rgba(20, 184, 166, 0.3)',
            borderRadius: '10px',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span style={{ fontSize: '0.75rem', color: '#ccfbf1', fontWeight: 600 }}>Time Credits</span>
            <span style={{ fontSize: '0.95rem', color: '#2dd4bf', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Coins size={14} /> {user?.time_credits ?? 0}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#0f766e' : '#475569',
                  backgroundColor: isActive ? '#f0fdfa' : 'transparent',
                  border: isActive ? '1px solid #ccfbf1' : '1px solid transparent',
                  transition: 'all 0.15s ease'
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: '#dc2626',
            backgroundColor: '#fee2e2',
            transition: 'background 0.2s'
          }}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
