import React, { useState, useEffect } from 'react';
import { BrowserRouter, Link, Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, CartesianGrid, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { Droplet, LayoutDashboard, FileText, Home, RefreshCw, Bell, FileBox, BarChart2, Settings, Loader2, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';

// Data will be fetched from API
// interface DashboardData { ... }

// Page Transition Variants
const pageVariants: any = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.2, ease: "easeIn" } }
};

const Sidebar = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path ? "nav-item active" : "nav-item";

  return (
    <div className="sidebar">
      <div className="brand">
        <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.25rem', borderRadius: '0.25rem', display: 'flex' }}>
          <Droplet size={20} fill="white" />
        </div>
        AquaTrack
      </div>
      <div className="nav-menu">
        <Link to="/" className={isActive("/")}>
          <LayoutDashboard size={18} /> Overview
        </Link>
        <Link to="/usage-logs" className={isActive("/usage-logs")}>
          <FileText size={18} /> Usage Logs
        </Link>
        <Link to="/households" className={isActive("/households")}>
          <Home size={18} /> Households
        </Link>
        <Link to="/billing" className={isActive("/billing")}>
          <RefreshCw size={18} /> Billing Cycles
        </Link>
        <Link to="/alerts" className={isActive("/alerts")}>
          <Bell size={18} /> Alert Centre
        </Link>
        <Link to="/invoices" className={isActive("/invoices")}>
          <FileBox size={18} /> Invoices
        </Link>
        <Link to="/reports" className={isActive("/reports")}>
          <BarChart2 size={18} /> Reports
        </Link>
        <Link to="/settings" className={isActive("/settings")} style={{ marginTop: '2rem' }}>
          <Settings size={18} /> Settings
        </Link>
        <Link to="/login" className="nav-item logout" onClick={() => localStorage.removeItem('userEmail')}>
          <LogOut size={18} /> Logout
        </Link>
      </div>
    </div>
  );
};

const Topbar = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path ? "topbar-link active" : "topbar-link";

  // Get user initials from localStorage
  const [initials, setInitials] = useState('TN');
  
  useEffect(() => {
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
      const firstChar = userEmail.charAt(0).toUpperCase();
      setInitials(firstChar);
    }
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-nav">
        <Link to="/" className={isActive("/")}>Dashboard</Link>
        <Link to="/usage-logs" className={isActive("/usage-logs")}>Usage Logs</Link>
        <Link to="/households" className={isActive("/households")}>Households</Link>
        <Link to="/billing" className={isActive("/billing")}>Billing</Link>
        <Link to="/alerts" className={isActive("/alerts")}>Alerts</Link>
        <Link to="/invoices" className={isActive("/invoices")}>Invoices</Link>
        <Link to="/reports" className={isActive("/reports")}>Reports</Link>
      </div>
      <div className="profile-avatar" title="Logged in User">{initials}</div>
    </div>
  );
};

const CustomLabel = (props: any) => {
  const { x, y, width, value, fill } = props;
  return (
    <text x={x + width / 2} y={y - 10} fill={fill} fontSize={12} textAnchor="middle" fontWeight={500}>
      {value} kL
    </text>
  );
};

const Dashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/dashboard')
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch dashboard data", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
      <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
    </div>;
  }

  if (!data) return <div>Failed to load data</div>;

  return (
    <div className="dashboard-scroll">
      <div className="page-header">
        <div className="page-title">
          <h1>Dashboard Overview</h1>
          <p>Water Usage & Conservation Monitoring System</p>
        </div>
        <div className="badge">April 2026</div>
      </div>

      <div className="stats-grid">
        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#eff6ff' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#3b82f6', borderRadius: 2 }}></div>
            </div>
            Total Apartments
          </div>
          <div className="stat-value">{data.totalApartments}</div>
          <div className="stat-desc">6 buildings covered</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#f3e8ff' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#8b5cf6', borderRadius: 2 }}></div>
            </div>
            Households
          </div>
          <div className="stat-value">{data.totalHouseholds}</div>
          <div className="stat-desc">All actively monitored</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#fff7ed' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#f97316', borderRadius: 2 }}></div>
            </div>
            Active Alerts
          </div>
          <div className="stat-value">{data.activeAlerts}</div>
          <div className="stat-desc">3 overuse, 5 billing</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#ecfdf5' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#10b981', borderRadius: 2 }}></div>
            </div>
            Avg Daily Usage
          </div>
          <div className="stat-value">{data.avgDailyUsage} L</div>
          <div className="stat-desc">↓ 8% vs last week</div>
        </div>
      </div>

      <div className="middle-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Monthly Consumption by Household (kL) — Top 6</h2>
              <span className="panel-subtitle">Metered water usage for the current billing cycle</span>
            </div>
          </div>
          <div style={{ height: 250, width: '100%', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topConsumptions} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280' }} dy={10} />
                <Bar dataKey="usage" radius={[4, 4, 0, 0]} barSize={40}>
                  {data.topConsumptions.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList dataKey="usage" content={<CustomLabel />} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Active Alerts</h2>
            <span className="tag orange" style={{ backgroundColor: '#ffedd5' }}>{data.activeAlerts} alerts</span>
          </div>
          <div className="alert-list">
            {data.alerts.map((alert: any, i: number) => (
              <div key={i} className={`alert-item ${alert.type}`}>
                <div className="alert-info">
                  <h4>{alert.title}</h4>
                  <p>{alert.description}</p>
                </div>
                <span className={`tag ${alert.tagColor}`}>
                  {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Recent Usage Logs</h2>
            <span className="panel-subtitle">Latest household meter readings across all apartments</span>
          </div>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Household</th>
                <th>Apartment</th>
                <th>Date</th>
                <th>Reading (L)</th>
                <th>Consumption</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentLogs.map((log: any, i: number) => (
                <tr key={i}>
                  <td className="log-id" style={{color: log.status === 'Normal' ? '#a78bfa' : ''}}>{log.logId}</td>
                  <td>{log.household}</td>
                  <td>{log.apartment}</td>
                  <td>{log.date}</td>
                  <td>{log.reading}</td>
                  <td>{log.consumption} L</td>
                  <td><span className={`tag ${log.tagColor}`}>{log.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const UsageLogsModule = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setReport(null);

    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');

    try {
      const response = await axios.post('/api/usage-logs/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': token ? `Bearer ${token}` : ''
        }
      });
      setReport(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload CSV file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Usage Logs & Bulk Upload</h2>
      </div>

      <div className="card" style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3>Bulk Upload CSV Readings</h3>
        <p style={{ color: 'var(--text-muted)' }}>Upload a CSV file containing Meter ID, Reading Date (YYYY-MM-DD), and Reading Value.</p>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input 
            type="file" 
            accept=".csv" 
            onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
            style={{ padding: '0.5rem', border: '1px solid var(--border)', borderRadius: '0.5rem' }}
          />
          <button className="btn-primary" style={{ width: 'auto' }} onClick={handleUpload} disabled={uploading || !file}>
            {uploading ? 'Uploading...' : 'Upload Meter Readings'}
          </button>
        </div>

        {error && <div style={{ color: 'white', backgroundColor: '#ef4444', padding: '0.5rem', borderRadius: '0.25rem', marginTop: '1rem' }}>{error}</div>}

        {report && (
          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(56, 189, 248, 0.1)', borderRadius: '0.5rem', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
            <h4 style={{ marginBottom: '0.5rem', color: '#1e293b' }}>Upload Report</h4>
            <p><strong>Total Rows Parsed:</strong> {report.totalRows}</p>
            <p style={{ color: '#16a34a' }}><strong>Successful Insertions:</strong> {report.successfulRows}</p>
            <p style={{ color: '#ef4444' }}><strong>Failed Rows:</strong> {report.failedRows}</p>
            
            {report.errors && report.errors.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <h5 style={{ color: '#ef4444' }}>Error Details:</h5>
                <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                  {report.errors.map((err: any, idx: number) => (
                    <li key={idx}>Row {err.row}: {err.reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card" style={{ padding: '0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
            <tr>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Date</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Household</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Meter ID</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: 'var(--text-muted)' }}>Reading (kL)</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '1rem' }}>Oct {10 - i}, 2026</td>
                <td style={{ padding: '1rem', fontWeight: 500 }}>H-20{i} (Block A)</td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>MTR-883{i}2</td>
                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>{20 + i * 2} kL</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

const HouseholdsModule = () => {
  const [households, setHouseholds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('/api/households', {
      headers: { Authorization: token ? `Bearer ${token}` : '' }
    })
      .then(res => {
        setHouseholds(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch households", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '2rem' }}>Loading households...</div>;

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Households Management</h2>
        <button className="btn-primary" style={{ width: 'auto' }}>+ Add Household</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {households.length === 0 ? (
          <p>No households found.</p>
        ) : (
          households.map((h: any, i: number) => (
            <div key={h.id || i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{h.houseNumber}</h3>
                <span style={{ padding: '0.25rem 0.75rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                  Apt ID: {h.apartmentId}
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Status: Monitored</p>
              <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span>Meter: Active</span>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>View Details</span>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

const BillingModule = () => (
  <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
    <h2>Billing Engine</h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Manage active billing cycles and tariff configurations.</p>
    
    <div className="dashboard-grid">
      <div className="card">
        <h3>Current Cycle</h3>
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Status</span>
            <span style={{ fontWeight: 600, color: '#f59e0b' }}>In Progress</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Period</span>
            <span style={{ fontWeight: 500 }}>Oct 1 - Oct 31, 2026</span>
          </div>
          <button className="btn-primary" style={{ marginTop: '1rem' }}>Finalize Billing Cycle</button>
        </div>
      </div>
      
      <div className="card">
        <h3>Tariff Tiers (per kL)</h3>
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-surface)', borderRadius: '0.5rem' }}>
            <span>0 - 15 kL (Base)</span>
            <span style={{ fontWeight: 600 }}>$1.50</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-surface)', borderRadius: '0.5rem' }}>
            <span>15 - 30 kL (Standard)</span>
            <span style={{ fontWeight: 600 }}>$2.50</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-surface)', borderRadius: '0.5rem' }}>
            <span>30+ kL (Premium)</span>
            <span style={{ fontWeight: 600 }}>$4.00</span>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const AlertsModule = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get('/api/alerts', {
      headers: { Authorization: token ? `Bearer ${token}` : '' }
    })
      .then(res => {
        setAlerts(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch alerts", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '2rem' }}>Loading alerts...</div>;

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <h2>Alert Centre</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>System anomalies and household usage alerts.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {alerts.length === 0 ? (
          <p>No active alerts.</p>
        ) : (
          alerts.map((alert: any) => (
            <div key={alert.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: `4px solid ${alert.alertType === 'OVERUSE' || alert.alertType === 'LEAK' ? 'var(--color-red)' : '#f59e0b'}` }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Bell size={16} color={alert.alertType === 'OVERUSE' || alert.alertType === 'LEAK' ? 'var(--color-red)' : '#f59e0b'} />
                  <span style={{ fontWeight: 600 }}>{alert.alertType} Alert</span>
                  {alert.resolved && <span style={{ marginLeft: '1rem', fontSize: '0.75rem', color: '#10b981' }}>Resolved</span>}
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{alert.message}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.5rem' }}>
                  {new Date(alert.createdAt).toLocaleString()}
                </p>
              </div>
              {!alert.resolved && <button style={{ padding: '0.5rem 1rem', border: '1px solid var(--border)', borderRadius: '0.5rem', background: 'transparent', cursor: 'pointer' }}>Resolve</button>}
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

const InvoicesModule = () => (
  <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
      <h2>Invoices Directory</h2>
      <button className="btn-primary" style={{ width: 'auto' }}>Generate Bulk PDFs</button>
    </div>
    <div className="card" style={{ padding: '0' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
          <tr>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Invoice ID</th>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Household</th>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Amount</th>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>Status</th>
            <th style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: 'var(--text-muted)' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map((i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '1rem', fontWeight: 500 }}>INV-2026-{1000 + i}</td>
              <td style={{ padding: '1rem' }}>H-10{i} (Block A)</td>
              <td style={{ padding: '1rem', fontWeight: 600 }}>${45.50 + i * 12}</td>
              <td style={{ padding: '1rem' }}>
                <span style={{ padding: '0.25rem 0.75rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>Paid</span>
              </td>
              <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--primary)', cursor: 'pointer', fontWeight: 500 }}>Download PDF</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </motion.div>
);

const ReportsModule = () => (
  <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
    <h2>Analytics & Reports</h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Overall apartment water consumption trends.</p>
    <div className="card" style={{ height: '400px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={[
          { name: 'May', usage: 4000 },
          { name: 'Jun', usage: 3000 },
          { name: 'Jul', usage: 4500 },
          { name: 'Aug', usage: 5000 },
          { name: 'Sep', usage: 3800 },
          { name: 'Oct', usage: 4200 },
        ]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
          <Bar dataKey="usage" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </motion.div>
);

const SettingsModule = () => (
  <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
    <h2>Platform Settings</h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Configure application preferences.</p>
    <div className="card" style={{ maxWidth: '600px' }}>
      <form>
        <div className="form-group">
          <label>Apartment Name</label>
          <input type="text" className="form-input" defaultValue="AquaTrack Demo Block" />
        </div>
        <div className="form-group">
          <label>Admin Email</label>
          <input type="email" className="form-input" defaultValue="admin@aquatrack.com" />
        </div>
        <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
          <input type="checkbox" id="emailAlerts" defaultChecked style={{ width: '1.25rem', height: '1.25rem' }} />
          <label htmlFor="emailAlerts" style={{ margin: 0 }}>Enable Email Notifications for Alerts</label>
        </div>
        <button type="button" className="btn-primary" style={{ marginTop: '2rem', width: 'auto' }}>Save Settings</button>
      </form>
    </div>
  </motion.div>
);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      // Save email to localStorage for profile display, and token for auth
      localStorage.setItem('userEmail', email);
      localStorage.setItem('token', response.data.token);
      
      // Redirect to dashboard
      window.location.href = '/';
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade-in-up">
        <div className="brand">
          <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.25rem', borderRadius: '0.25rem', display: 'flex', marginRight: '0.5rem' }}>
            <Droplet size={28} fill="white" />
          </div>
          AquaTrack
        </div>
        <h2 className="delay-100 animate-fade-in-up">Welcome back</h2>
        <p className="delay-100 animate-fade-in-up">Sign in to your dashboard</p>
        
        {error && <div style={{ color: 'white', backgroundColor: '#ef4444', padding: '0.5rem', borderRadius: '0.25rem', marginTop: '1rem', textAlign: 'center' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} className="delay-200 animate-fade-in-up">
          <div className="form-group">
            <label>Email address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="admin@aquatrack.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> : 'Sign in'}
          </button>
          
          <p className="auth-link" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Register here</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [block, setBlock] = useState(''); // Note: Block might not be supported by backend yet, sending fullName, email, password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await axios.post('/api/auth/register', { 
        fullName: name,
        email: email,
        password: password
      });
      // Redirect to login after successful registration
      window.location.href = '/login';
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Try a different email.');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade-in-up" style={{ maxWidth: '500px', padding: '2.5rem' }}>
        <div className="brand">
          <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.25rem', borderRadius: '0.25rem', display: 'flex', marginRight: '0.5rem' }}>
            <Droplet size={28} fill="white" />
          </div>
          AquaTrack
        </div>
        <h2 className="delay-100 animate-fade-in-up">Create an Account</h2>
        <p className="delay-100 animate-fade-in-up" style={{ marginBottom: '1.5rem' }}>Join your apartment's smart water network</p>
        
        {error && <div style={{ color: 'white', backgroundColor: '#ef4444', padding: '0.5rem', borderRadius: '0.25rem', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleSubmit} className="delay-200 animate-fade-in-up">
          <div className="form-row" style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="John Doe" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Block / Apt #</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Block A, 101" 
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Email address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="john@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> : 'Register'}
          </button>
          
          <p className="auth-link" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign in here</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

const AppLayout = () => {
  const location = useLocation();
  
  if (location.pathname === '/login') {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
  }

  if (location.pathname === '/register') {
    return (
      <Routes>
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content" style={{ display: 'flex', flexDirection: 'column' }}>
        <Topbar />
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={
              <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
                <Dashboard />
              </motion.div>
            } />
            <Route path="/usage-logs" element={<UsageLogsModule />} />
            <Route path="/households" element={<HouseholdsModule />} />
            <Route path="/billing" element={<BillingModule />} />
            <Route path="/alerts" element={<AlertsModule />} />
            <Route path="/invoices" element={<InvoicesModule />} />
            <Route path="/reports" element={<ReportsModule />} />
            <Route path="/settings" element={<SettingsModule />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
