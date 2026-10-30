import React, { useState, useEffect } from 'react';
import { BrowserRouter, Link, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, CartesianGrid, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { 
  Droplet, LayoutDashboard, FileText, Home, RefreshCw, Bell, 
  FileBox, BarChart2, Settings, Loader2, LogOut, Download, Plus, CheckCircle, Sparkles,
  LogIn, UserPlus, ArrowLeft, ShieldCheck, CheckCircle2, AlertCircle, Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';
import HomePage from './HomePage';

// Automatically attach Bearer token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Page Transition Variants
const pageVariants: any = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.2, ease: "easeIn" } }
};

const Sidebar = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path ? "nav-item active" : "nav-item";
  const userRole = localStorage.getItem('userRole') || 'RESIDENT';
  const userName = localStorage.getItem('userName') || localStorage.getItem('userEmail') || 'Resident';

  return (
    <div className="sidebar">
      <div className="brand">
        <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.25rem', borderRadius: '0.25rem', display: 'flex' }}>
          <Droplet size={20} fill="white" />
        </div>
        AquaTrack Pro
      </div>

      <div style={{ padding: '0.75rem 1rem', margin: '0 1rem 0.5rem', background: 'rgba(255,255,255,0.7)', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.04em' }}>Active Session</div>
        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userName}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
          <span style={{ fontSize: '0.68rem', padding: '2px 6px', background: userRole === 'ADMIN' ? '#eff6ff' : '#ecfdf5', color: userRole === 'ADMIN' ? '#2563eb' : '#059669', borderRadius: '4px', fontWeight: 700 }}>
            {userRole}
          </span>
        </div>
      </div>

      <div className="nav-menu">
        <Link to="/home" className={isActive("/home")}>
          <Sparkles size={18} /> Home Showcase
        </Link>
        <Link to="/dashboard" className={isActive("/") || isActive("/dashboard")}>
          <LayoutDashboard size={18} /> Overview
        </Link>
        <Link to="/usage-logs" className={isActive("/usage-logs")}>
          <FileText size={18} /> Usage Logs
        </Link>
        <Link to="/households" className={isActive("/households")}>
          <Home size={18} /> Households
        </Link>
        <Link to="/billing" className={isActive("/billing")}>
          <RefreshCw size={18} /> Billing Engine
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
        <Link to="/settings" className={isActive("/settings")} style={{ marginTop: '1rem' }}>
          <Settings size={18} /> Settings
        </Link>
        <button 
          className="nav-item logout" 
          style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
          onClick={() => {
            localStorage.clear();
            window.location.href = '/login';
          }}
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};

const Topbar = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path ? "topbar-link active" : "topbar-link";

  const [initials, setInitials] = useState('AQ');
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');
  
  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    const name = localStorage.getItem('userName');
    const role = localStorage.getItem('userRole');
    if (name) {
      setUserName(name);
      setInitials(name.charAt(0).toUpperCase());
    } else if (email) {
      setUserName(email.split('@')[0]);
      setInitials(email.charAt(0).toUpperCase());
    }
    if (role) setUserRole(role);
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-nav">
        <Link to="/home" className={isActive("/home")}>Showcase</Link>
        <Link to="/dashboard" className={isActive("/") || isActive("/dashboard")}>Dashboard</Link>
        <Link to="/usage-logs" className={isActive("/usage-logs")}>Usage Logs</Link>
        <Link to="/households" className={isActive("/households")}>Households</Link>
        <Link to="/billing" className={isActive("/billing")}>Billing</Link>
        <Link to="/alerts" className={isActive("/alerts")}>Alerts</Link>
        <Link to="/invoices" className={isActive("/invoices")}>Invoices</Link>
        <Link to="/reports" className={isActive("/reports")}>Reports</Link>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>{userName || 'Logged in'}</div>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 6px', background: userRole === 'ADMIN' ? '#dbeafe' : '#dcfce7', color: userRole === 'ADMIN' ? '#1e40af' : '#166534', borderRadius: '4px' }}>
            {userRole || 'RESIDENT'}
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
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  const fetchLogs = () => {
    setLoadingLogs(true);
    axios.get('/api/usage-logs')
      .then(res => {
        setLogs(res.data);
        setLoadingLogs(false);
      })
      .catch(err => {
        console.error("Failed to load usage logs", err);
        setLoadingLogs(false);
      });
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setReport(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/api/usage-logs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setReport(response.data);
      // Immediately refresh live logs table from DB
      fetchLogs();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload CSV file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Usage Logs & Ingestion</h2>
          <p style={{ color: 'var(--text-muted)' }}>Bulk import smart meter readings and audit real consumption logs</p>
        </div>
        <button className="btn-secondary" onClick={fetchLogs}>
          <RefreshCw size={16} /> Refresh Logs
        </button>
      </div>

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

        {error && <div style={{ color: 'white', backgroundColor: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginTop: '1rem' }}>{error}</div>}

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
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Real rows persisted in PostgreSQL</p>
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
  const [households, setHouseholds] = useState<any[]>([]);
  const [apartments, setApartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState<string>('');
  const [houseNumber, setHouseNumber] = useState('');
  const [newAptName, setNewAptName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      axios.get('/api/households'),
      axios.get('/api/apartments')
    ])
      .then(([hhRes, aptRes]) => {
        setHouseholds(hhRes.data);
        setApartments(aptRes.data);
        if (aptRes.data.length > 0) {
          setSelectedApt(aptRes.data[0].id.toString());
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load households or apartments", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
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
      loadData();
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
  const [apartments, setApartments] = useState<any[]>([]);
  const [cycles, setCycles] = useState<any[]>([]);
  const [tariffPlans, setTariffPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  const loadBillingData = async () => {
    setLoading(true);
    try {
      const aptRes = await axios.get('/api/apartments');
      setApartments(aptRes.data);
      const cycleRes = await axios.get('/api/billing-cycles');
      setCycles(cycleRes.data);

      if (aptRes.data.length > 0) {
        const tariffRes = await axios.get(`/api/apartments/${aptRes.data[0].id}/tariff-plans`);
        setTariffPlans(tariffRes.data);
      }
    } catch (err) {
      console.error("Failed to load billing data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBillingData();
  }, []);

  const handleFinalize = async (cycleId: number, apartmentId: number) => {
    setFinalizing(true);
    setFeedback('');
    try {
      const res = await axios.post(`/api/apartments/${apartmentId}/billing-cycles/${cycleId}/finalize`);
      setFeedback(`Success! Finalized cycle #${cycleId} and generated ${res.data.length} household invoice(s).`);
      loadBillingData();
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
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = () => {
    setLoading(true);
    axios.get('/api/alerts')
      .then(res => {
        setAlerts(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch alerts", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleResolve = async (id: number) => {
    try {
      await axios.patch(`/api/alerts/${id}/resolve`);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
    } catch (err) {
      console.error("Failed to resolve alert", err);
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
        <button className="btn-secondary" onClick={fetchAlerts}>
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
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const fetchInvoices = () => {
    setLoading(true);
    axios.get('/api/invoices')
      .then(res => {
        setInvoices(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load invoices", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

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
        <button className="btn-secondary" onClick={fetchInvoices}>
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
   7. REPORTS MODULE (Real Database Monthly Analytics)
========================================================= */
const ReportsModule = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/reports/monthly-consumption')
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load reports", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--primary)' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
      <h2>Analytics & Consumption Trends</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Aggregated monthly water consumption across all property smart meters</p>
      
      <div className="card" style={{ height: '420px', padding: '2rem' }}>
        {data.length === 0 ? (
          <div className="empty-box" style={{ height: '100%' }}>
            <BarChart2 size={36} color="#94a3b8" />
            <p>No historical consumption logs recorded yet.</p>
            <span style={{ fontSize: '0.85rem' }}>Upload meter readings via <strong>Usage Logs</strong> to graph historical consumption trends.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 25, right: 30, left: 20, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
              <Bar dataKey="usage" fill="var(--primary)" radius={[6, 6, 0, 0]} barSize={42}>
                <LabelList dataKey="usage" content={<CustomLabel />} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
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

      setSuccessMsg('Authentication successful! Launching AquaTrack Dashboard...');
      setTimeout(() => {
        navigate('/dashboard');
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
            navigate('/dashboard');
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
                onClick={() => handleDemoSignIn('admin@aquatrack.com', 'admin')}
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
const AppLayout = () => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  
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
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={
              <motion.div className="dashboard-scroll" initial="initial" animate="animate" exit="exit" variants={pageVariants}>
                <Dashboard />
              </motion.div>
            } />
            <Route path="/dashboard" element={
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

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
