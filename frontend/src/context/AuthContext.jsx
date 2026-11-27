import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  api, getAuthToken, setAuthToken, removeAuthToken,
  getStoredUser, setStoredUser, removeStoredUser
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [token, setToken] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const closeToast = () => setToast(null);

  // Check and refresh user profile on initial load
  useEffect(() => {
    async function loadUser() {
      const storedToken = getAuthToken();
      if (storedToken) {
        try {
          const res = await api.getCurrentUser();
          setUser(res.user);
          setStoredUser(res.user);
        } catch (err) {
          console.error("Session expired or invalid token:", err);
          logout();
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  const loginStudent = async (email, password) => {
    const res = await api.studentLogin({ email, password });
    setAuthToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    showToast(`Welcome back, ${res.user.full_name}!`);
    return res.user;
  };

  const loginAdmin = async (email, password) => {
    const res = await api.adminLogin({ email, password });
    setAuthToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    showToast(`Administrator session started.`);
    return res.user;
  };

  const registerStudent = async (formData) => {
    const res = await api.studentRegister(formData);
    setAuthToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    showToast(`Registration successful! 2 Starter Time Credits added to your wallet!`);
    return res.user;
  };

  const logout = () => {
    removeAuthToken();
    removeStoredUser();
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.getCurrentUser();
      setUser(res.user);
      setStoredUser(res.user);
      return res.user;
    } catch (err) {
      console.error("Failed to refresh user:", err);
    }
  };

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: !!token && !!user,
    isStudent: user?.role === 'student',
    isAdmin: user?.role === 'admin',
    loading,
    loginStudent,
    loginAdmin,
    registerStudent,
    logout,
    refreshUser,
    showToast,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 20px',
          borderRadius: '12px',
          background: toast.type === 'error' ? '#ef4444' : '#0d9488',
          color: 'white',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.25)',
          fontWeight: 600,
          fontSize: '0.92rem',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <span>{toast.message}</span>
          <button onClick={closeToast} style={{ background: 'transparent', color: 'white', fontSize: '1.2rem', padding: '0 4px', cursor: 'pointer' }}>&times;</button>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
