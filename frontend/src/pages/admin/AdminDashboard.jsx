import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, AlertCircle, CheckCircle, Clock, XCircle, TrendingUp, ArrowRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../../services/api';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/formatDate';

const PIE_COLORS = ['#1a5c38', '#e8821e', '#2563eb', '#7c3aed', '#dc2626', '#15803d'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        setData(res.data.data);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = [
    { title: 'Total Citizens', value: data?.totalCitizens ?? 0, icon: <Users size={22} />, color: '#2563eb', link: '/admin/citizens' },
    { title: 'Total Applications', value: data?.totalApplications ?? 0, icon: <FileText size={22} />, color: '#1a5c38', link: '/admin/applications' },
    { title: 'Pending Applications', value: data?.pendingApplications ?? 0, icon: <Clock size={22} />, color: '#e8821e', link: '/admin/applications' },
    { title: 'Approved Applications', value: data?.approvedApplications ?? 0, icon: <CheckCircle size={22} />, color: '#15803d', link: '/admin/applications' },
    { title: 'Rejected Applications', value: data?.rejectedApplications ?? 0, icon: <XCircle size={22} />, color: '#dc2626', link: '/admin/applications' },
    { title: 'Total Grievances', value: data?.totalGrievances ?? 0, icon: <AlertCircle size={22} />, color: '#7c3aed', link: '/admin/grievances' },
    { title: 'Pending Grievances', value: data?.pendingGrievances ?? 0, icon: <Clock size={22} />, color: '#ea580c', link: '/admin/grievances' },
    { title: 'Resolved Grievances', value: data?.resolvedGrievances ?? 0, icon: <CheckCircle size={22} />, color: '#0891b2', link: '/admin/grievances' },
  ];

  const appChartData = data?.appStatusDistribution
    ? Object.entries(data.appStatusDistribution).map(([name, value]) => ({
        name: name.replace(/_/g, ' '),
        value,
      }))
    : [];

  const grievanceChartData = data?.grievanceCategoryDistribution
    ? Object.entries(data.grievanceCategoryDistribution).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Admin Dashboard</h1>
          <p className="dashboard-subtitle">Overview of all GramSetu platform activity</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/applications" className="btn btn-primary btn-sm">
            <FileText size={15} /> Manage Applications
          </Link>
          <Link to="/admin/grievances" className="btn btn-outline btn-sm">
            <AlertCircle size={15} /> Manage Grievances
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid-4" style={{ marginBottom: 24 }}>
        {stats.slice(0, 4).map((s) => <DashboardCard key={s.title} {...s} />)}
      </div>
      <div className="stats-grid-4" style={{ marginBottom: 28 }}>
        {stats.slice(4).map((s) => <DashboardCard key={s.title} {...s} />)}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title"><TrendingUp size={16} /> Application Status Distribution</h3>
          </div>
          <div className="card-body">
            {appChartData.length === 0 ? (
              <EmptyState icon={<FileText size={32} />} title="No data yet" compact />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={appChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                    {appChartData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title"><AlertCircle size={16} /> Grievances by Category</h3>
          </div>
          <div className="card-body">
            {grievanceChartData.length === 0 ? (
              <EmptyState icon={<AlertCircle size={32} />} title="No data yet" compact />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={grievanceChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#e8821e" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3 className="card-title">Recent Applications</h3>
          <Link to="/admin/applications" className="card-action">View All <ArrowRight size={14} /></Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {!data?.recentApplications?.length ? (
            <EmptyState icon={<FileText size={32} />} title="No applications yet" compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Citizen</th>
                    <th>Service Type</th>
                    <th>Village</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentApplications.map((app) => (
                    <tr key={app._id}>
                      <td className="ref-cell">{app.referenceNumber}</td>
                      <td>{app.citizen?.name || app.applicantName}</td>
                      <td>{app.serviceType}</td>
                      <td>{app.village || '—'}</td>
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
          <Link to="/admin/grievances" className="card-action">View All <ArrowRight size={14} /></Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {!data?.recentGrievances?.length ? (
            <EmptyState icon={<AlertCircle size={32} />} title="No grievances yet" compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Citizen</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentGrievances.map((g) => (
                    <tr key={g._id} className={g.priority === 'urgent' ? 'row-urgent' : ''}>
                      <td className="ref-cell">{g.referenceNumber}</td>
                      <td>{g.citizen?.name || '—'}</td>
                      <td className="truncate-cell">{g.title}</td>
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
        .admin-dashboard { padding: 28px; }
        .dashboard-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 12px; }
        .dashboard-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .dashboard-subtitle { color: var(--color-text-light); margin-top: 4px; }
        .stats-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .ref-cell { font-family: monospace; font-size: 0.82rem; font-weight: 600; color: var(--color-primary); }
        .truncate-cell { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .row-urgent td { background: #fff8f5 !important; }
        @media (max-width: 1100px) { .stats-grid-4 { grid-template-columns: repeat(2, 1fr); } .charts-grid { grid-template-columns: 1fr; } }
        @media (max-width: 600px) { .admin-dashboard { padding: 16px; } }
      `}</style>
    </div>
  );
}

