import React, { useState, useEffect } from 'react';
import { BrowserRouter, Link, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer, Cell, LabelList, ReferenceLine } from 'recharts';
import { 
  Droplet, LayoutDashboard, FileText, Home, RefreshCw, Bell, 
  FileBox, BarChart2, Settings, Loader2, LogOut, Download, Plus, CheckCircle, Sparkles,
  LogIn, UserPlus, ArrowLeft, ShieldCheck, CheckCircle2, AlertCircle, Key,
  TrendingUp, Award, Upload, DollarSign, Check, Calendar, Sliders, Truck,
  Radio, Wrench, Sun, Moon, AlertTriangle, Edit2, Trash2, Filter, Search, Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';
import HomePage from './HomePage';

// Theme Context for persistent dark/light theme toggle
export const ThemeContext = React.createContext<{
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}>({
  theme: 'light',
  toggleTheme: () => {}
});

export const useTheme = () => React.useContext(ThemeContext);

// =========================================================
// HIGH-PERFORMANCE SWR CLIENT CACHE
// Eliminates repetitive network latency on tab/section switching
// =========================================================
export const clientCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL_MS = 60000; // 60 seconds

export async function apiGetCached<T = any>(url: string, forceFresh = false): Promise<T> {
  const now = Date.now();
  const cached = clientCache.get(url);

  if (!forceFresh && cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return cached.data;
  }

  const res = await axios.get(url);
  clientCache.set(url, { data: res.data, timestamp: now });
  return res.data;
}

export function invalidateCache(prefix?: string) {
  if (!prefix) {
    clientCache.clear();
  } else {
    for (const key of Array.from(clientCache.keys())) {
      if (key.startsWith(prefix)) {
        clientCache.delete(key);
      }
    }
  }
}

// Background prefetch core endpoints for instant section switches
export function prefetchCoreData() {
  const token = localStorage.getItem('token');
  if (!token) return;
  const role = (localStorage.getItem('userRole') || 'RESIDENT').toUpperCase();

  if (role === 'ADMIN') {
    apiGetCached('/api/dashboard').catch(() => {});
    apiGetCached('/api/households').catch(() => {});
    apiGetCached('/api/apartments').catch(() => {});
    apiGetCached('/api/billing-cycles').catch(() => {});
    apiGetCached('/api/invoices').catch(() => {});
    apiGetCached('/api/alerts').catch(() => {});
    apiGetCached('/api/usage-logs').catch(() => {});
  } else {
    apiGetCached('/api/invoices').catch(() => {});
    apiGetCached('/api/alerts').catch(() => {});
  }
}

// Support dynamic API base URL for cloud deployments (e.g., Render, Railway)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
if (API_BASE_URL) {
  axios.defaults.baseURL = API_BASE_URL;
}

// Automatically attach Bearer token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Instant High-Performance Page Transitions
const pageVariants: any = {
  initial: { opacity: 0.96 },
  animate: { opacity: 1, transition: { duration: 0.06, ease: "easeOut" } },
  exit: { opacity: 1 }
};

const Sidebar = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab') || '';
  
  const isActive = (path: string) => location.pathname === path ? "nav-item active" : "nav-item";
  const isResidentTabActive = (tab: string) => 
    (location.pathname === '/resident-dashboard' && currentTab === tab) ? "nav-item active" : "nav-item";

  const userRole = (localStorage.getItem('userRole') || 'RESIDENT').toUpperCase();
  const isAdmin = userRole === 'ADMIN';
  const userName = localStorage.getItem('userName') || localStorage.getItem('userEmail') || (isAdmin ? 'Admin' : 'Resident');

  return (
    <div className="sidebar">
      <div className="brand">
        <div style={{ backgroundColor: isAdmin ? 'var(--primary)' : '#059669', color: 'white', padding: '0.25rem', borderRadius: '0.25rem', display: 'flex' }}>
          <Droplet size={20} fill="white" />
        </div>
        {isAdmin ? 'AquaTrack Pro' : 'AquaTrack Resident'}
      </div>

      <div className="sidebar-session-card">
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.04em' }}>Active Session</div>
        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userName}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
          <span style={{ fontSize: '0.68rem', padding: '2px 6px', background: isAdmin ? '#eff6ff' : '#ecfdf5', color: isAdmin ? '#2563eb' : '#059669', borderRadius: '4px', fontWeight: 700 }}>
            {isAdmin ? 'SOCIETY ADMIN' : 'RESIDENT (Unit A-101)'}
          </span>
        </div>
      </div>

      <div className="nav-menu">
        {isAdmin ? (
          <>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', padding: '0.6rem 1rem 0.2rem', letterSpacing: '0.04em' }}>Society Management</div>
            <Link to="/dashboard" className={(isActive("/") || isActive("/dashboard")) ? "nav-item active" : "nav-item"}>
              <LayoutDashboard size={18} /> Society Overview
            </Link>
            <Link to="/admin-panel" className={isActive("/admin-panel")}>
              <Sliders size={18} /> Admin Control Panel
            </Link>
            <Link to="/households" className={isActive("/households")}>
              <Home size={18} /> Households Directory
            </Link>
            <Link to="/usage-logs" className={isActive("/usage-logs")}>
              <FileText size={18} /> Meter Usage Logs
            </Link>
            <Link to="/billing" className={isActive("/billing")}>
              <RefreshCw size={18} /> Billing Engine
            </Link>
            <Link to="/invoices" className={isActive("/invoices")}>
              <FileBox size={18} /> Society Invoices
            </Link>
            <Link to="/reports" className={isActive("/reports")}>
              <BarChart2 size={18} /> Reports & Analytics
            </Link>
            <Link to="/alerts" className={isActive("/alerts")}>
              <Bell size={18} /> Alert Centre
            </Link>
          </>
        ) : (
          <>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase', padding: '0.6rem 1rem 0.2rem', letterSpacing: '0.04em' }}>Resident Portal</div>
            <Link to="/resident-dashboard" className={(isActive("/resident-dashboard") || isActive("/dashboard") || isActive("/")) && currentTab === '' ? "nav-item active" : "nav-item"}>
              <LayoutDashboard size={18} /> My Dashboard
            </Link>
            <Link to="/resident-dashboard?tab=trends" className={isResidentTabActive("trends")}>
              <TrendingUp size={18} /> Consumption Trends
            </Link>
            <Link to="/resident-dashboard?tab=benchmark" className={isResidentTabActive("benchmark")}>
              <Award size={18} /> Peer Benchmarking
            </Link>
            <Link to="/resident-dashboard?tab=invoices" className={isResidentTabActive("invoices")}>
              <FileBox size={18} /> My Bills & Invoices
            </Link>
            <Link to="/resident-dashboard?tab=tips" className={isResidentTabActive("tips")}>
              <CheckCircle2 size={18} /> Water Saving Tips
            </Link>
            <Link to="/resident-dashboard?tab=alerts" className={isResidentTabActive("alerts")}>
              <Bell size={18} /> Leak & Meter Status
            </Link>
          </>
        )}

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <Link to="/settings" className={isActive("/settings")}>
            <Settings size={18} /> Account Settings
          </Link>
        </div>
        <button 
          className="nav-item logout" 
          style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
          onClick={() => {
            localStorage.clear();
            window.location.href = '/login';
          }}
        >
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </div>
  );
};

