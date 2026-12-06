import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Landmark, LayoutDashboard, FileText, MessageSquare, BookOpen, Bell, Users, Megaphone, User, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const citizenLinks = [
  { to: '/citizen/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/citizen/applications', icon: FileText, label: 'My Applications' },
  { to: '/citizen/grievances', icon: MessageSquare, label: 'My Grievances' },
  { to: '/citizen/schemes', icon: BookOpen, label: 'Gov. Schemes' },
  { to: '/citizen/announcements', icon: Megaphone, label: 'Announcements' },
  { to: '/citizen/notifications', icon: Bell, label: 'Notifications' },
  { to: '/citizen/profile', icon: User, label: 'Profile' },
];
const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/citizens', icon: Users, label: 'Citizens' },
  { to: '/admin/applications', icon: FileText, label: 'Applications' },
  { to: '/admin/grievances', icon: MessageSquare, label: 'Grievances' },
  { to: '/admin/schemes', icon: BookOpen, label: 'Gov. Schemes' },
  { to: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
  { to: '/admin/profile', icon: User, label: 'Profile' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const links = isAdmin ? adminLinks : citizenLinks;

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <>
      {isOpen && <div className="sidebar-overlay open" onClick={onClose} />}
      <aside style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 'var(--sidebar-width)', background: 'var(--bg-sidebar)', zIndex: 200, display: 'flex', flexDirection: 'column', overflowY: 'auto', transition: 'transform .3s ease' }} className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
        <div style={{ padding: '18px 18px', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, background: 'var(--accent)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Landmark size={17} color="white" /></div>
            <div><div style={{ fontWeight: 800, color: 'white', fontSize: '.95rem' }}>GramSetu</div><div style={{ fontSize: '.6rem', color: 'rgba(255,255,255,.5)' }}>{isAdmin ? 'Admin Portal' : 'Citizen Portal'}</div></div>
          </Link>
        </div>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(255,255,255,.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><User size={17} color="rgba(255,255,255,.8)" /></div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 600, color: 'white', fontSize: '.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.5)' }}>{user?.village}</div>
            </div>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '14px 10px' }}>
          {links.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to || location.pathname.startsWith(to + '/');
            return (
              <Link key={to} to={to} onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 9, marginBottom: 3, background: active ? 'rgba(255,255,255,.15)' : 'transparent', color: active ? 'white' : 'rgba(255,255,255,.65)', fontSize: '.86rem', fontWeight: active ? 600 : 400, transition: 'all .2s', textDecoration: 'none' }}>
                <Icon size={17} /><span style={{ flex: 1 }}>{label}</span>{active && <ChevronRight size={13} />}
              </Link>
            );
          })}
        </nav>
        <div style={{ padding: '10px', borderTop: '1px solid rgba(255,255,255,.1)' }}>
          <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 9, background: 'transparent', border: 'none', color: 'rgba(255,255,255,.65)', fontSize: '.86rem', cursor: 'pointer', transition: 'all .2s' }}>
            <LogOut size={17} /><span>Logout</span>
          </button>
        </div>
        <style>{`@media(max-width:900px){.sidebar{transform:${isOpen ? 'translateX(0)' : 'translateX(-100%)'}}}`}</style>
      </aside>
    </>
  );
};
export default Sidebar;

