import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  useEffect(() => { const h = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', h); return () => window.removeEventListener('scroll', h); }, []);
  useEffect(() => setIsOpen(false), [location]);
  const dash = user?.role === 'admin' ? '/admin/dashboard' : '/citizen/dashboard';
  const navLinks = [['/', 'Home'], ['/schemes', 'Schemes'], ['/announcements', 'Announcements']];

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,.97)', backdropFilter: scrolled ? 'blur(8px)' : 'none', borderBottom: '1px solid var(--border-light)', boxShadow: scrolled ? 'var(--shadow-sm)' : 'none', transition: 'all .2s' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'var(--primary)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Landmark size={19} color="white" /></div>
          <div><div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--primary)' }}>GramSetu</div><div style={{ fontSize: '.62rem', color: 'var(--text-muted)', fontWeight: 500 }}>Gram Panchayat Portal</div></div>
        </Link>
        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {navLinks.map(([to, label]) => (
            <Link key={to} to={to} style={{ fontSize: '.875rem', fontWeight: 500, color: location.pathname === to ? 'var(--primary)' : 'var(--text-secondary)', transition: 'color .2s' }}>{label}</Link>
          ))}
        </div>
        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isAuthenticated ? <Link to={dash} className="btn btn-primary btn-sm">Dashboard</Link> : <>
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </>}
        </div>
        <button onClick={() => setIsOpen(!isOpen)} className="nav-mobile btn btn-ghost btn-icon" style={{ display: 'none' }}>{isOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      {isOpen && (
        <div style={{ background: '#fff', borderTop: '1px solid var(--border-light)', padding: '16px 24px 24px' }}>
          {navLinks.map(([to, label]) => <Link key={to} to={to} style={{ display: 'block', padding: '12px 0', borderBottom: '1px solid var(--border-light)', fontSize: '.95rem', fontWeight: 500 }}>{label}</Link>)}
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            {isAuthenticated ? <Link to={dash} className="btn btn-primary btn-full">Dashboard</Link> : <>
              <Link to="/login" className="btn btn-outline" style={{ flex: 1 }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ flex: 1 }}>Register</Link>
            </>}
          </div>
        </div>
      )}
      <style>{`@media(max-width:768px){.nav-desktop{display:none!important}.nav-mobile{display:flex!important}}`}</style>
    </nav>
  );
};
export default Navbar;

