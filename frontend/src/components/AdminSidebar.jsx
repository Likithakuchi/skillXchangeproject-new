import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert, LayoutDashboard, Users, BookOpen,
  CheckSquare, Calendar, Sliders, BarChart3,
  MessageSquare, Settings, LogOut, Coins, Shield
} from 'lucide-react';

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const adminNavItems = [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Manage Students', icon: Users },
    { to: '/admin/skills', label: 'Manage Skills', icon: BookOpen },
    { to: '/admin/review-skills', label: 'Approve / Reject Skills', icon: CheckSquare },
    { to: '/admin/bookings', label: 'Manage Bookings', icon: Calendar },
    { to: '/admin/sessions', label: 'Manage Sessions', icon: Sliders },
    { to: '/admin/credits', label: 'Manage Time Credits', icon: Coins },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/feedback', label: 'Feedback & Reviews', icon: MessageSquare },
    { to: '/admin/settings', label: 'Admin Settings', icon: Settings },
  ];

  return (
    <aside style={{
      width: '270px',
      backgroundColor: '#0a172e',
      borderRight: '1px solid rgba(255,255,255,0.1)',
      minHeight: 'calc(100vh - 72px)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px 16px',
      color: '#e2e8f0'
    }}>
      <div>
        {/* Admin Badge Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #0e203f, #1b3d75)',
          borderRadius: '16px',
          padding: '16px',
          border: '1px solid rgba(45, 212, 191, 0.3)',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ background: '#0d9488', padding: '6px', borderRadius: '8px', color: 'white' }}>
              <Shield size={18} />
            </div>
            <div>
              <span className="badge badge-teal" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                SUPER ADMIN
              </span>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, margin: '4px 0 0 0', color: '#ffffff' }}>
                {user?.full_name || "Platform Admin"}
              </h4>
            </div>
          </div>
          <p style={{ fontSize: '0.74rem', color: '#94a3b8', margin: 0 }}>
            Full system governance & credit oversight
          </p>
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {adminNavItems.map((item) => {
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
                  fontSize: '0.88rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#2dd4bf' : '#94a3b8',
                  backgroundColor: isActive ? 'rgba(45, 212, 191, 0.12)' : 'transparent',
                  border: isActive ? '1px solid rgba(45, 212, 191, 0.3)' : '1px solid transparent',
                  transition: 'all 0.15s ease'
                })}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: '#f87171',
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            transition: 'background 0.2s'
          }}
        >
          <LogOut size={17} />
          <span>Exit Admin Portal</span>
        </button>
      </div>
    </aside>
  );
}
