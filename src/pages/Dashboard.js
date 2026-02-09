import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { dashboardAPI, assetsAPI } from '../api';
import './Dashboard.css';

const COLORS = ['#667eea', '#764ba2', '#48bb78', '#f6ad55', '#fc8181'];

function Dashboard() {
  const [stats, setStats] = useState({
    total_assets: 0,
    assigned_assets: 0,
    available_assets: 0,
    maintenance_assets: 0,
    open_tickets: 0,
    in_progress_tickets: 0,
    resolved_tickets: 0,
    low_stock_items: 0,
  });
  const [assetsByType, setAssetsByType] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch dashboard stats
      const statsRes = await dashboardAPI.getStats();
      setStats(statsRes.data);

      // Fetch asset type breakdown
      const assetStatsRes = await assetsAPI.getStatistics();
      const typeData = assetStatsRes.data.by_type.map((item) => ({
        name: item.asset_type,
        value: item.count,
      }));
      setAssetsByType(typeData);
    } catch (err) {
      setError('Failed to load dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Monthly bar chart mock (can be replaced with real data later)
  const monthlyData = [
    { month: 'Oct', assets: 30 },
    { month: 'Nov', assets: 38 },
    { month: 'Dec', assets: 42 },
    { month: 'Jan', assets: stats.total_assets },
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">📊 Dashboard</h1>

      {error && <div className="dashboard-error">{error}</div>}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>{stats.total_assets}</h3>
            <p>Total Assets</p>
          </div>
        </div>
        <div className="stat-card stat-assigned">
          <div className="stat-icon">👤</div>
          <div className="stat-info">
            <h3>{stats.assigned_assets}</h3>
            <p>Assigned</p>
          </div>
        </div>
        <div className="stat-card stat-available">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.available_assets}</h3>
            <p>Available</p>
          </div>
        </div>
        <div className="stat-card stat-maintenance">
          <div className="stat-icon">🔧</div>
          <div className="stat-info">
            <h3>{stats.maintenance_assets}</h3>
            <p>Under Repair</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Bar Chart */}
        <div className="chart-card">
          <h2>📈 Monthly Asset Trends</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="assets" fill="#667eea" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="chart-card">
          <h2>🥧 Assets by Type</h2>
          {assetsByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={assetsByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {assetsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data-msg">No asset type data available.</p>
          )}
        </div>
      </div>

      {/* Ticket + Inventory Summary Row */}
      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon">🎫</div>
          <div className="stat-info">
            <h3>{stats.open_tickets}</h3>
            <p>Open Tickets</p>
          </div>
        </div>
        <div className="stat-card stat-assigned">
          <div className="stat-icon">🔄</div>
          <div className="stat-info">
            <h3>{stats.in_progress_tickets}</h3>
            <p>In Progress</p>
          </div>
        </div>
        <div className="stat-card stat-available">
          <div className="stat-icon">✔️</div>
          <div className="stat-info">
            <h3>{stats.resolved_tickets}</h3>
            <p>Resolved</p>
          </div>
        </div>
        <div className="stat-card stat-maintenance">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <h3>{stats.low_stock_items}</h3>
            <p>Low Stock Items</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;