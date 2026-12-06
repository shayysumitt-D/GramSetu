import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="dashboard-main">
        <header style={{ height: 60, background: '#fff', borderBottom: '1px solid var(--border-light)', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 99, boxShadow: 'var(--shadow-xs)' }}>
          <button onClick={() => setSidebarOpen(true)} className="btn btn-ghost btn-icon mobile-menu-toggle" style={{ display: 'none' }}><Menu size={20} /></button>
          <div style={{ fontSize: '.875rem', color: 'var(--text-muted)' }}>
            <span style={{ background: 'var(--accent-lightest)', color: 'var(--accent)', fontSize: '.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20, marginRight: 8 }}>ADMIN</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name}</span>
          </div>
          <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>GramSetu Administration</div>
        </header>
        <div className="dashboard-content"><Outlet /></div>
      </div>
      <style>{`@media(max-width:900px){.mobile-menu-toggle{display:flex!important}}`}</style>
    </div>
  );
};
export default AdminLayout;