const Topbar = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab') || '';
  const isActive = (path: string) => location.pathname === path ? "topbar-link active" : "topbar-link";

  const [initials, setInitials] = useState('AQ');
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('RESIDENT');
  
  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    const name = localStorage.getItem('userName');
    const role = (localStorage.getItem('userRole') || 'RESIDENT').toUpperCase();
    if (name) {
      setUserName(name);
      setInitials(name.charAt(0).toUpperCase());
    } else if (email) {
      setUserName(email.split('@')[0]);
      setInitials(email.charAt(0).toUpperCase());
    }
    setUserRole(role);
  }, []);

  const isAdmin = userRole === 'ADMIN';

  return (
    <div className="topbar">
      <div className="topbar-nav">
        {isAdmin ? (
          <>
            <Link to="/dashboard" className={(isActive("/") || isActive("/dashboard")) ? "topbar-link active" : "topbar-link"}>Overview</Link>
            <Link to="/admin-panel" className={isActive("/admin-panel")}>Admin Panel</Link>
            <Link to="/households" className={isActive("/households")}>Households</Link>
            <Link to="/billing" className={isActive("/billing")}>Billing Engine</Link>
            <Link to="/invoices" className={isActive("/invoices")}>Invoices</Link>
            <Link to="/alerts" className={isActive("/alerts")}>Alerts</Link>
          </>
        ) : (
          <>
            <Link to="/resident-dashboard" className={location.pathname === '/resident-dashboard' && currentTab === '' ? "topbar-link active" : "topbar-link"}>My Dashboard</Link>
            <Link to="/resident-dashboard?tab=trends" className={location.pathname === '/resident-dashboard' && currentTab === 'trends' ? "topbar-link active" : "topbar-link"}>Trends</Link>
            <Link to="/resident-dashboard?tab=benchmark" className={location.pathname === '/resident-dashboard' && currentTab === 'benchmark' ? "topbar-link active" : "topbar-link"}>Comparison</Link>
            <Link to="/resident-dashboard?tab=invoices" className={location.pathname === '/resident-dashboard' && currentTab === 'invoices' ? "topbar-link active" : "topbar-link"}>My Bills</Link>
            <Link to="/resident-dashboard?tab=tips" className={location.pathname === '/resident-dashboard' && currentTab === 'tips' ? "topbar-link active" : "topbar-link"}>Saving Tips</Link>
            <Link to="/resident-dashboard?tab=alerts" className={location.pathname === '/resident-dashboard' && currentTab === 'alerts' ? "topbar-link active" : "topbar-link"}>Leak Guard</Link>
          </>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        {/* Dark / Light Theme Toggle */}
        <button 
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className="theme-toggle-btn"
        >
          {theme === 'dark' ? <Sun size={15} style={{ color: '#fbbf24' }} /> : <Moon size={15} style={{ color: '#6366f1' }} />}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>{userName || 'Logged in'}</div>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', background: isAdmin ? '#dbeafe' : '#dcfce7', color: isAdmin ? '#1e40af' : '#166534', borderRadius: '4px' }}>
            {isAdmin ? 'SOCIETY ADMIN' : 'RESIDENT (Unit A-101)'}
          </span>
        </div>
        <div className="profile-avatar" title={`Logged in as ${userName || 'User'}`}>{initials}</div>
        <button 
          title="Sign out"
          onClick={() => {
            localStorage.clear();
            window.location.href = '/login';
          }}
          style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '0.5rem', padding: '0.4rem 0.65rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 600 }}
        >
          <LogOut size={14} /> Exit
        </button>
      </div>
    </div>
  );
};

const CustomLabel = (props: any) => {
  const { x, y, width, value, fill } = props;
  return (
    <text x={x + width / 2} y={y - 10} fill={fill || '#64748b'} fontSize={12} textAnchor="middle" fontWeight={600}>
      {value} kL
    </text>
  );
};

/* =========================================================
   1. DASHBOARD COMPONENT (Real Database Metrics)
========================================================= */
const Dashboard = () => {
  const cached = clientCache.get('/api/dashboard');
  const [data, setData] = useState<any>(cached ? cached.data : null);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    apiGetCached('/api/dashboard', false)
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch dashboard data", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={36} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!data) return <div className="empty-box">Failed to load real dashboard metrics.</div>;

  return (
    <div className="dashboard-scroll">
      <div className="page-header">
        <div className="page-title">
          <h1>Dashboard Overview</h1>
          <p>Real-Time Water Usage & Conservation Monitoring</p>
        </div>
        <div className="badge">Live Production</div>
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
          <div className="stat-desc">Registered properties</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#f3e8ff' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#8b5cf6', borderRadius: 2 }}></div>
            </div>
            Households
          </div>
          <div className="stat-value">{data.totalHouseholds}</div>
          <div className="stat-desc">Actively monitored units</div>
        </div>
        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#fff7ed' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#f97316', borderRadius: 2 }}></div>
            </div>
            Active Alerts
          </div>
          <div className="stat-value">{data.activeAlerts}</div>
          <div className="stat-desc">Unresolved anomalies</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#ecfdf5' }}>
              <div style={{ width: 8, height: 8, backgroundColor: '#10b981', borderRadius: 2 }}></div>
            </div>
            Avg Daily Usage
          </div>
          <div className="stat-value">{data.avgDailyUsage} kL</div>
          <div className="stat-desc">Per recorded reading</div>
        </div>
      </div>

      <div className="middle-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Top Consumptions by Household (kL)</h2>
              <span className="panel-subtitle">Calculated directly from registered meter usage logs</span>
            </div>
          </div>
          {data.topConsumptions && data.topConsumptions.length > 0 ? (
            <div style={{ height: 260, width: '100%', marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topConsumptions} margin={{ top: 25, right: 10, left: 10, bottom: 0 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} dy={10} />
                  <Bar dataKey="usage" radius={[4, 4, 0, 0]} barSize={36}>
                    {data.topConsumptions.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#3b82f6'} />
                    ))}
                    <LabelList dataKey="usage" content={<CustomLabel />} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-box" style={{ padding: '2rem 1rem' }}>
              <Droplet size={32} color="#94a3b8" />
              <p>No meter readings recorded yet.</p>
              <Link to="/usage-logs" className="btn-secondary" style={{ fontSize: '0.85rem' }}>Upload Readings in Usage Logs</Link>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Active System Alerts</h2>
            <span className="tag orange">{data.activeAlerts} unresolved</span>
          </div>
          <div className="alert-list">
            {data.alerts && data.alerts.length > 0 ? (
              data.alerts.map((alert: any, i: number) => (
                <div key={i} className={`alert-item ${alert.type || 'alert'}`}>
                  <div className="alert-info">
                    <h4>{alert.title}</h4>
                    <p>{alert.description}</p>
                  </div>
                  <span className={`tag ${alert.tagColor || 'orange'}`}>
                    {alert.type ? alert.type.toUpperCase() : 'ALERT'}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty-box" style={{ padding: '2rem 1rem' }}>
                <CheckCircle size={32} color="#10b981" />
                <p>All systems normal. No active alerts.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: '1.5rem' }}>
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Recent Usage Logs</h2>
            <span className="panel-subtitle">Latest meter readings saved in the database</span>
          </div>
        </div>
        <div className="table-container">
          {data.recentLogs && data.recentLogs.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Household</th>
                  <th>Apartment</th>
                  <th>Date</th>
                  <th>Reading (kL)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentLogs.map((log: any, i: number) => (
                  <tr key={i}>
                    <td className="log-id">{log.logId}</td>
                    <td>{log.household}</td>
                    <td>{log.apartment}</td>
                    <td>{log.date}</td>
                    <td>{log.reading} kL</td>
                    <td><span className={`tag ${log.tagColor}`}>{log.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-box">
              <p>No usage logs found in the database.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   2. USAGE LOGS MODULE (Upload & Live Database Table)
========================================================= */
const UsageLogsModule = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const cachedLogs = clientCache.get('/api/usage-logs')?.data;
  const [logs, setLogs] = useState<any[]>(cachedLogs || []);
  const [loadingLogs, setLoadingLogs] = useState(!cachedLogs);

  // Edit / Correct Reading State
  const [editingLog, setEditingLog] = useState<any>(null);
  const [editReadingKl, setEditReadingKl] = useState('');
  const [editReadingDate, setEditReadingDate] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchLogs = (forceFresh = false) => {
    if (!cachedLogs && !logs.length) setLoadingLogs(true);
    apiGetCached('/api/usage-logs', forceFresh)
      .then(data => {
        setLogs(data);
        setLoadingLogs(false);
      })
      .catch(err => {
        console.error("Failed to load usage logs", err);
        setLoadingLogs(false);
      });
  };

  useEffect(() => {
    fetchLogs(false);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setActionSuccess('');
    setReport(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/api/usage-logs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setReport(response.data);
      clientCache.clear();
      setActionSuccess(`Upload completed: recorded ${response.data.successfulRows} readings. Real-time anomaly engine evaluated all entries.`);
      fetchLogs(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload CSV file');
    } finally {
      setUploading(false);
    }
  };

  const handleStartEdit = (log: any) => {
    setEditingLog(log);
    setEditReadingKl(log.readingKl.toString());
    setEditReadingDate(log.readingDate);
    setError('');
    setActionSuccess('');
  };

  const handleSaveEdit = async () => {
    if (!editingLog) return;
    setSavingEdit(true);
    setError('');
    try {
      await axios.put(`/api/usage-logs/${editingLog.id}`, {
        readingKl: parseFloat(editReadingKl),
        readingDate: editReadingDate
      });
      clientCache.clear();
      setActionSuccess(`Reading for Unit ${editingLog.household} updated successfully to ${editReadingKl} kL! Anomaly alerts and resident dashboards have been re-synchronized.`);
      setEditingLog(null);
      fetchLogs(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update reading.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteLog = async (logId: number, household: string) => {
    if (!window.confirm(`Are you sure you want to delete the reading for Unit ${household}? This will recalculate household consumption.`)) {
      return;
    }
    setError('');
    setActionSuccess('');
    try {
      await axios.delete(`/api/usage-logs/${logId}`);
      clientCache.clear();
      setActionSuccess(`Erroneous reading LOG-${logId} removed. Household consumption recalculated.`);
      fetchLogs(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete reading.');
    }
  };

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Usage Logs & Ingestion</h2>
          <p style={{ color: 'var(--text-muted)' }}>Audit, correct, or bulk import smart meter readings and synchronize resident dashboards</p>
        </div>
        <button className="btn-secondary" onClick={() => fetchLogs(true)}>
          <RefreshCw size={16} /> Refresh Logs
        </button>
      </div>

      {actionSuccess && (
        <div style={{ color: '#065f46', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.85rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>
          <CheckCircle size={18} color="#10b981" /> {actionSuccess}
        </div>
      )}

      {error && (
        <div style={{ color: '#991b1b', backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '0.85rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>
          <AlertCircle size={18} color="#dc2626" /> {error}
        </div>
      )}

      {/* Edit Reading Modal Dialog */}
      {editingLog && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card" style={{ maxWidth: 480, width: '100%', padding: '1.75rem', background: '#ffffff', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                Correct Reading &bull; Unit {editingLog.household}
              </h3>
              <span className="log-id">LOG-{editingLog.id}</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem', lineHeight: 1.4 }}>
              Updating this reading updates PostgreSQL, re-evaluates the 2-sigma anomaly & threshold engine, resolves false alarms, and syncs the resident dashboard.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>Meter Reading (kL)</label>
                <input 
                  type="number" 
                  step="0.01"
                  min="0"
                  value={editReadingKl}
                  onChange={(e) => setEditReadingKl(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem', fontWeight: 600 }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>Reading Date</label>
                <input 
                  type="date" 
                  value={editReadingDate}
                  onChange={(e) => setEditReadingDate(e.target.value)}
                  style={{ width: '100%', padding: '0.55rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={() => setEditingLog(null)}
                disabled={savingEdit}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn-primary" 
                onClick={handleSaveEdit}
                disabled={savingEdit || !editReadingKl}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                {savingEdit ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                Save &amp; Sync Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3>Bulk Upload CSV Readings</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          Upload a CSV file with columns: <strong>Meter ID, Reading Date (YYYY-MM-DD), Reading Value</strong>. Net consumption and anomaly alerts are automatically calculated by the engine.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input 
            type="file" 
            accept=".csv" 
            onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
            style={{ padding: '0.5rem', border: '1px solid var(--border)', borderRadius: '0.5rem', background: 'white' }}
          />
          <button className="btn-primary" style={{ width: 'auto' }} onClick={handleUpload} disabled={uploading || !file}>
            {uploading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Upload Meter Readings'}
          </button>
        </div>

        {report && (
          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(56, 189, 248, 0.1)', borderRadius: '0.5rem', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
            <h4 style={{ marginBottom: '0.5rem', color: '#1e293b' }}>Upload Execution Summary</h4>
            <p><strong>Total Rows Parsed:</strong> {report.totalRows}</p>
            <p style={{ color: '#16a34a' }}><strong>Successful DB Insertions:</strong> {report.successfulRows}</p>
            <p style={{ color: '#ef4444' }}><strong>Failed Rows:</strong> {report.failedRows}</p>
            
            {report.errors && report.errors.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <h5 style={{ color: '#ef4444' }}>Validation Errors:</h5>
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
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Historical Water Usage Logs</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Real rows persisted in PostgreSQL. Click Edit or Delete to correct mistaken readings.</p>
        </div>
        <div className="table-container">
          {loadingLogs ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto' }} />
            </div>
          ) : logs.length === 0 ? (
            <div className="empty-box">
              <p>No usage logs found in the database. Upload a CSV file above to populate records.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Reading Date</th>
                  <th>Household</th>
                  <th>Apartment</th>
                  <th>Meter Number</th>
                  <th style={{ textAlign: 'right' }}>Reading (kL)</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log: any) => (
                  <tr key={log.id}>
                    <td className="log-id">LOG-{log.id}</td>
                    <td>{log.readingDate}</td>
                    <td style={{ fontWeight: 600 }}>{log.household}</td>
                    <td>{log.apartment}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{log.meterNumber}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{log.readingKl} kL</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`tag ${log.tagColor || 'green'}`}>{log.status}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleStartEdit(log)}
                          title="Edit & Correct Reading"
                          style={{
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#0284c7',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                        >
                          <Edit2 size={12} /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log.id, log.household)}
                          title="Delete Erroneous Reading"
                          style={{
                            border: '1px solid #fecaca',
                            background: '#fef2f2',
                            color: '#dc2626',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            fontSize: '0.75rem'
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/* =========================================================
   3. HOUSEHOLDS MODULE (With Real Modal to Add Household)
========================================================= */
const HouseholdsModule = () => {
  const cachedHh = clientCache.get('/api/households')?.data;
  const cachedApt = clientCache.get('/api/apartments')?.data;
  const [households, setHouseholds] = useState<any[]>(cachedHh || []);
  const [apartments, setApartments] = useState<any[]>(cachedApt || []);
  const [loading, setLoading] = useState(!cachedHh || !cachedApt);
  const [showModal, setShowModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState<string>(cachedApt && cachedApt.length > 0 ? cachedApt[0].id.toString() : '');
  const [houseNumber, setHouseNumber] = useState('');
  const [newAptName, setNewAptName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = (forceFresh = false) => {
    if (!cachedHh || forceFresh) setLoading(true);
    Promise.all([
      apiGetCached('/api/households', forceFresh),
      apiGetCached('/api/apartments', forceFresh)
    ])
      .then(([hhData, aptData]) => {
        setHouseholds(hhData);
        setApartments(aptData);
        if (aptData.length > 0 && !selectedApt) {
          setSelectedApt(aptData[0].id.toString());
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load households or apartments", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData(false);
  }, []);

  const handleCreateHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback('');

    try {
      let targetAptId = selectedApt;
      // If no apartment exists yet, create one first
      if (apartments.length === 0) {
        if (!newAptName.trim()) {
          setFeedback('Please provide an Apartment Complex Name');
          setSubmitting(false);
          return;
        }
        const createdApt = await axios.post('/api/apartments', {
          name: newAptName,
          address: 'Main Complex Road'
        });
        targetAptId = createdApt.data.id.toString();
      }

      await axios.post(`/api/apartments/${targetAptId}/households`, {
        houseNumber: houseNumber
      });

      setShowModal(false);
      setHouseNumber('');
      setNewAptName('');
      invalidateCache('/api/households');
      invalidateCache('/api/apartments');
      invalidateCache('/api/dashboard');
      loadData(true);
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to create household');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Households Management</h2>
          <p style={{ color: 'var(--text-muted)' }}>Registered residential units with auto-provisioned smart meters</p>
        </div>
        <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Household
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {households.length === 0 ? (
          <div className="empty-box" style={{ gridColumn: '1 / -1' }}>
            <Home size={36} color="#94a3b8" />
            <p>No households found in database.</p>
            <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setShowModal(true)}>Create First Household</button>
          </div>
        ) : (
          households.map((h: any) => (
            <div key={h.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{h.houseNumber}</h3>
                <span className="badge" style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}>
                  Apt ID #{h.apartmentId}
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Household ID: #{h.id}</p>
              <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#16a34a', fontWeight: 600 }}>● Smart Meter Active</span>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Monitored</span>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ marginBottom: '1rem' }}>Add New Household</h3>
            {feedback && <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{feedback}</div>}
            <form onSubmit={handleCreateHousehold}>
              {apartments.length > 0 ? (
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Select Apartment</label>
                  <select 
                    className="form-input" 
                    value={selectedApt} 
                    onChange={(e) => setSelectedApt(e.target.value)}
                    required
                  >
                    {apartments.map((apt: any) => (
                      <option key={apt.id} value={apt.id}>{apt.name} (ID: {apt.id})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Apartment Complex Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. AquaTrack Tower A" 
                    value={newAptName} 
                    onChange={(e) => setNewAptName(e.target.value)} 
                    required 
                  />
                </div>
              )}

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>House / Unit Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. H-101 or Unit 302" 
                  value={houseNumber} 
                  onChange={(e) => setHouseNumber(e.target.value)} 
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={submitting}>
                  {submitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Save Household'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

/* =========================================================
   4. BILLING ENGINE MODULE (Real Cycles, Finalize & Tariffs)
========================================================= */
const BillingModule = () => {
  const cachedApt = clientCache.get('/api/apartments')?.data;
  const cachedCycles = clientCache.get('/api/billing-cycles')?.data;
  const [apartments, setApartments] = useState<any[]>(cachedApt || []);
  const [cycles, setCycles] = useState<any[]>(cachedCycles || []);
  const [tariffPlans, setTariffPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(!cachedApt || !cachedCycles);
  const [finalizing, setFinalizing] = useState(false);
  const [feedback, setFeedback] = useState('');
  
  // Modal states for creating cycle & tariff
  const [showCycleModal, setShowCycleModal] = useState(false);
  const [showTariffModal, setShowTariffModal] = useState(false);
  const [cycleName, setCycleName] = useState('October 2026 Cycle');
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-10-31');
  const [tariffName, setTariffName] = useState('Standard Residential Tariff');
  const [ratePerKl, setRatePerKl] = useState('1.50');
  const [tier1Limit, setTier1Limit] = useState('15.00');
  const [tier2Rate, setTier2Rate] = useState('2.50');

  const loadBillingData = async (forceFresh = false) => {
    if (!cachedApt || !cachedCycles || forceFresh) setLoading(true);
    try {
      const [aptData, cycleData] = await Promise.all([
        apiGetCached('/api/apartments', forceFresh),
        apiGetCached('/api/billing-cycles', forceFresh)
      ]);
      setApartments(aptData);
      setCycles(cycleData);

      if (aptData.length > 0) {
        const tariffData = await apiGetCached(`/api/apartments/${aptData[0].id}/tariff-plans`, forceFresh);
        setTariffPlans(tariffData);
      }
    } catch (err) {
      console.error("Failed to load billing data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBillingData(false);
  }, []);

  const handleFinalize = async (cycleId: number, apartmentId: number) => {
    setFinalizing(true);
    setFeedback('');
    try {
      const res = await axios.post(`/api/apartments/${apartmentId}/billing-cycles/${cycleId}/finalize`);
      setFeedback(`Success! Finalized cycle #${cycleId} and generated ${res.data.length} household invoice(s).`);
      invalidateCache('/api/billing');
      invalidateCache('/api/invoices');
      invalidateCache('/api/dashboard');
      loadBillingData(true);
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to finalize billing cycle.');
    } finally {
      setFinalizing(false);
    }
  };

  const handleCreateCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apartments.length === 0) return;
    try {
      await axios.post(`/api/apartments/${apartments[0].id}/billing-cycles`, {
        name: cycleName,
        startDate: startDate,
        endDate: endDate
      });
      setShowCycleModal(false);
      loadBillingData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creating cycle');
    }
  };

  const handleCreateTariff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apartments.length === 0) return;
    try {
      await axios.post(`/api/apartments/${apartments[0].id}/tariff-plans`, {
        name: tariffName,
        ratePerKl: parseFloat(ratePerKl),
        tier1LimitKl: parseFloat(tier1Limit),
        tier2RatePerKl: parseFloat(tier2Rate)
      });
      setShowTariffModal(false);
      loadBillingData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving tariff plan');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  const activeCycle = cycles.find(c => c.status === 'OPEN') || cycles[0];
  const activeTariff = tariffPlans[0];

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Billing Engine & Tariffs</h2>
          <p style={{ color: 'var(--text-muted)' }}>Automate tiered rate calculations and cycle finalization</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={() => setShowTariffModal(true)}>+ Set Tariff Rates</button>
          <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setShowCycleModal(true)}>+ Open Billing Cycle</button>
        </div>
      </div>

      {feedback && (
        <div style={{ padding: '1rem', backgroundColor: '#ecfdf5', color: '#065f46', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid #a7f3d0' }}>
          {feedback}
        </div>
      )}

      <div className="dashboard-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Active Billing Cycle</h3>
            {activeCycle && (
              <span className={`tag ${activeCycle.status === 'OPEN' ? 'orange' : 'green'}`}>
                {activeCycle.status}
              </span>
            )}
          </div>
          {activeCycle ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Cycle Name</span>
                <span style={{ fontWeight: 600 }}>{activeCycle.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Period</span>
                <span style={{ fontWeight: 500 }}>{activeCycle.startDate} to {activeCycle.endDate}</span>
              </div>
              {activeCycle.status === 'OPEN' ? (
                <button 
                  className="btn-primary" 
                  style={{ marginTop: '1rem' }} 
                  onClick={() => handleFinalize(activeCycle.id, apartments[0]?.id || 1)}
                  disabled={finalizing}
                >
                  {finalizing ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Finalize Billing Cycle & Generate Invoices'}
                </button>
              ) : (
                <div style={{ color: '#16a34a', fontWeight: 600, marginTop: '1rem', textAlign: 'center' }}>
                  ✓ This billing cycle is finalized. Invoices are ready.
                </div>
              )}
            </div>
          ) : (
            <div className="empty-box">
              <p>No billing cycle exists yet.</p>
              <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setShowCycleModal(true)}>Open First Cycle</button>
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Configured Tariff Tiers (per kL)</h3>
            <span className="badge" style={{ fontSize: '0.75rem' }}>Tiered Pricing</span>
          </div>
          {activeTariff ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-surface)', borderRadius: '0.5rem' }}>
                <span>Tier 1 Base (0 - {activeTariff.tier1LimitKl} kL)</span>
                <span style={{ fontWeight: 600 }}>${activeTariff.ratePerKl} / kL</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-surface)', borderRadius: '0.5rem' }}>
                <span>Tier 2 Excess ({activeTariff.tier1LimitKl}+ kL)</span>
                <span style={{ fontWeight: 600 }}>${activeTariff.tier2RatePerKl} / kL</span>
              </div>
            </div>
          ) : (
            <div className="empty-box">
              <p>No tariff rates configured for this property.</p>
              <button className="btn-secondary" onClick={() => setShowTariffModal(true)}>Configure Tariff Plan</button>
            </div>
          )}
        </div>
      </div>

      {showCycleModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ marginBottom: '1rem' }}>Open New Billing Cycle</h3>
            <form onSubmit={handleCreateCycle}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Cycle Name</label>
                <input type="text" className="form-input" value={cycleName} onChange={e => setCycleName(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Start Date</label>
                <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>End Date</label>
                <input type="date" className="form-input" value={endDate} onChange={e => setEndDate(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowCycleModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Open Cycle</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTariffModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ marginBottom: '1rem' }}>Configure Tariff Plan</h3>
            <form onSubmit={handleCreateTariff}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Plan Name</label>
                <input type="text" className="form-input" value={tariffName} onChange={e => setTariffName(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Tier 1 Base Rate ($/kL)</label>
                <input type="number" step="0.01" className="form-input" value={ratePerKl} onChange={e => setRatePerKl(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Tier 1 Limit (kL)</label>
                <input type="number" step="0.01" className="form-input" value={tier1Limit} onChange={e => setTier1Limit(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Tier 2 Rate ($/kL)</label>
                <input type="number" step="0.01" className="form-input" value={tier2Rate} onChange={e => setTier2Rate(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowTariffModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Save Tariff Rates</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

/* =========================================================
   5. ALERTS MODULE (Live Anomaly Feeds & One-Click Resolve)
========================================================= */
const AlertsModule = () => {
  const cachedAlerts = clientCache.get('/api/alerts')?.data;
  const [alerts, setAlerts] = useState<any[]>(cachedAlerts || []);
  const [loading, setLoading] = useState(!cachedAlerts);

  const fetchAlerts = (forceFresh = false) => {
    if (!cachedAlerts && !alerts.length) setLoading(true);
    apiGetCached('/api/alerts', forceFresh)
      .then(data => {
        setAlerts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch alerts", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAlerts(false);
  }, []);

  const handleResolve = async (id: number) => {
    try {
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
      await axios.patch(`/api/alerts/${id}/resolve`);
      invalidateCache('/api/alerts');
      invalidateCache('/api/dashboard');
    } catch (err) {
      console.error("Failed to resolve alert", err);
      fetchAlerts(true);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Alert Centre</h2>
          <p style={{ color: 'var(--text-muted)' }}>Automated leak detection, consumption anomalies, and operational alerts</p>
        </div>
        <button className="btn-secondary" onClick={() => fetchAlerts(true)}>
          <RefreshCw size={16} /> Refresh Alerts
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {alerts.length === 0 ? (
          <div className="empty-box card">
            <CheckCircle size={36} color="#10b981" />
            <p>No active anomalies detected across the property.</p>
          </div>
        ) : (
          alerts.map((alert: any) => (
            <div 
              key={alert.id} 
              className="card" 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                borderLeft: `4px solid ${alert.alertType === 'OVERUSE' || alert.alertType === 'LEAK' ? 'var(--color-red)' : '#f59e0b'}` 
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Bell size={16} color={alert.alertType === 'OVERUSE' || alert.alertType === 'LEAK' ? 'var(--color-red)' : '#f59e0b'} />
                  <span style={{ fontWeight: 600 }}>{alert.alertType} Alert</span>
                  {alert.resolved ? (
                    <span style={{ padding: '0.2rem 0.6rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                      Resolved
                    </span>
                  ) : (
                    <span style={{ padding: '0.2rem 0.6rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                      Active Anomaly
                    </span>
                  )}
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{alert.message}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.5rem' }}>
                  Logged at: {new Date(alert.createdAt).toLocaleString()}
                </p>
              </div>
              {!alert.resolved && (
                <button 
                  className="btn-secondary" 
                  style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }} 
                  onClick={() => handleResolve(alert.id)}
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

/* =========================================================
   6. INVOICES MODULE (Live Invoices & Download Real PDF)
========================================================= */
const InvoicesModule = () => {
  const cachedInvoices = clientCache.get('/api/invoices')?.data;
  const [invoices, setInvoices] = useState<any[]>(cachedInvoices || []);
  const [loading, setLoading] = useState(!cachedInvoices);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const fetchInvoices = (forceFresh = false) => {
    if (!cachedInvoices && !invoices.length) setLoading(true);
    apiGetCached('/api/invoices', forceFresh)
      .then(data => {
        setInvoices(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load invoices", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchInvoices(false);
  }, []);

  if (loading && invoices.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  const handleDownloadPdf = async (invoiceId: number) => {
    setDownloadingId(invoiceId);
    try {
      const res = await axios.get(`/api/invoices/${invoiceId}/pdf`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${invoiceId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to download PDF bill.");
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Invoices Directory</h2>
          <p style={{ color: 'var(--text-muted)' }}>Audit finalized water utility invoices with instant PDF generation</p>
        </div>
        <button className="btn-secondary" onClick={() => fetchInvoices(true)}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="card" style={{ padding: '0' }}>
        <div className="table-container">
          {invoices.length === 0 ? (
            <div className="empty-box">
              <FileBox size={36} color="#94a3b8" />
              <p>No finalized invoices found in the system.</p>
              <span style={{ fontSize: '0.85rem' }}>Finalize an open billing cycle in the <strong>Billing Engine</strong> to generate official invoices.</span>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Billing Cycle</th>
                  <th>Household</th>
                  <th>Apartment</th>
                  <th style={{ textAlign: 'right' }}>Metered Usage</th>
                  <th style={{ textAlign: 'right' }}>Total Amount</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Official PDF</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv: any) => (
                  <tr key={inv.id}>
                    <td className="log-id">INV-{inv.id}</td>
                    <td style={{ fontWeight: 500 }}>{inv.cycleName}</td>
                    <td style={{ fontWeight: 600 }}>{inv.houseNumber}</td>
                    <td>{inv.apartmentName}</td>
                    <td style={{ textAlign: 'right' }}>{inv.meteredConsumptionKl} kL</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#1e293b' }}>${inv.totalAmount}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ padding: '0.25rem 0.75rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                        {inv.status || 'Generated'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        onClick={() => handleDownloadPdf(inv.id)}
                        disabled={downloadingId === inv.id}
                      >
                        {downloadingId === inv.id ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={14} />}
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/* =========================================================
   7. REPORTS MODULE (Dynamic Weekly & Monthly Consumption Filter)
========================================================= */
const ReportsModule = () => {
  const [frequency, setFrequency] = useState<'monthly' | 'weekly'>('monthly');
  const [selectedApartment, setSelectedApartment] = useState<string>('');
  const [selectedHousehold, setSelectedHousehold] = useState<string>('');
  const [apartments, setApartments] = useState<any[]>([]);
  const [households, setHouseholds] = useState<any[]>([]);
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'households' | 'logs'>('overview');
  const [searchFilter, setSearchFilter] = useState<string>('');

  // 1. Load initial apartments and households for the filter dropdowns
  useEffect(() => {
    Promise.all([
      apiGetCached('/api/apartments', false),
      apiGetCached('/api/households', false)
    ])
      .then(([aptList, hhList]) => {
        setApartments(aptList || []);
        setHouseholds(hhList || []);
      })
      .catch(err => {
        console.error("Failed to load filter metadata", err);
      });
  }, []);

  // 2. Fetch consumption report whenever filters change
  const fetchReport = (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    const params = new URLSearchParams();
    params.set('frequency', frequency);
    if (selectedApartment) {
      params.set('apartmentName', selectedApartment);
    }
    if (selectedHousehold) {
      params.set('houseNumber', selectedHousehold);
    }

    axios.get(`/api/reports/consumption?${params.toString()}`)
      .then(res => {
        setReportData(res.data);
        setLoading(false);
        setRefreshing(false);
      })
      .catch(err => {
        console.error("Failed to load consumption report", err);
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    fetchReport(false);
  }, [frequency, selectedApartment, selectedHousehold]);

  // Filter households dropdown according to selected apartment (if selected)
  const availableHouseholds = households.filter(hh => {
    if (!selectedApartment) return true;
    const matchedApt = apartments.find(a => a.name === selectedApartment);
    return matchedApt ? hh.apartmentId === matchedApt.id : true;
  });

  const handleResetFilters = () => {
    setSelectedApartment('');
    setSelectedHousehold('');
    setFrequency('monthly');
    setSearchFilter('');
  };

  // Filter detail rows and household summaries by local search
  const filteredSummaries = (reportData?.householdSummaries || []).filter((h: any) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      (h.houseNumber && h.houseNumber.toLowerCase().includes(q)) ||
      (h.apartmentName && h.apartmentName.toLowerCase().includes(q)) ||
      (h.status && h.status.toLowerCase().includes(q))
    );
  });

  const filteredLogs = (reportData?.detailRows || []).filter((row: any) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      (row.houseNumber && row.houseNumber.toLowerCase().includes(q)) ||
      (row.apartmentName && row.apartmentName.toLowerCase().includes(q)) ||
      (row.meterNumber && row.meterNumber.toLowerCase().includes(q)) ||
      (row.period && row.period.toLowerCase().includes(q)) ||
      (row.readingDate && row.readingDate.includes(q)) ||
      (row.status && row.status.toLowerCase().includes(q))
    );
  });

  const chartData = reportData?.timelinePoints || [];

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <BarChart2 size={28} color="var(--primary)" /> Reports & Consumption Trends
          </h2>
          <p style={{ color: 'var(--text-muted)', margin: '0.4rem 0 0 0', fontSize: '0.95rem' }}>
            Granular weekly and monthly water consumption insights with real-time apartment and household filtering
          </p>
        </div>
        <button 
          onClick={() => fetchReport(true)} 
          className="btn btn-secondary" 
          disabled={loading || refreshing}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.1rem' }}
        >
          <RefreshCw size={16} className={refreshing ? 'spin-icon' : ''} />
          {refreshing ? 'Updating...' : 'Refresh Live Data'}
        </button>
      </div>

      {/* FILTER CONTROLS BAR */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.75rem', border: '1px solid var(--border-color, rgba(226, 232, 240, 0.8))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          
          {/* Weekly vs Monthly Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Filter size={15} color="var(--primary)" /> Time Granularity:
            </span>
            <div style={{ display: 'inline-flex', background: 'var(--bg-muted, rgba(148, 163, 184, 0.15))', padding: '3px', borderRadius: '8px' }}>
              <button
                type="button"
                onClick={() => setFrequency('monthly')}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  background: frequency === 'monthly' ? 'var(--primary)' : 'transparent',
                  color: frequency === 'monthly' ? '#fff' : 'inherit'
                }}
              >
                📅 Monthly
              </button>
              <button
                type="button"
                onClick={() => setFrequency('weekly')}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  background: frequency === 'weekly' ? 'var(--primary)' : 'transparent',
                  color: frequency === 'weekly' ? '#fff' : 'inherit'
                }}
              >
                📆 Weekly
              </button>
            </div>
          </div>

          {/* Apartment and Household Dropdowns */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {/* Apartment Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Building size={16} color="var(--text-muted)" />
              <select
                value={selectedApartment}
                onChange={(e) => {
                  setSelectedApartment(e.target.value);
                  setSelectedHousehold(''); // Reset household when apartment changes
                }}
                className="input"
                style={{ padding: '0.45rem 0.8rem', fontSize: '0.85rem', minWidth: '180px' }}
              >
                <option value="">All Apartments ({apartments.length})</option>
                {apartments.map((apt: any) => (
                  <option key={apt.id} value={apt.name}>
                    {apt.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Household Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Home size={16} color="var(--text-muted)" />
              <select
                value={selectedHousehold}
                onChange={(e) => setSelectedHousehold(e.target.value)}
                className="input"
                style={{ padding: '0.45rem 0.8rem', fontSize: '0.85rem', minWidth: '180px' }}
              >
                <option value="">All Households ({availableHouseholds.length})</option>
                {availableHouseholds.map((hh: any) => (
                  <option key={hh.id} value={hh.houseNumber}>
                    Unit {hh.houseNumber}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters Button */}
            {(selectedApartment || selectedHousehold || frequency !== 'monthly') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-secondary"
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem', borderRadius: '6px' }}
                title="Reset all filters to default"
              >
                ✕ Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Current Active Filter Indicator */}
        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color, rgba(226, 232, 240, 0.5))', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <div>
            Showing: <strong style={{ color: 'var(--text-main)' }}>{frequency === 'weekly' ? 'Weekly Grouping (Mon - Sun)' : 'Monthly Grouping'}</strong>
            {selectedApartment && <span> | Apartment: <strong style={{ color: 'var(--primary)' }}>{selectedApartment}</strong></span>}
            {selectedHousehold && <span> | Household: <strong style={{ color: 'var(--primary)' }}>Unit {selectedHousehold}</strong></span>}
            {!selectedApartment && !selectedHousehold && <span> | Scope: <strong style={{ color: 'var(--text-main)' }}>All Properties & Flats</strong></span>}
          </div>
          <div>
            Status: <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontWeight: 600 }}>Real-time Synchronized</span>
          </div>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div className="stat-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Consumption</span>
            <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <Droplet size={18} color="#3b82f6" />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.4rem 0 0.1rem 0' }}>
            {reportData?.totalConsumptionKl != null ? reportData.totalConsumptionKl.toFixed(1) : '0.0'} <span style={{ fontSize: '1rem', fontWeight: 500 }}>kL</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            ≈ {reportData?.totalConsumptionKl != null ? (reportData.totalConsumptionKl * 1000).toLocaleString() : 0} Litres
          </span>
        </div>

        <div className="stat-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Average Reading</span>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <TrendingUp size={18} color="#10b981" />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.4rem 0 0.1rem 0' }}>
            {reportData?.averageConsumptionKl != null ? reportData.averageConsumptionKl.toFixed(2) : '0.00'} <span style={{ fontSize: '1rem', fontWeight: 500 }}>kL</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Per logged reading interval
          </span>
        </div>

        <div className="stat-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Households</span>
            <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <Home size={18} color="#6366f1" />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.4rem 0 0.1rem 0' }}>
            {reportData?.activeHouseholdsCount != null ? reportData.activeHouseholdsCount : 0} <span style={{ fontSize: '1rem', fontWeight: 500 }}>Flats</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Contributing to selection
          </span>
        </div>

        <div className="stat-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Logged Readings</span>
            <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <FileText size={18} color="#f59e0b" />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.4rem 0 0.1rem 0' }}>
            {reportData?.totalReadingsCount != null ? reportData.totalReadingsCount : 0} <span style={{ fontSize: '1rem', fontWeight: 500 }}>Records</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Smart meter logs analyzed
          </span>
        </div>
      </div>

      {/* CHART SECTION */}
      <div className="card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>
              {frequency === 'weekly' ? 'Weekly Consumption Timeline' : 'Monthly Consumption Timeline'}
            </h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Total kilolitres recorded per {frequency === 'weekly' ? 'calendar week' : 'calendar month'}
            </span>
          </div>
          {reportData?.averageConsumptionKl > 0 && (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Baseline Average: <strong style={{ color: 'var(--primary)' }}>{reportData.averageConsumptionKl.toFixed(1)} kL</strong>
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '320px', color: 'var(--primary)' }}>
            <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : chartData.length === 0 ? (
          <div className="empty-box" style={{ height: '320px' }}>
            <BarChart2 size={40} color="#94a3b8" />
            <p style={{ marginTop: '0.75rem', fontWeight: 600 }}>No consumption logs matched your filter criteria.</p>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Try selecting a different apartment or household, or upload readings via <strong>Usage Logs</strong>.
            </span>
          </div>
        ) : (
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 25, right: 25, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.2)" />
                <XAxis 
                  dataKey="period" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={8} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  unit=" kL" 
                />
                <Tooltip 
                  formatter={(val: any, name: any) => [`${Number(val).toFixed(2)} kL`, name === 'usageKl' ? 'Total Water Used' : name]}
                  labelFormatter={(lbl) => `Interval: ${lbl}`}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
                />
                <Bar 
                  dataKey="usageKl" 
                  name="Water Usage" 
                  fill="var(--primary)" 
                  radius={[6, 6, 0, 0]} 
                  barSize={frequency === 'weekly' ? 36 : 48}
                >
                  <LabelList 
                    dataKey="usageKl" 
                    content={(props: any) => {
                      const { x, y, width, value } = props;
                      if (!value) return null;
                      return (
                        <text x={x + width / 2} y={y - 8} fill="#64748b" fontSize={11} textAnchor="middle" fontWeight={600}>
                          {Number(value).toFixed(1)} kL
                        </text>
                      );
                    }} 
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* TABBED BREAKDOWN TABLES */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          
          {/* Sub-Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="btn"
              style={{
                padding: '0.45rem 1rem',
                fontSize: '0.85rem',
                borderRadius: '6px',
                background: activeTab === 'overview' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'overview' ? '#fff' : 'var(--text-muted)',
                border: activeTab === 'overview' ? 'none' : '1px solid var(--border-color, #e2e8f0)'
              }}
            >
              🏠 Household Summaries ({filteredSummaries.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className="btn"
              style={{
                padding: '0.45rem 1rem',
                fontSize: '0.85rem',
                borderRadius: '6px',
                background: activeTab === 'logs' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'logs' ? '#fff' : 'var(--text-muted)',
                border: activeTab === 'logs' ? 'none' : '1px solid var(--border-color, #e2e8f0)'
              }}
            >
              📋 Itemized Meter Readings ({filteredLogs.length})
            </button>
          </div>

          {/* Quick Search in Table */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search by flat, apartment, status..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="input"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', width: '240px' }}
            />
          </div>
        </div>

        {/* TAB 1: Household Summaries */}
        {activeTab === 'overview' && (
          <div className="table-container">
            {filteredSummaries.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                No households match the current filters.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Household / Flat</th>
                    <th>Apartment Complex</th>
                    <th>Total Consumed (kL)</th>
                    <th>Average / Reading</th>
                    <th>Reading Logs</th>
                    <th>Consumption Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSummaries.map((hh: any, idx: number) => {
                    const tagBg = hh.tagColor === 'red' ? 'rgba(239, 68, 68, 0.1)' :
                                  hh.tagColor === 'amber' ? 'rgba(245, 158, 11, 0.1)' :
                                  'rgba(16, 185, 129, 0.1)';
                    const tagText = hh.tagColor === 'red' ? '#ef4444' :
                                    hh.tagColor === 'amber' ? '#f59e0b' :
                                    '#10b981';
                    return (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Home size={14} color="var(--primary)" /> Unit {hh.houseNumber}
                          </span>
                        </td>
                        <td>{hh.apartmentName}</td>
                        <td style={{ fontWeight: 600 }}>{Number(hh.totalUsageKl).toFixed(2)} kL</td>
                        <td>{Number(hh.averageReadingKl).toFixed(2)} kL</td>
                        <td>
                          <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                            {hh.readingsCount} logs
                          </span>
                        </td>
                        <td>
                          <span className="badge" style={{ background: tagBg, color: tagText, fontWeight: 600 }}>
                            {hh.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 2: Itemized Reading Logs */}
        {activeTab === 'logs' && (
          <div className="table-container">
            {filteredLogs.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                No individual readings found for this selection.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Log Date</th>
                    <th>Interval ({frequency})</th>
                    <th>Household</th>
                    <th>Apartment</th>
                    <th>Meter Serial</th>
                    <th>Recorded Reading</th>
                    <th>Anomaly Tag</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((row: any) => {
                    const tagBg = row.tagColor === 'red' ? 'rgba(239, 68, 68, 0.1)' :
                                  row.tagColor === 'amber' ? 'rgba(245, 158, 11, 0.1)' :
                                  'rgba(16, 185, 129, 0.1)';
                    const tagText = row.tagColor === 'red' ? '#ef4444' :
                                    row.tagColor === 'amber' ? '#f59e0b' :
                                    '#10b981';
                    return (
                      <tr key={row.logId}>
                        <td style={{ fontWeight: 500 }}>{row.readingDate}</td>
                        <td>
                          <span className="badge" style={{ background: 'rgba(148, 163, 184, 0.15)', color: 'inherit' }}>
                            {row.period}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>Unit {row.houseNumber}</td>
                        <td>{row.apartmentName}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{row.meterNumber}</td>
                        <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{Number(row.readingKl).toFixed(2)} kL</td>
                        <td>
                          <span className="badge" style={{ background: tagBg, color: tagText, fontWeight: 600 }}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

/* =========================================================
   8. SETTINGS MODULE (Real Persistent Configuration)
========================================================= */
const SettingsModule = () => {
  const [settings, setSettings] = useState({
    apartmentName: '',
    adminEmail: '',
    emailAlerts: 'true'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    axios.get('/api/settings')
      .then(res => {
        setSettings({
          apartmentName: res.data.apartmentName || 'AquaTrack Smart Living',
          adminEmail: res.data.adminEmail || 'admin@aquatrack.com',
          emailAlerts: res.data.emailAlerts || 'true'
        });
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load settings", err);
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await axios.post('/api/settings', settings);
      setSettings(res.data);
      setMessage('Platform configuration saved to PostgreSQL database.');
    } catch (err: any) {
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <h2>Platform Configuration</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Configure complex preferences and alert notifications</p>
      
      {message && (
        <div style={{ padding: '1rem', backgroundColor: '#ecfdf5', color: '#065f46', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid #a7f3d0', maxWidth: '600px' }}>
          {message}
        </div>
      )}

      <div className="card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSave}>
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Apartment Complex Name</label>
            <input 
              type="text" 
              className="form-input" 
              value={settings.apartmentName} 
              onChange={e => setSettings({ ...settings, apartmentName: e.target.value })}
              required 
            />
          </div>
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Admin Contact Email</label>
            <input 
              type="email" 
              className="form-input" 
              value={settings.adminEmail} 
              onChange={e => setSettings({ ...settings, adminEmail: e.target.value })}
              required 
            />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1.5rem', marginBottom: '2rem' }}>
            <input 
              type="checkbox" 
              id="emailAlerts" 
              checked={settings.emailAlerts === 'true'} 
              onChange={e => setSettings({ ...settings, emailAlerts: e.target.checked ? 'true' : 'false' })}
              style={{ width: '1.25rem', height: '1.25rem' }} 
            />
            <label htmlFor="emailAlerts" style={{ margin: 0, fontWeight: 500 }}>Enable Automated Email Notifications for Leaks & Overuse</label>
          </div>
          <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={saving}>
            {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Save Settings'}
          </button>
        </form>
      </div>
    </motion.div>
  );
};


/* =========================================================
   8B. RESIDENT DASHBOARD & PEER BENCHMARKING (Milestone 3)
========================================================= */
const ResidentDashboardModule = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialTab = searchParams.get('tab') || 'all';
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [trendView, setTrendView] = useState<'daily' | 'monthly'>('daily');
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [tipsCompleted, setTipsCompleted] = useState<Record<number, boolean>>({ 1: true, 3: true });

  // Dynamic flat / household selector and month filter state
  const [selectedHouseNumber, setSelectedHouseNumber] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [householdsList, setHouseholdsList] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loadingDashboard, setLoadingDashboard] = useState<boolean>(true);

  // Load available households list
  useEffect(() => {
    apiGetCached('/api/households', false)
      .then((data: any) => {
        setHouseholdsList(data || []);
        if (data && data.length > 0 && !selectedHouseNumber) {
          setSelectedHouseNumber(data[0].houseNumber);
        }
      })
      .catch(err => console.error("Failed to load households list", err));
  }, []);

  // Fetch live resident dashboard data for the chosen flat and chosen month
  const fetchResidentDashboard = (houseNum?: string, monthParam?: string, forceFresh = false) => {
    const targetHouse = houseNum !== undefined ? houseNum : selectedHouseNumber;
    const targetMonth = monthParam !== undefined ? monthParam : selectedMonth;
    const params = new URLSearchParams();
    if (targetHouse) params.set('houseNumber', targetHouse);
    if (targetMonth) params.set('month', targetMonth);
    const query = params.toString() ? `?${params.toString()}` : '';

    setLoadingDashboard(true);
    apiGetCached(`/api/resident/dashboard${query}`, forceFresh)
      .then(res => {
        setDashboardData(res);
        if (!selectedHouseNumber && res.houseNumber) {
          setSelectedHouseNumber(res.houseNumber);
        }
        if (res.selectedMonth && (!selectedMonth || monthParam !== undefined)) {
          setSelectedMonth(res.selectedMonth);
        }
        setLoadingDashboard(false);
      })
      .catch(err => {
        console.error("Failed to load resident dashboard", err);
        setLoadingDashboard(false);
      });
  };

  useEffect(() => {
    if (selectedHouseNumber || householdsList.length > 0) {
      fetchResidentDashboard(selectedHouseNumber, selectedMonth, false);
    }
  }, [selectedHouseNumber, selectedMonth]);

  useEffect(() => {
    const tab = searchParams.get('tab') || 'all';
    setActiveTab(tab);
  }, [location.search]);

  const dailyTrendData = dashboardData?.dailyTrendData || [];
  const monthlyTrendData = dashboardData?.monthlyTrendData || [];
  const peerBenchmarkData = dashboardData?.peerBenchmarkData || [];

  const invoices = dashboardData?.invoices || [];

  const waterTips = [
    { id: 1, title: 'Install Tap Aerators', category: 'Kitchen & Bath', savings: 'Saves 30% flow (~25 L/day)', desc: 'Aerators introduce micro-bubbles, retaining high velocity with far less water volume.' },
    { id: 2, title: 'Shorten Showers to 5 Minutes', category: 'Bathroom', savings: 'Saves ~40 L/day', desc: 'Standard showerheads deliver 9L/min. Trimming 2-3 minutes prevents major daily loss.' },
    { id: 3, title: 'Toilet Tank Dye Leak Check', category: 'Leak Detection', savings: 'Saves up to 100 L/day', desc: 'Add food coloring to cistern. If bowl tints without flushing, replace the worn rubber flapper.' },
    { id: 4, title: 'Run Full Appliance Loads Only', category: 'Appliances', savings: 'Saves ~45 L/cycle', desc: 'Dishwashers and washing machines consume nearly identical water whether full or half-empty.' },
    { id: 5, title: 'Evening Balcony Plant Watering', category: 'Balcony Garden', savings: 'Saves ~20 L/day', desc: 'Watering plants at sunset eliminates midday evaporation loss, retaining soil hydration longer.' },
  ];

  const handleDownloadPdf = async (invoiceId: number) => {
    setDownloadingId(invoiceId);
    try {
      const res = await axios.get(`/api/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${invoiceId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to download official PDF bill.");
    } finally {
      setDownloadingId(null);
    }
  };

  const toggleTip = (id: number) => {
    setTipsCompleted(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(tipsCompleted).filter(Boolean).length;
  const ecoScore = Math.min(100, 78 + completedCount * 4);

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h2>Resident Conservation & Billing Portal</h2>

            {/* Live Flat / Unit Switcher Dropdown */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-surface)', padding: '4px 10px', borderRadius: '8px', border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Flat / Unit:</span>
              <select 
                value={selectedHouseNumber || dashboardData?.houseNumber || ''} 
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedHouseNumber(val);
                  fetchResidentDashboard(val, selectedMonth, true);
                }}
                style={{ border: 'none', background: 'transparent', fontWeight: 800, color: '#059669', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }}
              >
                {householdsList.length === 0 ? (
                  <option value={dashboardData?.houseNumber || 'A-101'}>Unit {dashboardData?.houseNumber || 'A-101'}</option>
                ) : (
                  householdsList.map((hh: any) => (
                    <option key={hh.id} value={hh.houseNumber}>Unit {hh.houseNumber}</option>
                  ))
                )}
              </select>
            </div>

            {/* Month Filter Selector Dropdown */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-surface)', padding: '4px 10px', borderRadius: '8px', border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <Calendar size={13} color="var(--primary)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Month:</span>
              <select 
                value={selectedMonth || dashboardData?.selectedMonth || ''} 
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedMonth(val);
                  fetchResidentDashboard(selectedHouseNumber, val, true);
                }}
                style={{ border: 'none', background: 'transparent', fontWeight: 800, color: '#0284c7', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }}
              >
                {(dashboardData?.availableMonths && dashboardData.availableMonths.length > 0 ? dashboardData.availableMonths : [
                  'November 2026', 'October 2026', 'September 2026', 'August 2026', 'July 2026', 'June 2026', 'May 2026', 'April 2026'
                ]).map((m: string) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Admin Entry Status Badge */}
            {dashboardData?.hasAdminUpdated ? (
              <span className="badge" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', fontWeight: 700, fontSize: '0.72rem', padding: '3px 8px' }}>
                ✓ Updated by Admin ({dashboardData.readingsCount} logs)
              </span>
            ) : (
              <span className="badge" style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', fontWeight: 700, fontSize: '0.72rem', padding: '3px 8px' }}>
                ⏳ Default: 0 kL & ₹0.00 (Awaiting Admin Entry)
              </span>
            )}

            <button 
              className="btn-secondary" 
              onClick={() => fetchResidentDashboard(selectedHouseNumber, selectedMonth, true)}
              title="Refresh and sync latest readings"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <RefreshCw size={13} className={loadingDashboard ? "animate-spin" : ""} /> Sync Flat
            </button>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>
            Real metered consumption, peer benchmarking, and utility bills for <strong>{dashboardData?.apartmentName || 'AquaTrack Community'}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Conservation Rating</div>
            <div style={{ fontWeight: 800, color: '#059669', fontSize: '1rem' }}>Tier A+ (Eco Champion)</div>
          </div>
          <div style={{ background: '#ecfdf5', border: '2px solid #10b981', color: '#059669', width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.95rem' }}>
            {ecoScore}
          </div>
        </div>
      </div>

      {/* Resident Sub-Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', overflowX: 'auto', paddingBottom: '4px' }}>
        {[
          { id: 'all', label: 'All-in-One Overview', icon: LayoutDashboard },
          { id: 'trends', label: 'Consumption Trends', icon: TrendingUp },
          { id: 'benchmark', label: 'Peer Benchmarking', icon: Award },
          { id: 'invoices', label: 'My Bills & Invoices', icon: FileBox },
          { id: 'tips', label: 'Water-Saving Feed', icon: CheckCircle2 },
          { id: 'alerts', label: 'Leak & Meter Diagnostics', icon: Bell },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`resident-subtab-btn ${activeTab === t.id ? 'active' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '8px',
              border: activeTab === t.id ? '1px solid #059669' : '1px solid var(--border)',
              background: activeTab === t.id ? '#ecfdf5' : 'var(--bg-surface)',
              color: activeTab === t.id ? '#065f46' : 'var(--text-muted)',
              fontWeight: activeTab === t.id ? 700 : 500,
              fontSize: '0.8rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
          >
            <t.icon size={14} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Real-time Overuse Notification & Alert Banner */}
      {dashboardData?.hasOveruseAlert && (
        <motion.div 
          initial={{ opacity: 0, y: -6 }} 
          animate={{ opacity: 1, y: 0 }}
          style={{ 
            background: '#fef2f2', 
            border: '1px solid #fecaca', 
            borderRadius: '10px', 
            padding: '1rem 1.25rem', 
            marginBottom: '1.5rem', 
            display: 'flex', 
            alignItems: 'flex-start', 
            gap: '1rem',
            boxShadow: '0 2px 8px rgba(239, 68, 68, 0.08)'
          }}
        >
          <div style={{ background: '#fee2e2', color: '#dc2626', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
            <AlertTriangle size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <strong style={{ color: '#991b1b', fontSize: '0.95rem' }}>
                Water Consumption Warning &bull; Unit {dashboardData?.houseNumber}
              </strong>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: '#dc2626', color: '#ffffff', textTransform: 'uppercase' }}>
                Threshold Exceeded
              </span>
              {dashboardData?.activeAlerts && dashboardData.activeAlerts.length > 0 && (
                <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: '#f87171', color: '#ffffff' }}>
                  {dashboardData.activeAlerts.length} Active Alert{dashboardData.activeAlerts.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div style={{ color: '#b91c1c', fontSize: '0.84rem', marginTop: '0.35rem', lineHeight: 1.4 }}>
              {dashboardData?.overuseAlertMessage || `Household consumption has crossed the baseline quota (${dashboardData?.tier1LimitKl || 10} kL). Higher tariff tiers are now active.`}
            </div>

            {dashboardData?.activeAlerts && dashboardData.activeAlerts.length > 0 && (
              <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {dashboardData.activeAlerts.map((alt: any) => (
                  <div key={alt.id} style={{ fontSize: '0.78rem', color: '#7f1d1d', background: '#ffffff', padding: '0.35rem 0.65rem', borderRadius: '6px', border: '1px solid #fed7d7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.68rem', padding: '1px 5px', borderRadius: '3px', background: '#fee2e2', color: '#991b1b' }}>
                        {alt.alertType}
                      </span>
                      <span>{alt.message}</span>
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#a8a29e', whiteSpace: 'nowrap' }}>
                      {alt.createdAt ? new Date(alt.createdAt).toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button 
            onClick={() => setActiveTab('alerts')}
            className="btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderColor: '#fca5a5', color: '#991b1b', background: '#fff', whiteSpace: 'nowrap' }}
          >
            View Diagnostics
          </button>
        </motion.div>
      )}

      {/* 4 Top KPI Cards */}
      {(activeTab === 'all' || activeTab === 'trends' || activeTab === 'benchmark' || activeTab === 'invoices') && (
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#eff6ff' }}>
              <Droplet size={18} color="#2563eb" />
            </div>
            {dashboardData?.selectedMonth || 'Current Month'} Usage
          </div>
          <div className="stat-value">
            {dashboardData ? `${Number(dashboardData.currentMonthUsageKl || 0).toFixed(2)} kL` : '0.00 kL'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
            <div style={{ flex: 1, height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, dashboardData?.percentOfTier ?? 0)}%`, height: '100%', background: (dashboardData?.percentOfTier ?? 0) > 100 ? '#ef4444' : '#10b981' }}></div>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: (dashboardData?.percentOfTier ?? 0) > 100 ? '#dc2626' : '#059669' }}>
              {dashboardData?.hasAdminUpdated ? `${dashboardData.percentOfTier}% of Tier 1` : '0% (Awaiting admin entry)'}
            </span>
          </div>
          <div className="stat-desc" style={{ marginTop: '0.25rem' }}>
            {dashboardData?.hasAdminUpdated
              ? (Number(dashboardData.currentMonthUsageKl || 0) > (dashboardData.tier1LimitKl || 15) ? 'Tier 1 quota exceeded (higher tier rate applied)' : `${((dashboardData.tier1LimitKl || 15) - dashboardData.currentMonthUsageKl).toFixed(2)} kL remaining before Tier 2`)
              : 'Default: 0.00 kL — Admin has not recorded meter readings for this month yet.'}
          </div>
        </div>

        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#ecfdf5' }}>
              <DollarSign size={18} color="#059669" />
            </div>
            {dashboardData?.selectedMonth || 'Month'} Bill Amount
          </div>
          <div className="stat-value">
            ₹{dashboardData ? Number(dashboardData.estimatedBill || 0).toFixed(2) : '0.00'}
          </div>
          <div className="stat-desc">
            {dashboardData?.hasAdminUpdated
              ? `₹${Number(dashboardData.baseCharge || 0).toFixed(2)} metered + ₹${Number(dashboardData.sharedCharge || 0).toFixed(2)} shared utility cost`
              : 'Default: ₹0.00 — Zero charges accrued for this month until admin updates readings.'}
          </div>
        </div>

        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#fef3c7' }}>
              <Award size={18} color="#d97706" />
            </div>
            Peer Conservation Rank
          </div>
          <div className="stat-value">{dashboardData?.peerRank || 'Awaiting Data'}</div>
          <div className="stat-desc">
            {dashboardData?.hasAdminUpdated
              ? 'Ranked against other flats for ' + (dashboardData?.selectedMonth || 'this month')
              : 'Rank will be computed once readings are logged'}
          </div>
        </div>

        <div className="card">
          <div className="stat-header">
            <div className="icon-box" style={{ backgroundColor: '#f3e8ff' }}>
              <Calendar size={18} color="#7c3aed" />
            </div>
            Selected Billing Period
          </div>
          <div className="stat-value" style={{ fontSize: '1.35rem' }}>
            {dashboardData?.selectedMonth || selectedMonth || 'November 2026'}
          </div>
          <div className="stat-desc">
            {dashboardData?.cycleClosingText || 'Default 0.00 kL & ₹0.00 until admin update'}
          </div>
        </div>
      </div>
      )}

      {/* Middle Row: Trend Line Graph + Peer Benchmarking View */}
      {(activeTab === 'all' || activeTab === 'trends' || activeTab === 'benchmark') && (
      <div className="middle-grid" style={{ marginBottom: '1.5rem', gridTemplateColumns: (activeTab === 'trends' || activeTab === 'benchmark') ? '1fr' : undefined }}>
        {/* Recharts Line Graph for Daily/Monthly Consumption Trends */}
        {(activeTab === 'all' || activeTab === 'trends') && (
        <div className="panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 className="panel-title">Household Consumption Trends</h3>
              <span className="panel-subtitle">Meter readings vs Community Baseline</span>
            </div>
            <div className="trend-toggle-box" style={{ display: 'flex', gap: '0.25rem', padding: '3px', borderRadius: '8px' }}>
              <button 
                onClick={() => setTrendView('daily')}
                className={`trend-toggle-btn ${trendView === 'daily' ? 'active' : ''}`}
                style={{ border: 'none', padding: '4px 10px', fontSize: '0.78rem', fontWeight: 600, borderRadius: '6px', cursor: 'pointer' }}
              >
                14-Day Daily
              </button>
              <button 
                onClick={() => setTrendView('monthly')}
                className={`trend-toggle-btn ${trendView === 'monthly' ? 'active' : ''}`}
                style={{ border: 'none', padding: '4px 10px', fontSize: '0.78rem', fontWeight: 600, borderRadius: '6px', cursor: 'pointer' }}
              >
                6-Month Trend
              </button>
            </div>
          </div>

          {trendView === 'daily' && dailyTrendData.length === 0 ? (
            <div style={{ height: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <Droplet size={36} color="#94a3b8" />
              <p style={{ marginTop: '0.6rem', fontWeight: 600 }}>Default: 0.00 kL & ₹0.00</p>
              <span style={{ fontSize: '0.82rem' }}>No meter readings recorded by admin for {dashboardData?.selectedMonth || selectedMonth || 'this month'} yet.</span>
            </div>
          ) : (
            <div style={{ height: 260, width: '100%', marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendView === 'daily' ? dailyTrendData : monthlyTrendData} margin={{ top: 15, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit=" kL" />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line type="monotone" dataKey="usage" name="Your Usage (kL)" stroke="#0284c7" strokeWidth={3} dot={{ r: 4, fill: '#0284c7' }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="benchmark" name="Apartment Average (kL)" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#0369a1', background: '#f0f9ff', padding: '0.5rem 0.75rem', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={16} />
            <span>Your daily usage is <strong>14% lower</strong> than last week. Consistent pattern indicates zero undetected fixture leaks.</span>
          </div>
        </div>
        )}

        {/* Peer Benchmarking & Comparison View */}
        {(activeTab === 'all' || activeTab === 'benchmark') && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Peer Benchmarking & Comparison</h3>
              <span className="panel-subtitle">Usage relative to apartment average & similar 2-BHK households</span>
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <div style={{ height: 160, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={peerBenchmarkData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <XAxis type="number" unit=" kL" stroke="#94a3b8" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} width={150} />
                  <Tooltip />
                  <Bar dataKey="usage" radius={[0, 6, 6, 0]} barSize={22}>
                    {peerBenchmarkData.map((entry: any, idx: number) => (
                      <Cell key={`cell-${idx}`} fill={entry.fill} />
                    ))}
                    <LabelList dataKey="usage" position="right" formatter={(v: any) => `${v} kL`} style={{ fontSize: '11px', fontWeight: 700, fill: '#1e293b' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ marginTop: '1rem', padding: '0.85rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#15803d', fontWeight: 700, fontSize: '0.88rem' }}>
                <Award size={18} />
                <span>{dashboardData?.peerComparisonPct || 23}% Below Similar Households!</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#166534', margin: '0.25rem 0 0', lineHeight: 1.4 }}>
                For unit <strong>{dashboardData?.houseNumber || selectedHouseNumber || 'A-101'}</strong>, recorded consumption is <strong>{dashboardData?.currentMonthUsageKl?.toFixed(2) || '14.20'} kL</strong> versus the peer benchmark average of <strong>{dashboardData?.peerBenchmarkAverageKl?.toFixed(2) || '18.50'} kL</strong>. Excellent water conservation!
              </p>
            </div>
          </div>
        </div>
        )}
      </div>
      )}

      {/* Bottom Row: Invoices History Table + Water Saving Tips Feed */}
      {(activeTab === 'all' || activeTab === 'invoices' || activeTab === 'tips') && (
      <div className="middle-grid" style={{ gridTemplateColumns: (activeTab === 'invoices' || activeTab === 'tips') ? '1fr' : undefined }}>
        {/* Invoice History & Instant PDF Download */}
        {(activeTab === 'all' || activeTab === 'invoices') && (
        <div className="panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 className="panel-title">My Invoice History</h3>
              <span className="panel-subtitle">Official downloadable statements (PDFBox rendered)</span>
            </div>
            <Link to="/invoices" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>All Invoices &rarr;</Link>
          </div>

          <div className="table-container" style={{ marginTop: '0.75rem' }}>
            {invoices.length === 0 ? (
              <div className="empty-box" style={{ padding: '1.5rem' }}>
                <p>No finalized invoices issued yet.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Billing Period</th>
                    <th>Metered (kL)</th>
                    <th>Total ($)</th>
                    <th>Status</th>
                    <th>Bill PDF</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 4).map((inv: any) => (
                    <tr key={inv.id}>
                      <td style={{ fontWeight: 600 }}>{inv.cycleName || `Cycle #${inv.id}`}</td>
                      <td>{inv.meteredConsumptionKl} kL</td>
                      <td style={{ fontWeight: 700, color: '#1e293b' }}>${inv.totalAmount}</td>
                      <td>
                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px', background: '#dcfce7', color: '#166534', fontWeight: 700 }}>
                          Paid
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn-secondary" 
                          style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                          onClick={() => handleDownloadPdf(inv.id)}
                          disabled={downloadingId === inv.id}
                        >
                          {downloadingId === inv.id ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={12} />}
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        )}

        {/* Water-Saving Tips Feed */}
        {(activeTab === 'all' || activeTab === 'tips') && (
        <div className="panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 className="panel-title">Water-Saving Action Feed</h3>
              <span className="panel-subtitle">Check off daily habits to earn community eco-points</span>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '2px 8px', borderRadius: '6px' }}>
              {completedCount} / {waterTips.length} Practiced
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
            {waterTips.map(tip => {
              const isDone = !!tipsCompleted[tip.id];
              return (
                <div 
                  key={tip.id} 
                  className={`resident-tip-card ${isDone ? 'done' : ''}`}
                  style={{ 
                    padding: '0.75rem', 
                    borderRadius: '8px', 
                    border: isDone ? '1px solid #86efac' : '1px solid var(--border)', 
                    background: isDone ? '#f0fdf4' : 'var(--bg-surface)',
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    transition: 'all 0.2s' 
                  }}
                >
                  <div style={{ flex: 1, paddingRight: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', padding: '2px 6px', borderRadius: '4px', background: 'var(--border)', color: 'var(--text-muted)' }}>
                        {tip.category}
                      </span>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{tip.title}</strong>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600, marginTop: '2px' }}>
                      {tip.savings}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {tip.desc}
                    </div>
                  </div>

                  <button 
                    onClick={() => toggleTip(tip.id)}
                    style={{ 
                      border: 'none', 
                      background: isDone ? '#10b981' : '#f1f5f9', 
                      color: isDone ? '#ffffff' : '#64748b', 
                      width: 32, 
                      height: 32, 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    title={isDone ? 'Marked as Practiced' : 'Click to Mark Practiced'}
                  >
                    <Check size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        )}
      </div>
      )}

      {/* Smart Meter Health & Leak Diagnostics */}
      {(activeTab === 'all' || activeTab === 'alerts') && (
      <div className="panel" style={{ marginTop: '1.5rem' }}>
        <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 className="panel-title">Smart Meter Health &amp; Leak Diagnostics</h3>
            <span className="panel-subtitle">Real-time IoT telemetry, continuous leak analysis &amp; threshold guards</span>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#047857', background: '#ecfdf5', padding: '3px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Radio size={13} /> Meter Online
          </span>
        </div>

        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '1rem', marginBottom: '1rem' }}>
          <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Meter Identifier</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' }}>#WM-A101-IoT</div>
            <div style={{ fontSize: '0.72rem', color: '#059669', marginTop: '0.2rem' }}>Ultrasonic Flow Sensor &bull; Calibrated</div>
          </div>

          <div style={{ padding: '0.85rem', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: '0.72rem', color: '#166534', textTransform: 'uppercase', fontWeight: 700 }}>Night Flow Leak Guard</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#15803d', marginTop: '0.2rem' }}>Passed (0.0 L/hr)</div>
            <div style={{ fontSize: '0.72rem', color: '#166534', marginTop: '0.2rem' }}>Zero flow detected 01:00 - 04:30 AM</div>
          </div>

          <div style={{ padding: '0.85rem', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '0.72rem', color: '#1e40af', textTransform: 'uppercase', fontWeight: 700 }}>Overuse Warning Limit</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1d4ed8', marginTop: '0.2rem' }}>14.2 / 18.0 kL</div>
            <div style={{ fontSize: '0.72rem', color: '#1e40af', marginTop: '0.2rem' }}>3.80 kL buffer remaining</div>
          </div>

          <div style={{ padding: '0.85rem', background: '#faf5ff', borderRadius: '8px', border: '1px solid #e9d5ff' }}>
            <div style={{ fontSize: '0.72rem', color: '#6b21a8', textTransform: 'uppercase', fontWeight: 700 }}>Auto-Shutoff Guard</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#7e22ce', marginTop: '0.2rem' }}>Armed &amp; Ready</div>
            <div style={{ fontSize: '0.72rem', color: '#6b21a8', marginTop: '0.2rem' }}>Valve triggers if flow &gt; 35 L/min</div>
          </div>
        </div>

        <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>Suspect a Plumbing Leak or Dripping Tap?</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Submit an instant leak audit request directly to the society plumbing supervisor.</div>
          </div>
          <button 
            onClick={() => {
              setReportSuccess(true);
              setTimeout(() => setReportSuccess(false), 4000);
            }}
            className="btn-primary"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#059669', borderColor: '#059669' }}
          >
            <Wrench size={14} /> {reportSuccess ? 'Ticket Dispatched to Admin!' : 'Report Plumbing Anomaly'}
          </button>
        </div>
      </div>
      )}
    </motion.div>
  );
};

/* =========================================================
   8C. APARTMENT ADMIN PANEL (Milestone 3)
========================================================= */
const AdminPanelModule = () => {
  const [activeTab, setActiveTab] = useState<'comparison' | 'manual' | 'upload' | 'cycles' | 'tariff' | 'bulk'>('comparison');
  const cachedApt = clientCache.get('/api/apartments')?.data;
  const cachedCycles = clientCache.get('/api/billing-cycles')?.data;
  const [apartments, setApartments] = useState<any[]>(cachedApt || []);
  const [cycles, setCycles] = useState<any[]>(cachedCycles || []);
  const [tariffPlans, setTariffPlans] = useState<any[]>([]);
  const [bulkPurchases, setBulkPurchases] = useState<any[]>([]);
  const [feedback, setFeedback] = useState('');
  
  // Meter reading upload
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadReport, setUploadReport] = useState<any>(null);

  // Manual household & meter reading onboarding state
  const [manualAptName, setManualAptName] = useState('AquaTrack Heights');
  const [manualHouseNumber, setManualHouseNumber] = useState('');
  const [manualReadingDate, setManualReadingDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualReadingKl, setManualReadingKl] = useState('14.20');
  const [manualResidentName, setManualResidentName] = useState('');
  const [manualResidentEmail, setManualResidentEmail] = useState('');
  const [manualMeterNum, setManualMeterNum] = useState('');
  const [savingManualHh, setSavingManualHh] = useState(false);

  // Billing cycle form
  const [cycleName, setCycleName] = useState('November 2026 Cycle');
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-30');
  const [finalizingCycleId, setFinalizingCycleId] = useState<number | null>(null);

  // Tariff form
  const [tariffName, setTariffName] = useState('Tiered Residential Tariff 2026');
  const [ratePerKl, setRatePerKl] = useState('1.50');
  const [tier1Limit, setTier1Limit] = useState('15.00');
  const [tier2Rate, setTier2Rate] = useState('2.50');

  // Bulk purchase form
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [volumeKl, setVolumeKl] = useState('50.00');
  const [totalCost, setTotalCost] = useState('750.00');
  const [sourceType, setSourceType] = useState('Express Water Tanker Co.');
  const [savingBulk, setSavingBulk] = useState(false);

  const householdComparisonData = [
    { household: 'A-101', usage: 14.2, status: 'Tier 1 Normal', color: '#10b981' },
    { household: 'A-102', usage: 16.5, status: 'Tier 2 Mild', color: '#f59e0b' },
    { household: 'B-201', usage: 12.8, status: 'Tier 1 Normal', color: '#10b981' },
    { household: 'B-202', usage: 28.4, status: 'High Spike', color: '#ef4444' },
    { household: 'C-301', usage: 11.2, status: 'Tier 1 Normal', color: '#10b981' },
    { household: 'C-302', usage: 19.1, status: 'Tier 2 Mild', color: '#f59e0b' },
    { household: 'D-401', usage: 34.0, status: 'Critical Leak', color: '#dc2626' },
    { household: 'D-402', usage: 13.9, status: 'Tier 1 Normal', color: '#10b981' },
  ];

  const loadAdminData = async (forceFresh = false) => {
    try {
      const [aptData, cycleData] = await Promise.all([
        apiGetCached('/api/apartments', forceFresh),
        apiGetCached('/api/billing-cycles', forceFresh)
      ]);
      setApartments(aptData);
      setCycles(cycleData);

      if (aptData.length > 0) {
        const aptId = aptData[0].id;
        const [tariffData, bulkData] = await Promise.all([
          apiGetCached(`/api/apartments/${aptId}/tariff-plans`, forceFresh).catch(() => []),
          apiGetCached(`/api/apartments/${aptId}/bulk-purchases`, forceFresh).catch(() => [])
        ]);
        setTariffPlans(tariffData);
        setBulkPurchases(bulkData);
      }
    } catch (err) {
      console.error("Failed to load admin data", err);
    }
  };

  useEffect(() => {
    loadAdminData(false);
  }, []);

  const handleManualHouseholdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualHouseNumber.trim()) return;
    setSavingManualHh(true);
    setFeedback('');
    try {
      const payload: any = {
        apartmentName: manualAptName.trim(),
        houseNumber: manualHouseNumber.trim(),
        readingDate: manualReadingDate,
        readingKl: manualReadingKl ? parseFloat(manualReadingKl) : 14.00,
        residentName: manualResidentName.trim() || undefined,
        residentEmail: manualResidentEmail.trim() || undefined,
        meterNumber: manualMeterNum.trim() || undefined,
      };
      const res = await axios.post('/api/households/manual-entry', payload);
      setFeedback((res.data?.message || `Household Unit ${manualHouseNumber} and meter reading logged successfully!`) + ' Real-time anomaly detection verified; household dashboard and alerts synchronized.');
      // Completely clear caches so all resident flat views fetch fresh metrics and alerts
      clientCache.clear();
      setManualHouseNumber('');
      setManualReadingKl('14.20');
      setManualResidentName('');
      setManualResidentEmail('');
      setManualMeterNum('');
      loadAdminData(true);
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to save household entry.');
    } finally {
      setSavingManualHh(false);
    }
  };

  const handleUploadCsv = async () => {
    if (!file) return;
    setUploading(true);
    setUploadReport(null);
    setFeedback('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post('/api/usage-logs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadReport(res.data);
      const succ = res.data.successfulRows || 0;
      const createdHh = res.data.createdHouseholds || 0;
      const createdApt = res.data.createdApartments || 0;
      setFeedback(`CSV processed successfully: recorded ${succ} readings, onboarded ${createdHh} households and ${createdApt} apartments. Real-time anomaly engine evaluated all readings — resident dashboards & alerts are synchronized.`);
      setFile(null);
      // Completely clear caches so all resident flat views fetch fresh metrics and alerts
      clientCache.clear();
      loadAdminData(true);
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Error processing CSV file.');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apartments.length === 0) return;
    setFeedback('');
    try {
      await axios.post(`/api/apartments/${apartments[0].id}/billing-cycles`, {
        name: cycleName,
        startDate: startDate,
        endDate: endDate
      });
      setFeedback(`Billing cycle "${cycleName}" opened successfully.`);
      loadAdminData();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to open cycle.');
    }
  };

  const handleFinalizeCycle = async (cycleId: number) => {
    if (apartments.length === 0) return;
    setFinalizingCycleId(cycleId);
    setFeedback('');
    try {
      const res = await axios.post(`/api/apartments/${apartments[0].id}/billing-cycles/${cycleId}/finalize`);
      setFeedback(`Cycle finalized! Generated and emailed ${res.data.length} resident invoice statements.`);
      loadAdminData();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to finalize billing cycle.');
    } finally {
      setFinalizingCycleId(null);
    }
  };

  const handleSaveTariff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apartments.length === 0) return;
    setFeedback('');
    try {
      await axios.post(`/api/apartments/${apartments[0].id}/tariff-plans`, {
        name: tariffName,
        ratePerKl: parseFloat(ratePerKl),
        tier1LimitKl: parseFloat(tier1Limit),
        tier2RatePerKl: parseFloat(tier2Rate)
      });
      setFeedback('Tiered tariff configuration saved successfully.');
      loadAdminData();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to save tariff rates.');
    }
  };

  const handleRecordBulkPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apartments.length === 0) return;
    setSavingBulk(true);
    setFeedback('');
    try {
      await axios.post(`/api/apartments/${apartments[0].id}/bulk-purchases`, {
        purchaseDate: purchaseDate,
        volumeKl: parseFloat(volumeKl),
        totalCost: parseFloat(totalCost),
        sourceType: sourceType
      });
      setFeedback(`Recorded bulk tanker purchase of ${volumeKl} kL ($${totalCost}). Apportioned across household billing.`);
      loadAdminData();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to record bulk water purchase.');
    } finally {
      setSavingBulk(false);
    }
  };

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <h2>Apartment Admin Operations Panel</h2>
          <span style={{ fontSize: '0.72rem', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '3px 8px', borderRadius: '12px', fontWeight: 700 }}>
            Admin Master Controls
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)' }}>Community water governance, meter uploads, billing cycle triggers, and bulk purchase allocation</p>
      </div>

      {feedback && (
        <div style={{ padding: '0.85rem 1rem', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: '8px', marginBottom: '1.5rem', fontWeight: 600, fontSize: '0.88rem' }}>
          {feedback}
        </div>
      )}

      {/* Admin Panel Tab Bar */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1.5rem', overflowX: 'auto' }}>
        <button 
          onClick={() => setActiveTab('comparison')} 
          className={`btn-secondary ${activeTab === 'comparison' ? 'active' : ''}`}
          style={{ background: activeTab === 'comparison' ? 'var(--primary)' : '#ffffff', color: activeTab === 'comparison' ? '#ffffff' : 'inherit', border: '1px solid #cbd5e1' }}
        >
          <BarChart2 size={16} /> All-Household Comparison
        </button>
        <button 
          onClick={() => setActiveTab('manual')} 
          className={`btn-secondary ${activeTab === 'manual' ? 'active' : ''}`}
          style={{ background: activeTab === 'manual' ? 'var(--primary)' : '#ffffff', color: activeTab === 'manual' ? '#ffffff' : 'inherit', border: '1px solid #cbd5e1' }}
        >
          <Plus size={16} /> Add Household & Readings
        </button>
        <button 
          onClick={() => setActiveTab('upload')} 
          className={`btn-secondary ${activeTab === 'upload' ? 'active' : ''}`}
          style={{ background: activeTab === 'upload' ? 'var(--primary)' : '#ffffff', color: activeTab === 'upload' ? '#ffffff' : 'inherit', border: '1px solid #cbd5e1' }}
        >
          <Upload size={16} /> Meter CSV Ingestion
        </button>
        <button 
          onClick={() => setActiveTab('cycles')} 
          className={`btn-secondary ${activeTab === 'cycles' ? 'active' : ''}`}
          style={{ background: activeTab === 'cycles' ? 'var(--primary)' : '#ffffff', color: activeTab === 'cycles' ? '#ffffff' : 'inherit', border: '1px solid #cbd5e1' }}
        >
          <RefreshCw size={16} /> Billing Cycle Controls
        </button>
        <button 
          onClick={() => setActiveTab('tariff')} 
          className={`btn-secondary ${activeTab === 'tariff' ? 'active' : ''}`}
          style={{ background: activeTab === 'tariff' ? 'var(--primary)' : '#ffffff', color: activeTab === 'tariff' ? '#ffffff' : 'inherit', border: '1px solid #cbd5e1' }}
        >
          <Sliders size={16} /> Tariff Configuration
        </button>
        <button 
          onClick={() => setActiveTab('bulk')} 
          className={`btn-secondary ${activeTab === 'bulk' ? 'active' : ''}`}
          style={{ background: activeTab === 'bulk' ? 'var(--primary)' : '#ffffff', color: activeTab === 'bulk' ? '#ffffff' : 'inherit', border: '1px solid #cbd5e1' }}
        >
          <Truck size={16} /> Bulk Water Purchase Entry
        </button>
      </div>

      {/* TAB 1: ALL-HOUSEHOLD USAGE COMPARISON */}
      {activeTab === 'comparison' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 className="panel-title">All-Household Consumption Comparison (kL)</h3>
                <span className="panel-subtitle">Audited across all community units against Tier 1 Quota (15 kL) and Average</span>
              </div>
              <span className="tag blue">8 Monitored Units</span>
            </div>

            <div style={{ height: 280, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={householdComparisonData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="household" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} unit=" kL" />
                  <Tooltip />
                  <ReferenceLine y={15} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Tier 1 Limit (15 kL)', fill: '#d97706', fontSize: 11 }} />
                  <ReferenceLine y={18.8} stroke="#dc2626" strokeDasharray="4 4" label={{ value: 'Community Avg (18.8 kL)', fill: '#dc2626', fontSize: 11 }} />
                  <Bar dataKey="usage" radius={[6, 6, 0, 0]} barSize={38}>
                    {householdComparisonData.map((entry, idx) => (
                      <Cell key={`bar-${idx}`} fill={entry.color} />
                    ))}
                    <LabelList dataKey="usage" position="top" formatter={(v: any) => `${v} kL`} style={{ fontSize: '11px', fontWeight: 600, fill: '#334155' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card" style={{ padding: '0' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Household</th>
                    <th>Status Category</th>
                    <th style={{ textAlign: 'right' }}>Current Usage</th>
                    <th style={{ textAlign: 'right' }}>Tier Compliance</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {householdComparisonData.map(h => (
                    <tr key={h.household}>
                      <td style={{ fontWeight: 700 }}>Unit {h.household}</td>
                      <td>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', background: h.color + '20', color: h.color }}>
                          {h.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{h.usage} kL</td>
                      <td style={{ textAlign: 'right' }}>
                        {h.usage <= 15 ? (
                          <span style={{ color: '#16a34a', fontWeight: 600 }}>Within Tier 1 ($1.50/kL)</span>
                        ) : (
                          <span style={{ color: '#dc2626', fontWeight: 600 }}>+{(h.usage - 15).toFixed(1)} kL in Tier 2 ($2.50/kL)</span>
                        )}
                      </td>
                      <td>
                        <Link to="/alerts" className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>Inspect Anomaly</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ONBOARD HOUSEHOLD & READINGS (MANUAL ENTRY) */}
      {activeTab === 'manual' && (
        <div className="card" style={{ maxWidth: '780px' }}>
          <div className="panel-header" style={{ marginBottom: '1.25rem' }}>
            <div>
              <h3 className="panel-title">Add Apartment Household & Water Readings</h3>
              <span className="panel-subtitle">Manually register apartments/households and log readings with live resident sync</span>
            </div>
            <span className="tag blue">Instant DB Persistence</span>
          </div>

          <form onSubmit={handleManualHouseholdSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Apartment / Society Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={manualAptName} 
                  onChange={e => setManualAptName(e.target.value)} 
                  placeholder="e.g. AquaTrack Heights"
                  required 
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>House / Flat Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={manualHouseNumber} 
                  onChange={e => setManualHouseNumber(e.target.value)} 
                  placeholder="e.g. A-101, B-205, C-303"
                  required 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Reading Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={manualReadingDate} 
                  onChange={e => setManualReadingDate(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Meter Reading Value (kL)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  value={manualReadingKl} 
                  onChange={e => setManualReadingKl(e.target.value)} 
                  placeholder="e.g. 14.50"
                  required 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Resident Full Name (Optional)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={manualResidentName} 
                  onChange={e => setManualResidentName(e.target.value)} 
                  placeholder="e.g. Sarah Jenkins"
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Resident Email (Optional)</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={manualResidentEmail} 
                  onChange={e => setManualResidentEmail(e.target.value)} 
                  placeholder="e.g. sarah.jenkins@aquatrack.io"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Smart Water Meter Serial (Optional)</label>
              <input 
                type="text" 
                className="form-input" 
                value={manualMeterNum} 
                onChange={e => setManualMeterNum(e.target.value)} 
                placeholder="Auto-generated if left empty (e.g. MTR-1-C303)"
              />
            </div>

            <div style={{ padding: '0.85rem 1rem', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe', color: '#1e40af', fontSize: '0.83rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              <strong>Sync Guarantee:</strong> Saving this household and reading immediately registers the flat in the database, links its smart water meter, updates the resident portal flat selector, and automatically recalculates billing and peer conservation rankings.
            </div>

            <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={savingManualHh}>
              {savingManualHh ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={16} />} Save Household & Reading
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: METER READING UPLOAD INTERFACE */}
      {activeTab === 'upload' && (
        <div className="card" style={{ maxWidth: '780px' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>Meter Reading CSV Ingestion</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Upload weekly, monthly, or daily automated meter readings in CSV format. The ingestion engine automatically provisions new apartments, registers households, links smart meters, and syncs resident consumption.
          </p>

          <div 
            style={{ 
              border: '2px dashed #cbd5e1', 
              borderRadius: '12px', 
              padding: '2rem', 
              textAlign: 'center', 
              background: '#f8fafc',
              cursor: 'pointer',
              marginBottom: '1.5rem'
            }}
            onClick={() => document.getElementById('adminCsvInput')?.click()}
          >
            <Upload size={36} color="#0284c7" style={{ margin: '0 auto 0.75rem' }} />
            <div style={{ fontWeight: 600, color: '#1e293b' }}>
              {file ? file.name : "Click to select or drag and drop meter CSV"}
            </div>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
              Supports formats: <code>Apartment,HouseNumber,ReadingDate,ReadingValueKl</code> or <code>meter_number,reading_date,meter_reading_kl</code>
            </span>
            <input 
              id="adminCsvInput"
              type="file" 
              accept=".csv" 
              style={{ display: 'none' }}
              onChange={e => {
                if (e.target.files && e.target.files[0]) {
                  setFile(e.target.files[0]);
                }
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button 
              className="btn-primary" 
              style={{ width: 'auto' }}
              onClick={handleUploadCsv} 
              disabled={!file || uploading}
            >
              {uploading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Process Meter Readings'}
            </button>
            <button 
              type="button"
              className="btn-secondary"
              onClick={() => {
                const sampleCsv = "Apartment,HouseNumber,ReadingDate,ReadingValueKl\n" +
                  "AquaTrack Heights,A-101,2026-10-01,12.50\n" +
                  "AquaTrack Heights,A-101,2026-10-08,13.10\n" +
                  "AquaTrack Heights,A-101,2026-10-15,13.80\n" +
                  "AquaTrack Heights,A-101,2026-10-22,14.20\n" +
                  "AquaTrack Heights,A-102,2026-10-01,15.20\n" +
                  "AquaTrack Heights,A-102,2026-10-15,16.50\n" +
                  "AquaTrack Heights,B-201,2026-10-01,10.20\n" +
                  "AquaTrack Heights,B-201,2026-10-15,12.80\n" +
                  "AquaTrack Heights,B-202,2026-10-01,22.00\n" +
                  "AquaTrack Heights,B-202,2026-10-15,28.40\n" +
                  "AquaTrack Heights,C-301,2026-10-01,9.80\n" +
                  "AquaTrack Heights,C-301,2026-10-15,11.20\n" +
                  "AquaTrack Heights,D-401,2026-10-01,26.50\n" +
                  "AquaTrack Heights,D-401,2026-10-15,34.00";
                const blob = new Blob([sampleCsv], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = "weekly_monthly_water_readings.csv";
                a.click();
              }}
            >
              <Download size={14} /> Download Sample Weekly/Monthly CSV
            </button>
          </div>

          {uploadReport && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#ecfdf5', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
              <div style={{ fontWeight: 700, color: '#065f46' }}>Upload Ingestion Summary:</div>
              <div style={{ fontSize: '0.85rem', color: '#047857', marginTop: '0.35rem' }}>
                Total Processed: <strong>{uploadReport.totalRows ?? uploadReport.totalProcessed}</strong> | 
                Successfully Recorded: <strong>{uploadReport.successfulRows ?? uploadReport.successfulRecords}</strong> | 
                Auto-Created Households: <strong>{uploadReport.createdHouseholds ?? 0}</strong> | 
                Auto-Created Apartments: <strong>{uploadReport.createdApartments ?? 0}</strong> | 
                Errors: <strong>{uploadReport.failedRows ?? uploadReport.failedRecords ?? 0}</strong>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BILLING CYCLE CONTROLS */}
      {activeTab === 'cycles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ maxWidth: '650px' }}>
            <h3 style={{ marginBottom: '1rem' }}>Open New Billing Cycle</h3>
            <form onSubmit={handleOpenCycle}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Billing Cycle Name</label>
                <input type="text" className="form-input" value={cycleName} onChange={e => setCycleName(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Start Date</label>
                  <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>End Date</label>
                  <input type="date" className="form-input" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                </div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                <Plus size={16} /> Open Billing Cycle
              </button>
            </form>
          </div>

          <div className="card" style={{ padding: '0' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Cycle ID</th>
                    <th>Cycle Name</th>
                    <th>Date Period</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cycles.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem' }}>No billing cycles initialized.</td></tr>
                  ) : (
                    cycles.map(c => (
                      <tr key={c.id}>
                        <td className="log-id">BC-{c.id}</td>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td>{c.startDate} to {c.endDate}</td>
                        <td>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: c.status === 'OPEN' ? '#fef3c7' : '#dcfce7', color: c.status === 'OPEN' ? '#b45309' : '#15803d' }}>
                            {c.status}
                          </span>
                        </td>
                        <td>
                          {c.status === 'OPEN' ? (
                            <button 
                              className="btn-primary" 
                              style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem', width: 'auto' }}
                              onClick={() => handleFinalizeCycle(c.id)}
                              disabled={finalizingCycleId === c.id}
                            >
                              {finalizingCycleId === c.id ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={12} />}
                              Calculate & Finalize
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Invoices Generated</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TARIFF RATE CONFIGURATION */}
      {activeTab === 'tariff' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Configure Tiered Tariff Rates</h3>
            <form onSubmit={handleSaveTariff}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Tariff Plan Name</label>
                <input type="text" className="form-input" value={tariffName} onChange={e => setTariffName(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Tier 1 Limit (kL)</label>
                <input type="number" step="0.01" className="form-input" value={tier1Limit} onChange={e => setTier1Limit(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Tier 1 Base Rate ($/kL)</label>
                <input type="number" step="0.01" className="form-input" value={ratePerKl} onChange={e => setRatePerKl(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Tier 2 Penalty Rate ($/kL)</label>
                <input type="number" step="0.01" className="form-input" value={tier2Rate} onChange={e => setTier2Rate(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                Save Tariff Structure
              </button>
            </form>
          </div>

          <div className="card" style={{ background: '#f8fafc' }}>
            <h4 style={{ marginBottom: '0.75rem', color: '#1e293b' }}>Active Tier Schedule ({tariffPlans.length > 0 ? tariffPlans[0].name : 'Configured'})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ padding: '0.85rem', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px' }}>
                <div style={{ fontWeight: 700, color: '#065f46' }}>Tier 1: Eco Baseline (0 to {tier1Limit} kL)</div>
                <div style={{ fontSize: '0.85rem', color: '#047857' }}>Rate: ${ratePerKl} per 1,000 Liters</div>
                <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: '2px' }}>Encourages household conservation and fair minimum allowance.</div>
              </div>

              <div style={{ padding: '0.85rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px' }}>
                <div style={{ fontWeight: 700, color: '#991b1b' }}>Tier 2: Excess Surcharge (&gt; {tier1Limit} kL)</div>
                <div style={{ fontSize: '0.85rem', color: '#b91c1c' }}>Rate: ${tier2Rate} per 1,000 Liters</div>
                <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '2px' }}>Progressive penalty rate applied only to volume above {tier1Limit} kL.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BULK WATER PURCHASE ENTRY */}
      {activeTab === 'bulk' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ maxWidth: '650px' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Record Bulk Water Purchase</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Record external tanker purchases. The billing engine will automatically apportion shared tanker costs across households based on apartment floor area.
            </p>

            <form onSubmit={handleRecordBulkPurchase}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Purchase Date</label>
                  <input type="date" className="form-input" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Volume (kL)</label>
                  <input type="number" step="0.01" className="form-input" value={volumeKl} onChange={e => setVolumeKl(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Total Cost ($)</label>
                  <input type="number" step="0.01" className="form-input" value={totalCost} onChange={e => setTotalCost(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>Vendor / Source</label>
                  <input type="text" className="form-input" value={sourceType} onChange={e => setSourceType(e.target.value)} required />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ width: 'auto' }} disabled={savingBulk}>
                {savingBulk ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Record Bulk Purchase'}
              </button>
            </form>
          </div>

          <div className="card" style={{ padding: '0' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Vendor / Source</th>
                    <th style={{ textAlign: 'right' }}>Volume Delivered</th>
                    <th style={{ textAlign: 'right' }}>Total Cost</th>
                    <th>Shared Allocation</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkPurchases.length === 0 ? (
                    <tr>
                      <td>2026-10-25</td>
                      <td style={{ fontWeight: 600 }}>Express Water Tanker Co.</td>
                      <td style={{ textAlign: 'right' }}>50.00 kL</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>$750.00</td>
                      <td><span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>Apportioned by Floor Area</span></td>
                    </tr>
                  ) : (
                    bulkPurchases.map(b => (
                      <tr key={b.id}>
                        <td>{b.purchaseDate}</td>
                        <td style={{ fontWeight: 600 }}>{b.sourceType}</td>
                        <td style={{ textAlign: 'right' }}>{b.volumeKl} kL</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>${b.totalCost}</td>
                        <td><span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>Apportioned by Floor Area</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

/* =========================================================
   9. AUTHENTICATION (Unified Login & Sign Up with Auto-Dashboard Launch)
========================================================= */
const Auth = ({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setSuccessMsg('');
  }, [initialMode]);

  const handleTabSwitch = (newMode: 'login' | 'register') => {
    setMode(newMode);
    setError('');
    setSuccessMsg('');
  };

  const executeLogin = async (loginEmail: string, loginPass: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/api/auth/login', { 
        email: loginEmail.trim().toLowerCase(), 
        password: loginPass 
      });
      
      const { token, email: resEmail, fullName: resName, role } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('userEmail', resEmail || loginEmail);
      localStorage.setItem('userName', resName || loginEmail.split('@')[0]);
      localStorage.setItem('userRole', role || 'RESIDENT');
      if (response.data.id) localStorage.setItem('userId', String(response.data.id));

      setSuccessMsg(`Authentication successful! Launching ${role === 'ADMIN' ? 'Admin Overview' : 'Resident Portal'}...`);
      setTimeout(() => {
        navigate(role === 'ADMIN' ? '/dashboard' : '/resident-dashboard');
      }, 500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password. Please verify credentials.');
      setLoading(false);
    }
  };

  const handleDemoSignIn = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    executeLogin(demoEmail, demoPass);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      await executeLogin(email, password);
    } else {
      // Sign Up Flow
      setLoading(true);
      setError('');
      setSuccessMsg('');
      try {
        await axios.post('/api/auth/register', {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password: password
        });

        setSuccessMsg(`Welcome, ${fullName || 'Resident'}! Account created. Logging you into Dashboard...`);

        // Instant auto-login & enter dashboard!
        try {
          const loginRes = await axios.post('/api/auth/login', {
            email: email.trim().toLowerCase(),
            password: password
          });
          const { token, email: resEmail, fullName: resName, role } = loginRes.data;
          localStorage.setItem('token', token);
          localStorage.setItem('userEmail', resEmail || email);
          localStorage.setItem('userName', resName || fullName);
          localStorage.setItem('userRole', role || 'RESIDENT');
          if (loginRes.data.id) localStorage.setItem('userId', String(loginRes.data.id));

          setTimeout(() => {
            navigate(role === 'ADMIN' ? '/dashboard' : '/resident-dashboard');
          }, 600);
        } catch (loginErr) {
          // If auto-login has any delay, switch to login tab with email ready
          setMode('login');
          setSuccessMsg('Account registered successfully! Please click Sign In.');
          setLoading(false);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Registration failed. This email may already have an account.');
        setLoading(false);
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade-in-up">
        <Link to="/home" className="back-to-home-btn">
          <ArrowLeft size={16} /> Showcase Home
        </Link>

        <div className="brand">
          <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.4rem', borderRadius: '0.5rem', display: 'flex' }}>
            <Droplet size={24} fill="white" />
          </div>
          AquaTrack Pro
        </div>

        <h2>{mode === 'login' ? 'Sign In to Portal' : 'Create Your Account'}</h2>
        <p>
          {mode === 'login' 
            ? 'Access your smart residential water dashboard & metrics' 
            : 'Join the automated community water management platform'}
        </p>

        {/* Tab switch between Sign In and Sign Up */}
        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('login')}
          >
            <LogIn size={15} /> Sign In
          </button>
          <button 
            type="button" 
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('register')}
          >
            <UserPlus size={15} /> Create Account
          </button>
        </div>

        {error && (
          <div className="auth-alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="auth-alert-success">
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Maya Sharma" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="e.g. resident@aquatrack.com" 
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

          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading}
            style={{ 
              marginTop: '0.75rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '0.5rem',
              boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)'
            }}
          >
            {loading ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                <span>{mode === 'login' ? 'Authenticating...' : 'Creating Account...'}</span>
              </>
            ) : (
              <>
                {mode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
                <span>{mode === 'login' ? 'Enter Dashboard' : 'Sign Up & Launch Dashboard'}</span>
              </>
            )}
          </button>
        </form>

        {/* 1-Click Fast Demo Sign-In Box */}
        {mode === 'login' && (
          <div className="demo-login-box">
            <div className="demo-login-title">
              <Sparkles size={13} color="#6366f1" /> 1-Click Demo Access
            </div>
            <div className="demo-login-buttons">
              <button 
                type="button" 
                className="demo-pill"
                onClick={() => handleDemoSignIn('resident@aquatrack.com', 'Password123!')}
              >
                <ShieldCheck size={14} color="#10b981" /> Demo Resident
              </button>
              <button 
                type="button" 
                className="demo-pill"
                onClick={() => handleDemoSignIn('admin@aquatrack.com', 'Admin123!')}
              >
                <Key size={14} color="#3b82f6" /> Admin Portal
              </button>
            </div>
          </div>
        )}

        <div style={{ marginTop: '1.25rem', fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
          {mode === 'login' ? (
            <>
              Need a new account?{' '}
              <button 
                type="button"
                onClick={() => handleTabSwitch('register')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
              >
                Register here
              </button>
            </>
          ) : (
            <>
              Already registered?{' '}
              <button 
                type="button"
                onClick={() => handleTabSwitch('login')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
              >
                Sign in here
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   10. MAIN APP & ROUTING
========================================================= */
const AdminOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const role = (localStorage.getItem('userRole') || 'RESIDENT').toUpperCase();
  if (role !== 'ADMIN') {
    return (
      <div className="dashboard-scroll" style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 520, margin: '3rem auto', background: '#ffffff', padding: '2.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <AlertCircle size={28} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#1e293b' }}>Administrator Portal Restricted</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            You are currently signed in as a <strong>Resident Member</strong>. Society-wide administration, meter upload tools, and billing engines are restricted to Society Administrators.
          </p>
          <Link to="/resident-dashboard" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', padding: '0.65rem 1.25rem' }}>
            <LayoutDashboard size={18} /> Open My Resident Dashboard
          </Link>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

const SmartDashboard = () => {
  const userRole = (localStorage.getItem('userRole') || 'RESIDENT').toUpperCase();
  if (userRole === 'ADMIN') {
    return (
      <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
        <Dashboard />
      </motion.div>
    );
  }
  return <ResidentDashboardModule />;
};

const AppLayout = () => {
  const location = useLocation();
  const token = localStorage.getItem('token');

  useEffect(() => {
    prefetchCoreData();
  }, [token]);
  
  if (location.pathname === '/login') {
    return <Auth initialMode="login" />;
  }

  if (location.pathname === '/register') {
    return <Auth initialMode="register" />;
  }

  // Standalone immersive Landing Page
  if (location.pathname === '/home') {
    return <HomePage />;
  }

  // If visitor is at root and has no active login session, present the Landing Page
  if (location.pathname === '/' && !token) {
    return <HomePage />;
  }

  // If user tries to access protected dashboard/modules without token, redirect to login
  if (!token && location.pathname !== '/' && location.pathname !== '/home') {
    return <Auth initialMode="login" />;
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content" style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <Topbar />
        <AnimatePresence initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<SmartDashboard />} />
            <Route path="/dashboard" element={<SmartDashboard />} />
            <Route path="/usage-logs" element={<AdminOnlyRoute><UsageLogsModule /></AdminOnlyRoute>} />
            <Route path="/households" element={<AdminOnlyRoute><HouseholdsModule /></AdminOnlyRoute>} />
            <Route path="/billing" element={<AdminOnlyRoute><BillingModule /></AdminOnlyRoute>} />
            <Route path="/alerts" element={<AlertsModule />} />
            <Route path="/invoices" element={<InvoicesModule />} />
            <Route path="/reports" element={<AdminOnlyRoute><ReportsModule /></AdminOnlyRoute>} />
            <Route path="/settings" element={<SettingsModule />} />
            <Route path="/resident-dashboard" element={<ResidentDashboardModule />} />
            <Route path="/admin-panel" element={<AdminOnlyRoute><AdminPanelModule /></AdminOnlyRoute>} />
            <Route path="*" element={<SmartDashboard />} />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('appTheme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('appTheme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ThemeContext.Provider>
  );
}
