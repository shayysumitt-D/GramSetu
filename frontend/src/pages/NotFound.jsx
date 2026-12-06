import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
const NotFound = () => (
  <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
    <div style={{ fontSize: '6rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1, marginBottom: 16 }}>404</div>
    <h2 style={{ marginBottom: 8 }}>Page Not Found</h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: 28, maxWidth: 380 }}>The page you're looking for doesn't exist or has been moved.</p>
    <Link to="/" className="btn btn-primary"><Home size={18} /> Go Home</Link>
  </div>
);
export default NotFound;

