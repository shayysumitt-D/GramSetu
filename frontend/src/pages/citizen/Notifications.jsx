import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Check } from 'lucide-react';
import api from '../../services/api';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDateTime } from '../../utils/formatDate';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data?.data?.notifications || res.data?.notifications || []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
    } catch {
      // silent
    }
  };

  const markAllRead = async () => {
    setMarking(true);
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // silent
    } finally {
      setMarking(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const TYPE_ICON_COLOR = {
    application: { color: '#1a5c38', bg: '#e8f5ee' },
    grievance: { color: '#e8821e', bg: '#fff4e6' },
    announcement: { color: '#7c3aed', bg: '#f3e8ff' },
    scheme: { color: '#2563eb', bg: '#eff6ff' },
    system: { color: '#6b7280', bg: '#f3f4f6' },
  };

  return (
    <div className="notifications-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-outline btn-sm" onClick={markAllRead} disabled={marking}>
            {marking ? 'Marking...' : <><CheckCheck size={15} /> Mark All Read</>}
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : notifications.length === 0 ? (
            <EmptyState
              icon={<Bell size={44} />}
              title="No notifications"
              message="You're all caught up! New notifications will appear here."
              compact
            />
          ) : (
            <div className="notification-list">
              {notifications.map((n) => {
                const tc = TYPE_ICON_COLOR[n.type] || TYPE_ICON_COLOR.system;
                return (
                  <div
                    key={n._id}
                    className={`notification-item ${!n.isRead ? 'notification-unread' : ''}`}
                    onClick={() => !n.isRead && markRead(n._id)}
                  >
                    <div className="notification-icon" style={{ color: tc.color, background: tc.bg }}>
                      <Bell size={18} />
                    </div>
                    <div className="notification-body">
                      <div className="notification-title">{n.title}</div>
                      <div className="notification-message">{n.message}</div>
                      <div className="notification-time">{formatDateTime(n.createdAt)}</div>
                    </div>
                    <div className="notification-status">
                      {!n.isRead ? (
                        <div className="unread-dot" title="Mark as read">
                          <Check size={12} />
                        </div>
                      ) : (
                        <CheckCheck size={16} color="var(--color-text-muted)" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .notifications-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .notification-list { display: flex; flex-direction: column; }
        .notification-item {
          display: flex; align-items: flex-start; gap: 14px;
          padding: 16px 20px; border-bottom: 1px solid var(--color-border);
          cursor: pointer; transition: background 0.15s;
        }
        .notification-item:last-child { border-bottom: none; }
        .notification-item:hover { background: #f9fafb; }
        .notification-unread { background: #f0f9f4; }
        .notification-unread:hover { background: #e8f5ee; }
        .notification-icon { width: 42px; height: 42px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .notification-body { flex: 1; }
        .notification-title { font-weight: 700; font-size: 0.93rem; color: var(--color-text); margin-bottom: 4px; }
        .notification-message { font-size: 0.86rem; color: var(--color-text-light); line-height: 1.5; margin-bottom: 6px; }
        .notification-time { font-size: 0.76rem; color: var(--color-text-muted); }
        .notification-status { flex-shrink: 0; }
        .unread-dot {
          width: 26px; height: 26px; border-radius: 50%;
          background: var(--color-primary); color: white;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: transform 0.15s;
        }
        .unread-dot:hover { transform: scale(1.1); }
        @media (max-width: 600px) { .notifications-page { padding: 16px; } }
      `}</style>
    </div>
  );
}

