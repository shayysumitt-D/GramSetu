import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, AlertCircle, CheckCircle, Clock, Plus, ArrowRight, Bell } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/formatDate';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/citizen');
        setData(res.data.data);
      } catch {
        // silent fail
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = [
    {
      label: 'Total Applications',
      value: data?.totalApplications ?? 0,
      icon: FileText,
      colorClass: 'stat-icon-green',
      link: '/citizen/applications',
    },
    {
      label: 'Pending',
      value: data?.pendingApplications ?? 0,
      icon: Clock,
      colorClass: 'stat-icon-orange',
      link: '/citizen/applications',
    },
    {
      label: 'Approved',
      value: data?.approvedApplications ?? 0,
      icon: CheckCircle,
      colorClass: 'stat-icon-green',
      link: '/citizen/applications',
    },
    {
      label: 'My Grievances',
      value: data?.totalGrievances ?? 0,
      icon: AlertCircle,
      colorClass: 'stat-icon-purple',
      link: '/citizen/grievances',
    },
  ];

  const chartData = data?.appStatusDistribution
    ? Object.entries(data.appStatusDistribution).map(([name, value]) => ({
        name: name.replace(/_/g, ' '),
        count: value,
      }))
    : [];

  return (
    <div className="citizen-dashboard">
      {/* Greeting */}
      <div className="dashboard-greeting">
        <div>
          <h1 className="dashboard-title">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="dashboard-subtitle">Here's an overview of your activity on GramSetu.</p>
        </div>
        <div className="dashboard-quick-actions">
          <Link to="/citizen/applications/new" className="btn btn-primary btn-sm">
            <Plus size={15} /> New Application
          </Link>
          <Link to="/citizen/grievances/new" className="btn btn-warning btn-sm">
            <AlertCircle size={15} /> Report Problem
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid-4">
        {stats.map((s) => (
          <DashboardCard key={s.label} {...s} />
        ))}
      </div>

      {/* Chart + Quick Actions */}
      <div className="dashboard-mid-grid">
        {/* Bar Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Application Status Overview</h3>
          </div>
          <div className="card-body">
            {chartData.length === 0 ? (
              <EmptyState icon={<FileText size={32} />} title="No application data yet" message="Submit your first application to see stats." compact />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1a5c38" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Quick Action Cards */}
        <div className="quick-actions-card">
          <h3 className="card-title" style={{ marginBottom: 16, padding: '20px 20px 0' }}>Quick Actions</h3>
          <div className="quick-action-list">
            {[
              { icon: <FileText size={20} />, label: 'Apply for Service', sub: 'Submit new service request', link: '/citizen/applications/new', color: '#1a5c38' },
              { icon: <AlertCircle size={20} />, label: 'Report a Problem', sub: 'File a local grievance', link: '/citizen/grievances/new', color: '#e8821e' },
              { icon: <Bell size={20} />, label: 'View Announcements', sub: 'Latest Panchayat notices', link: '/announcements', color: '#7c3aed' },
              { icon: <CheckCircle size={20} />, label: 'Explore Schemes', sub: 'Government schemes for you', link: '/schemes', color: '#2563eb' },
            ].map((action) => (
              <Link key={action.label} to={action.link} className="quick-action-item">
                <div className="quick-action-icon" style={{ color: action.color, background: action.color + '15' }}>
                  {action.icon}
                </div>
                <div className="quick-action-text">
                  <span className="quick-action-label">{action.label}</span>
                  <span className="quick-action-sub">{action.sub}</span>
                </div>
                <ArrowRight size={16} color="var(--color-text-muted)" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3 className="card-title">Recent Applications</h3>
          <Link to="/citizen/applications" className="card-action">View All <ArrowRight size={14} /></Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {!data?.recentApplications?.length ? (
            <EmptyState icon={<FileText size={32} />} title="No applications yet" message="Submit your first service application." compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Service Type</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentApplications.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <Link to={`/citizen/applications/${app._id}`} className="ref-link">
                          {app.referenceNumber}
                        </Link>
                      </td>
                      <td>{app.serviceType}</td>
                      <td>{formatDate(app.createdAt)}</td>
                      <td><StatusBadge status={app.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Grievances */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <h3 className="card-title">Recent Grievances</h3>
          <Link to="/citizen/grievances" className="card-action">View All <ArrowRight size={14} /></Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {!data?.recentGrievances?.length ? (
            <EmptyState icon={<AlertCircle size={32} />} title="No grievances filed" message="Report a local problem to get it resolved." compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentGrievances.map((g) => (
                    <tr key={g._id}>
                      <td>
                        <Link to={`/citizen/grievances/${g._id}`} className="ref-link">
                          {g.referenceNumber}
                        </Link>
                      </td>
                      <td>{g.title}</td>
                      <td>{g.category}</td>
                      <td><StatusBadge status={g.priority} type="priority" /></td>
                      <td><StatusBadge status={g.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .citizen-dashboard { padding: 28px; }
        .dashboard-greeting {
          display: flex; align-items: flex-start; justify-content: space-between;
          margin-bottom: 28px; flex-wrap: wrap; gap: 16px;
        }
        .dashboard-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .dashboard-subtitle { color: var(--color-text-light); margin-top: 4px; }
        .dashboard-quick-actions { display: flex; gap: 10px; flex-shrink: 0; }
        .btn-warning {
          background: #e8821e; color: white;
          padding: 9px 16px; border-radius: var(--radius-md);
          text-decoration: none; font-weight: 600; font-size: 0.85rem;
          display: inline-flex; align-items: center; gap: 6px;
          border: none; cursor: pointer; transition: all 0.2s;
        }
        .btn-warning:hover { background: #c96b0d; }
        .stats-grid-4 {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 18px; margin-bottom: 24px;
        }
        .dashboard-mid-grid {
          display: grid; grid-template-columns: 1.4fr 1fr; gap: 20px;
        }
        .quick-actions-card { background: white; border-radius: var(--radius-lg); border: 1px solid var(--color-border); overflow: hidden; }
        .quick-action-list { display: flex; flex-direction: column; }
        .quick-action-item {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 20px; text-decoration: none; color: inherit;
          border-top: 1px solid var(--color-border); transition: background 0.15s;
        }
        .quick-action-item:hover { background: #f9fafb; }
        .quick-action-icon {
          width: 40px; height: 40px; border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .quick-action-text { flex: 1; display: flex; flex-direction: column; }
        .quick-action-label { font-weight: 600; font-size: 0.88rem; color: var(--color-text); }
        .quick-action-sub { font-size: 0.78rem; color: var(--color-text-muted); margin-top: 2px; }
        .ref-link { color: var(--color-primary); font-weight: 600; text-decoration: none; font-size: 0.85rem; }
        .ref-link:hover { text-decoration: underline; }

        @media (max-width: 1024px) {
          .stats-grid-4 { grid-template-columns: repeat(2, 1fr); }
          .dashboard-mid-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .citizen-dashboard { padding: 16px; }
          .stats-grid-4 { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
