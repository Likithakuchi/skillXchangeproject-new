import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRole }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid #e2e8f0',
          borderTopColor: '#0d9488',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Verifying authorization...</p>
      </div>
    );
  }

  // Not logged in
  if (!isAuthenticated) {
    if (allowedRole === 'admin') {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in as student trying to access admin
  if (allowedRole === 'admin' && user?.role !== 'admin') {
    return (
      <div style={{
        maxWidth: '500px',
        margin: '80px auto',
        padding: '36px',
        background: 'white',
        borderRadius: '16px',
        textAlign: 'center',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: '#fee2e2',
          color: '#dc2626',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px'
        }}>
          <ShieldAlert size={32} />
        </div>
        <h2 style={{ fontSize: '1.4rem', color: '#0f172a', marginBottom: '8px' }}>Access Denied</h2>
        <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '24px' }}>
          This route requires Administrator privileges. You are currently authenticated as a Student (<strong>{user?.email}</strong>).
        </p>
        <a href="/app/dashboard" className="btn-primary">
          Back to Student Portal
        </a>
      </div>
    );
  }

  // Logged in as admin trying to access student
  if (allowedRole === 'student' && user?.role !== 'student') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}
