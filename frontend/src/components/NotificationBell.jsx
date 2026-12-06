import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import api from '../services/api';

const NotificationBell = () => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const fetch = async () => { try { const r = await api.get('/notifications/unread-count'); setCount(r.data.data.count); } catch {} };
    fetch();
    const t = setInterval(fetch, 30000);
    return () => clearInterval(t);
  }, []);
  return (
    <Link to="/citizen/notifications" style={{ position: 'relative', display: 'inline-flex', color: 'var(--text-secondary)', padding: 8 }}>
      <Bell size={20} />
      {count > 0 && (
        <span style={{ position: 'absolute', top: 4, right: 4, background: '#e53e3e', color: 'white', fontSize: '.65rem', fontWeight: 700, width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  );
};
export default NotificationBell;

