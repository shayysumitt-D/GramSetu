import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark, MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => (
  <footer style={{ background: 'var(--primary-dark)', color: 'rgba(255,255,255,.85)', marginTop: 'auto' }}>
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '52px 24px 28px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 36, marginBottom: 36 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 34, height: 34, background: 'var(--accent)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Landmark size={17} color="white" /></div>
            <span style={{ fontWeight: 800, color: 'white', fontSize: '1rem' }}>GramSetu</span>
          </div>
          <p style={{ fontSize: '.85rem', lineHeight: 1.7, color: 'rgba(255,255,255,.7)', marginBottom: 14 }}>A digital bridge connecting rural citizens with their Gram Panchayat for transparent e-governance.</p>
          <div style={{ fontSize: '.72rem', padding: '8px 12px', background: 'rgba(255,255,255,.1)', borderRadius: 8, color: 'rgba(255,255,255,.55)', lineHeight: 1.5 }}>⚠️ Academic prototype. Not an official government platform.</div>
        </div>
        <div>
          <h5 style={{ color: 'white', marginBottom: 14 }}>Quick Links</h5>
          {[['/', 'Home'], ['/login', 'Citizen Login'], ['/register', 'Register'], ['/schemes', 'Schemes'], ['/announcements', 'Announcements']].map(([to, label]) => (
            <Link key={to} to={to} style={{ display: 'block', marginBottom: 9, fontSize: '.85rem', color: 'rgba(255,255,255,.65)' }}>{label}</Link>
          ))}
        </div>
        <div>
          <h5 style={{ color: 'white', marginBottom: 14 }}>Services</h5>
          {['Service Applications', 'Grievance Reports', 'Application Tracking', 'Government Schemes', 'Announcements'].map(s => (
            <div key={s} style={{ marginBottom: 9, fontSize: '.85rem', color: 'rgba(255,255,255,.65)' }}>{s}</div>
          ))}
        </div>
        <div>
          <h5 style={{ color: 'white', marginBottom: 14 }}>Contact (Demo)</h5>
          {[[MapPin, 'Gram Panchayat Office, Village, India'], [Phone, '+91 00000 00000 (Demo only)'], [Mail, 'info@gramsetu.demo']].map(([Icon, text]) => (
            <div key={text} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', marginBottom: 11 }}>
              <Icon size={13} style={{ marginTop: 3, color: 'var(--accent-light)', flexShrink: 0 }} />
              <span style={{ fontSize: '.8rem', color: 'rgba(255,255,255,.65)', lineHeight: 1.5 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,.15)', paddingTop: 22, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <p style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.45)', margin: 0 }}>© {new Date().getFullYear()} GramSetu – Academic BCA Project. Not an official government platform.</p>
        <p style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.45)', margin: 0 }}>Built with React.js + Node.js + MongoDB</p>
      </div>
    </div>
  </footer>
);
export default Footer;

