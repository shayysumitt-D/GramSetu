import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
const Unauthorized = () => (
  <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
    <ShieldOff size={60} color="var(--accent)" style={{ marginBottom: 20 }} />
    <h2 style={{ marginBottom: 8 }}>Access Denied</h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>You don't have permission to view this page.</p>
    <Link to="/" className="btn btn-primary">Go Home</Link>
  </div>
);
export default Unauthorized;

