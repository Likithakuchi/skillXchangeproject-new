import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import StudentSidebar from './StudentSidebar';

export default function StudentLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <StudentSidebar />
        <main style={{ flex: 1, padding: '32px 40px', maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
