import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Droplet, ArrowRight, ShieldCheck, Activity, 
  FileText, CheckCircle2, Sliders, BellRing, Sparkles, 
  AlertTriangle, ChevronDown, Check, X, Radio, Cpu,
  Smartphone, Building2, Waves, Zap, RefreshCw, 
  Terminal, Search, Trophy, Layers, Database, LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HomePage() {
  // 1. Interactive Simulator State
  const [simMode, setSimMode] = useState<'normal' | 'leak' | 'overuse'>('normal');
  const [simTick, setSimTick] = useState(0);

  // 1B. Interactive Project Workflow Demonstrator State
  const [demoFlat, setDemoFlat] = useState<string>('Unit B-202');
  const [demoUsageKl, setDemoUsageKl] = useState<number>(18.5);
  const demoTier1Limit = 15.0;
  const demoTier1Rate = 1.50;
  const demoTier2Rate = 2.50;
  const demoSharedTankerCharge = 7.10;

  // 2. Interactive Reservoir Level State (Super Cool Live Widget!)
  const [reservoirCapacity, setReservoirCapacity] = useState(78); // percentage
  const [reservoirStatus, setReservoirStatus] = useState<'normal' | 'filling' | 'draining'>('normal');

  // 3. Dual Persona Experience Switcher: Resident Mobile vs Admin Cockpit
  const [personaView, setPersonaView] = useState<'resident' | 'admin'>('resident');

  // 4. Interactive Calculator State
  const [currency, setCurrency] = useState<'$' | '₹' | '€'>('$');
  const [householdCount, setHouseholdCount] = useState(140);
  const [avgUsage, setAvgUsage] = useState(22);
  const [tankerReliance, setTankerReliance] = useState(35); // % of water bought via tankers

  // 5. Tabbed Ecosystem State
  const [activeTab, setActiveTab] = useState<'metering' | 'digitaltwin' | 'anomaly' | 'tariffs' | 'invoicing'>('metering');

  // 6. Interactive Architecture Pipeline Active Node
  const [activePipelineStep, setActivePipelineStep] = useState<number>(0);

  // 7. FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // 8. Quick Command Bar Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [commandBarOpen, setCommandBarOpen] = useState(false);

  // Auto-tick simulation metrics every 2.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSimTick(t => (t + 1) % 100);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcut listener for Ctrl+K / Cmd+K and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandBarOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setCommandBarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Simulator dynamic values
  const getSimData = () => {
    if (simMode === 'normal') {
      const flow = (8.2 + (simTick % 5) * 0.15).toFixed(1);
      return {
        flowRate: `${flow} L/min`,
        pressure: '3.1 bar',
        reading: '14.82 kL',
        status: 'Optimal Flow',
        statusColor: '#10b981',
        alertMsg: 'System Nominal • Continuous telemetry verified. Zero off-peak anomalies detected across Unit 402 riser.',
        alertLevel: 'normal',
        gaugePercent: 32,
        waveformFreq: 'smooth',
        jsonPayload: {
          meter_id: 'MTR-01-A402',
          reading_kl: 14.82,
          flow_rate_lpm: Number(flow),
          pressure_bar: 3.1,
          battery_pct: 98,
          tamper_flag: false,
          status: 'NOMINAL'
        }
      };
    } else if (simMode === 'leak') {
      const flow = (4.4 + (simTick % 3) * 0.12).toFixed(1);
      return {
        flowRate: `${flow} L/min`,
        pressure: '1.8 bar (Low)',
        reading: '21.40 kL',
        status: 'Continuous Leak Detected',
        statusColor: '#ef4444',
        alertMsg: 'CRITICAL ANOMALY: Sustained unbroken flow of 4.4 L/min during 03:00 - 05:00 AM off-peak window. Probable flush-tank flapper or concealed elbow rupture.',
        alertLevel: 'critical',
        gaugePercent: 68,
        waveformFreq: 'erratic',
        jsonPayload: {
          meter_id: 'MTR-01-A402',
          reading_kl: 21.40,
          flow_rate_lpm: Number(flow),
          pressure_bar: 1.8,
          battery_pct: 97,
          tamper_flag: false,
          anomaly: 'UNBROKEN_OFFPEAK_FLOW',
          status: 'SEV_1_ALERT'
        }
      };
    } else {
      const flow = (42.8 + (simTick % 4) * 0.45).toFixed(1);
      return {
        flowRate: `${flow} L/min`,
        pressure: '2.5 bar',
        reading: '34.60 kL',
        status: 'Tier 2 Quota Exceeded',
        statusColor: '#f59e0b',
        alertMsg: 'CONSERVATION WARNING: Unit has exceeded monthly baseline quota (25 kL). Surcharge tariff Tier 2 ($2.50/kL) auto-applied.',
        alertLevel: 'warning',
        gaugePercent: 89,
        waveformFreq: 'high',
        jsonPayload: {
          meter_id: 'MTR-01-A402',
          reading_kl: 34.60,
          flow_rate_lpm: Number(flow),
          pressure_bar: 2.5,
          battery_pct: 98,
          tamper_flag: false,
          tier_bracket: 'TIER_2_SURCHARGE',
          status: 'QUOTA_EXCEEDED'
        }
      };
    }
  };

  const simData = getSimData();

  // Reservoir interactive triggers
  const triggerTankerRefill = () => {
    setReservoirStatus('filling');
    setReservoirCapacity(c => Math.min(100, c + 15));
    setTimeout(() => setReservoirStatus('normal'), 2500);
  };

  const triggerMorningPeak = () => {
    setReservoirStatus('draining');
    setReservoirCapacity(c => Math.max(20, c - 18));
    setTimeout(() => setReservoirStatus('normal'), 2500);
  };

  // Calculator computations
  const currencyMultiplier = currency === '₹' ? 84 : currency === '€' ? 0.92 : 1;
  const annualWaterSavedLiters = Math.round(householdCount * avgUsage * 1000 * 0.32 * 12);
  const baseRatePerKl = 2.5 * currencyMultiplier;
  const tankerSurchargePerKl = 4.8 * currencyMultiplier;
  const effectiveRate = baseRatePerKl * (1 - tankerReliance / 100) + tankerSurchargePerKl * (tankerReliance / 100);
  const annualCostSaved = Math.round((annualWaterSavedLiters / 1000) * effectiveRate);
  const olympicPools = (annualWaterSavedLiters / 2500000).toFixed(1);
  const estimatedPaybackMonths = Math.max(2.1, (householdCount * 45 * currencyMultiplier) / (annualCostSaved / 12)).toFixed(1);

  // Architecture Pipeline Stages
  const pipelineStages = [
    {
      title: "1. Municipal & Tanker Inflow",
      category: "Macro Ingestion",
      desc: "Bulk electromagnetic flow meters monitor city mains and tanker deliveries with zero air-bubble false positives.",
      stats: "0.2% Accuracy Class",
      protocol: "Pulse / Modbus RTU"
    },
    {
      title: "2. Overhead Sump & Reservoirs",
      category: "Level Telemetry",
      desc: "Hydrostatic pressure transmitters continuously calculate community water reserves and predict hours to runout.",
      stats: "Sub-centimeter Resolution",
      protocol: "4-20mA / LoRaWAN"
    },
    {
      title: "3. Household Ultrasonic Meters",
      category: "Edge Telemetry",
      desc: "Solid-state ultrasonic meters measure transit-time flow velocity without moving impellers, immune to grit & sand.",
      stats: "10-Year Battery Life",
      protocol: "LoRa / NB-IoT / WiFi"
    },
    {
      title: "4. AquaTrack Cloud AI Engine",
      category: "Spring Boot Core",
      desc: "Dynamic real-time stream aggregation detects night leaks, balances mass hydraulic inputs, and compiles audit-proof billing.",
      stats: "< 45ms Ingestion Latency",
      protocol: "REST API + PostgreSQL"
    }
  ];

  const faqs = [
    {
      q: "How does AquaTrack connect with physical water meters?",
      a: "AquaTrack supports both automated IoT sub-minute telemetry (via MQTT / HTTP gateways, LoRaWAN concentrators) and bulk ingestion via standard CSV imports. Each newly registered household is automatically provisioned with a digital smart meter identifier in PostgreSQL."
    },
    {
      q: "How does the conservation-driven Tiered Tariff Engine work?",
      a: "Rather than flat monthly fees where conservative users subsidize excessive wasters, water is billed progressively. A baseline tier (e.g. 0–15 kL @ $1.50/kL) ensures essential family needs remain affordable, while higher consumption brackets step up into higher pricing ($2.50/kL) to eliminate lawn or shower waste."
    },
    {
      q: "How fast are hidden pipe leaks and burst anomalies flagged?",
      a: "AquaTrack's AlertEngine continuously analyzes consumption profiles. Continuous flow patterns during off-peak hours (like 2:00 AM – 5:00 AM) or rapid volume spikes immediately trigger an anomaly alert in the Alert Centre in under 15 minutes, allowing managers to isolate valves before drywall damage occurs."
    },
    {
      q: "Can apartment associations export audit records and printable PDF invoices?",
      a: "Yes! At the close of each billing cycle, 1-click finalization computes all metered usage, shares bulk tanker costs by square footage, and compiles official downloadable PDF invoices with line-item breakdowns directly from the Spring Boot backend."
    },
    {
      q: "Is AquaTrack compatible with both new buildings and retrofitted apartments?",
      a: "Absolutely. For existing societies with individual inlet piping per flat, wireless ultrasonic meters mount directly on the inlet pipe with zero civil redesign. For multi-inlet flats, aggregate virtual meters sum individual riser logs seamlessly."
    }
  ];

  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('userName') || (localStorage.getItem('userEmail') ? localStorage.getItem('userEmail')?.split('@')[0] : '');

  const quickNav = [
    { title: 'Live Dashboard', url: '/dashboard', icon: Activity, desc: 'Real-time telemetry, consumption trends, and KPI summaries' },
    { title: 'Sign In / Resident Portal', url: '/login', icon: Radio, desc: 'Authenticate into resident or admin operating account' },
    { title: 'Create Account / Register', url: '/register', icon: Sparkles, desc: 'Register new apartment unit or resident profile' },
    { title: 'Smart Meter Feed', url: '/meters', icon: Cpu, desc: 'Active digital meters, signal health, and totalized readings' },
    { title: 'Alert Centre', url: '/alerts', icon: AlertTriangle, desc: 'Active leak warnings, off-peak alerts, and one-click resolutions' },
    { title: 'Billing & Cycles', url: '/billing', icon: FileText, desc: 'Cycle finalization, tiered tariffs, and printable PDF invoices' },
    { title: 'System Settings', url: '/settings', icon: Sliders, desc: 'Tier 1 limits, excess penalty rates, and tanker cost allocation' }
  ];

  return (
    <div className="home-page">
      {/* 1. TOP ANNOUNCEMENT TICKER WITH REAL-TIME STATUS BEACON */}
      <div className="announcement-banner">
        <span className="announcement-badge">v2.4 ENTERPRISE</span>
        <span className="announcement-text">
          Next-Gen AI Water Operating System • Zero Mock Data Architecture
        </span>
        <span style={{ color: '#475569' }}>•</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#38bdf8', fontWeight: 600 }}>
          <span className="pulsing-beacon">
            <span></span>
            <span></span>
          </span>
          PostgreSQL 16 & Spring Boot Live
        </span>
        <span style={{ color: '#475569' }}>•</span>
        <button 
          onClick={() => setCommandBarOpen(true)}
          style={{ 
            background: 'rgba(255, 255, 255, 0.08)', 
            border: '1px solid rgba(255, 255, 255, 0.15)', 
            borderRadius: '6px', 
            color: '#cbd5e1', 
            padding: '2px 8px', 
            fontSize: '0.75rem', 
            cursor: 'pointer', 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '4px' 
          }}
        >
          <Search size={11} /> Quick Launch (Ctrl+K)
        </button>
      </div>

      {/* 2. TOP NAVIGATION WITH GLASSMORPHISM */}
      <nav className="home-nav">
        <Link to="/home" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'white', fontWeight: 800, fontSize: '1.35rem' }}>
          <div style={{ backgroundColor: '#6366f1', color: 'white', padding: '0.4rem', borderRadius: '0.6rem', display: 'flex', boxShadow: '0 0 25px rgba(99, 102, 241, 0.8)' }}>
            <Droplet size={22} fill="white" />
          </div>
          <span style={{ letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AquaTrack
          </span>
          <span style={{ fontSize: '0.65rem', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.05em' }}>
            PRO
          </span>
        </Link>

        <div className="home-nav-links">
          <a href="#workflow" className="home-nav-link">How It Works</a>
          <a href="#billing-demo" className="home-nav-link">Billing Engine Demo</a>
          <a href="#modules" className="home-nav-link">Core Modules</a>
          <a href="#dualview" className="home-nav-link">Resident vs Admin</a>
          <a href="#simulator" className="home-nav-link">Hardware Simulator</a>
          <a href="#faq" className="home-nav-link">FAQ</a>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {token ? (
            <>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                Hi, <strong style={{ color: '#38bdf8' }}>{userName || 'Resident'}</strong>
              </div>
              <Link to="/dashboard" className="btn-glow" style={{ fontSize: '0.88rem', padding: '0.6rem 1.45rem' }}>
                Go to Dashboard <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-glass" style={{ fontSize: '0.88rem', padding: '0.55rem 1.25rem' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn-glass" style={{ fontSize: '0.88rem', padding: '0.55rem 1.25rem', borderColor: 'rgba(99, 102, 241, 0.4)' }}>
                Sign Up
              </Link>
              <Link to="/dashboard" className="btn-glow" style={{ fontSize: '0.88rem', padding: '0.6rem 1.45rem' }}>
                Launch Cockpit <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* QUICK COMMAND PALETTE MODAL */}
      <AnimatePresence>
        {commandBarOpen && (
          <div 
            style={{ 
              position: 'fixed', 
              top: 0, left: 0, right: 0, bottom: 0, 
              background: 'rgba(3, 7, 18, 0.8)', 
              backdropFilter: 'blur(8px)', 
              zIndex: 9999, 
              display: 'flex', 
              alignItems: 'flex-start', 
              justifyContent: 'center', 
              paddingTop: '10vh' 
            }}
            onClick={() => setCommandBarOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{ 
                width: '100%', 
                maxWidth: '600px', 
                background: '#0f172a', 
                border: '1px solid rgba(56, 189, 248, 0.4)', 
                borderRadius: '1.25rem', 
                overflow: 'hidden', 
                boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 40px rgba(56, 189, 248, 0.2)' 
              }}
            >
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Search size={18} color="#38bdf8" />
                <input 
                  type="text" 
                  autoFocus 
                  placeholder="Jump to route or search feature (e.g. meters, alerts, billing)..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', fontSize: '1rem', outline: 'none' }}
                />
                <button 
                  onClick={() => setCommandBarOpen(false)}
                  style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="command-palette-results" style={{ padding: '0.75rem', maxHeight: '350px', overflowY: 'auto' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', padding: '0.5rem 0.75rem', fontWeight: 700 }}>
                  Navigation Routes
                </div>
                {quickNav
                  .filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.desc.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <Link 
                        key={idx} 
                        to={item.url} 
                        onClick={() => setCommandBarOpen(false)}
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '0.85rem', 
                          padding: '0.75rem', 
                          borderRadius: '0.75rem', 
                          textDecoration: 'none', 
                          color: '#f8fafc', 
                          transition: 'background 0.15s ease' 
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.1)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div style={{ background: 'rgba(56, 189, 248, 0.15)', padding: '0.5rem', borderRadius: '0.5rem', color: '#38bdf8' }}>
                          <Icon size={18} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.title}</div>
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{item.desc}</div>
                        </div>
                        <ArrowRight size={14} color="#64748b" />
                      </Link>
                    );
                  })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. HERO SECTION WITH PROJECT STATEMENT & ARCHITECTURE */}
      <header className="home-hero">
        <motion.div 
          initial={{ opacity: 0, y: 25 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ position: 'relative', zIndex: 2 }}
        >
          <div className="hero-badge">
            <Sparkles size={15} color="#38bdf8" />
            <span>Smart Water Usage Monitoring & Automated Billing Platform</span>
          </div>

          <h1 className="hero-title">
            Automated Water Monitoring & <span className="hero-highlight">Fair Tiered Billing</span> for Apartment Communities
          </h1>

          <p className="hero-subtitle">
            Residential water wastage is a critical urban concern. AquaTrack provides a complete full-stack platform built with Spring Boot and React.js to monitor individual household consumption, allocate shared bulk water tanker costs fairly, flag leak anomalies in sub-15 minutes, and issue itemized PDF invoices.
          </p>

          <div className="hero-actions" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <Link to="/resident-dashboard" className="btn-glow" style={{ fontSize: '1rem', padding: '0.9rem 2rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Smartphone size={18} /> Open Resident Portal
            </Link>
            <Link to="/admin-panel" className="btn-glass" style={{ fontSize: '1rem', padding: '0.9rem 2rem', borderColor: 'rgba(56, 189, 248, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={18} color="#38bdf8" /> Admin Operations Cockpit
            </Link>
            <a href="#workflow" className="btn-glass" style={{ fontSize: '1rem', padding: '0.9rem 1.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={18} color="#10b981" /> How Platform Works
            </a>
          </div>

          {/* Key Metrics Counter Strip */}
          <div style={{ display: 'flex', gap: '3rem', marginTop: '3.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '2rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '1.9rem', fontWeight: 850, color: '#38bdf8', letterSpacing: '-0.02em' }}>Tiered Tariffs</div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Configurable 0-15 kL Base Quota</div>
            </div>
            <div>
              <div style={{ fontSize: '1.9rem', fontWeight: 850, color: '#818cf8', letterSpacing: '-0.02em' }}>Prorated Apportionment</div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Shared Tanker & Common Area Costs</div>
            </div>
            <div>
              <div style={{ fontSize: '1.9rem', fontWeight: 850, color: '#10b981', letterSpacing: '-0.02em' }}>&gt; 2σ Anomaly Alarms</div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Statistical Leak & Burst Detection</div>
            </div>
            <div>
              <div style={{ fontSize: '1.9rem', fontWeight: 850, color: '#f59e0b', letterSpacing: '-0.02em' }}>1-Click PDF Invoicing</div>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Apache PDFBox Rendered Statements</div>
            </div>
          </div>
        </motion.div>

        {/* Hero Visual Card: Digital Twin High-Rise with HUD Telemetry */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.8, delay: 0.2 }}
          className="hero-visual-card"
        >
          <img 
            src="/images/digital-twin-building.jpg" 
            alt="AquaTrack Smart Community Digital Twin" 
            className="hero-img" 
          />
          <div className="floating-pill" style={{ top: '1.5rem', left: '1.5rem' }}>
            <span className="pulsing-beacon">
              <span></span>
              <span></span>
            </span>
            <span>Live Township Inflow: <strong>324.5 kL / Day</strong></span>
          </div>

          <div className="floating-pill" style={{ bottom: '1.5rem', right: '1.5rem' }}>
            <ShieldCheck size={18} color="#38bdf8" />
            <span>0 Active Pipe Bursts • All Pressure Zones Nominal</span>
          </div>
        </motion.div>
      </header>

      {/* NEW: SECTION 3B - 5-STEP END-TO-END WORKFLOW OF PROJECT */}
      <section id="workflow" className="home-section" style={{ paddingTop: '2.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 3rem' }}>
          <span className="section-tag">System Architecture & Operations</span>
          <h2 className="section-heading">How the Platform Works: End-to-End Workflow</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            A fully synchronized pipeline connecting manual & CSV meter ingestion, automated tiered tariff calculations, shared bulk purchase distribution, anomaly detection, and resident PDF billing.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {/* Step 1 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '1rem', padding: '1.5rem', position: 'relative' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#0284c7', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '1rem' }}>
              1
            </div>
            <h4 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Flat & Meter Ingestion</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
              Admin onboards apartments and households manually or bulk uploads weekly/monthly CSV readings. System auto-provisions smart meters and verifies duplicate logs.
            </p>
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#38bdf8', fontWeight: 600 }}>
              Module: Meter Ingestion REST API
            </div>
          </div>

          {/* Step 2 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: '1rem', padding: '1.5rem', position: 'relative' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '1rem' }}>
              2
            </div>
            <h4 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Tiered Tariff Engine</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
              Calculates per-household metered volume against configurable quotas (0–15 kL base @ $1.50/kL, &gt;15 kL @ $2.50/kL) to encourage conservation and discourage water waste.
            </p>
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>
              Module: Tiered Tariff Engine
            </div>
          </div>

          {/* Step 3 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '1rem', padding: '1.5rem', position: 'relative' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#d97706', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '1rem' }}>
              3
            </div>
            <h4 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Bulk Cost Distribution</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
              Tracks bulk municipal supply and tanker deliveries, apportioning common area water (pool, garden, lobby) across flats proportionally by square footage or occupancy.
            </p>
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 }}>
              Module: Proportional Cost Apportionment
            </div>
          </div>

          {/* Step 4 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '1rem', padding: '1.5rem', position: 'relative' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#dc2626', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '1rem' }}>
              4
            </div>
            <h4 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>AI Anomaly & Leak Alarms</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
              Spring Boot @Scheduled background worker scans usage patterns. Readings exceeding 2 standard deviations (&gt; 2σ above 30-day average) trigger immediate leak alarms.
            </p>
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>
              Module: Alert & Anomaly Engine
            </div>
          </div>

          {/* Step 5 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '1rem', padding: '1.5rem', position: 'relative' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#059669', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '1rem' }}>
              5
            </div>
            <h4 style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Cycle Closure & PDF Bills</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
              Admin finalizes billing cycle with 1 click; system generates itemized PDF invoices using Apache PDFBox, dispatches transactional emails, and syncs resident dashboards.
            </p>
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>
              Module: Invoice & PDF Generator
            </div>
          </div>
        </div>
      </section>

      {/* NEW: SECTION 3C - LIVE INTERACTIVE BILLING & WORKFLOW DEMONSTRATOR */}
      <section id="billing-demo" className="home-section" style={{ paddingTop: '2rem' }}>
        <div className="simulator-box" style={{ background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.9) 100%)', border: '1px solid rgba(56, 189, 248, 0.35)' }}>
          <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 2.5rem' }}>
            <span className="section-tag">Interactive Calculation Engine</span>
            <h2 style={{ fontSize: '2.3rem', fontWeight: 850, color: 'white', letterSpacing: '-0.02em' }}>
              Live Project Workflow & Billing Demonstrator
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1.05rem', marginTop: '0.5rem' }}>
              Experience how the tiered tariff engine, bulk tanker cost apportionment, and statistical leak diagnostics calculate real household bills in real-time.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '2.5rem', alignItems: 'center' }}>
            {/* Left Controls */}
            <div>
              {/* Select Flat */}
              <div style={{ marginBottom: '1.75rem' }}>
                <label style={{ display: 'block', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  Select Sample Household / Flat
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['Unit A-101', 'Unit B-202', 'Unit D-401'].map(flat => (
                    <button
                      key={flat}
                      onClick={() => {
                        setDemoFlat(flat);
                        if (flat === 'Unit A-101') setDemoUsageKl(14.2);
                        else if (flat === 'Unit B-202') setDemoUsageKl(28.4);
                        else setDemoUsageKl(34.0);
                      }}
                      className="sim-btn"
                      style={{ 
                        flex: 1, 
                        background: demoFlat === flat ? '#0284c7' : 'rgba(255,255,255,0.06)',
                        color: demoFlat === flat ? 'white' : '#cbd5e1',
                        border: demoFlat === flat ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)' 
                      }}
                    >
                      {flat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slider for Metered Usage */}
              <div style={{ marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: 700 }}>
                    Monthly Meter Reading Consumption:
                  </label>
                  <span style={{ color: '#38bdf8', fontWeight: 800, fontSize: '1.25rem' }}>
                    {demoUsageKl.toFixed(1)} kL ({Math.round(demoUsageKl * 1000).toLocaleString()} Liters)
                  </span>
                </div>
                <input 
                  type="range" 
                  min="5" 
                  max="40" 
                  step="0.5" 
                  value={demoUsageKl} 
                  onChange={e => setDemoUsageKl(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: '#38bdf8', height: 8, cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  <span>5 kL (Low Consumer)</span>
                  <span>15 kL (Tier 1 Limit)</span>
                  <span>40 kL (High Spiker)</span>
                </div>
              </div>

              {/* Tier 1 vs Tier 2 Progress Meter */}
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.4rem' }}>
                  <span>Tier 1 Base Allocation ({demoTier1Limit} kL @ ${demoTier1Rate.toFixed(2)}/kL)</span>
                  <span style={{ fontWeight: 700, color: demoUsageKl <= demoTier1Limit ? '#10b981' : '#f59e0b' }}>
                    {Math.min(100, Math.round((demoUsageKl / demoTier1Limit) * 100))}% of Quota
                  </span>
                </div>
                <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, (demoUsageKl / demoTier1Limit) * 100)}%`, height: '100%', background: demoUsageKl > demoTier1Limit ? '#f59e0b' : '#10b981' }}></div>
                </div>
                {demoUsageKl > demoTier1Limit && (
                  <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.4rem', fontWeight: 600 }}>
                    +{(demoUsageKl - demoTier1Limit).toFixed(1)} kL billed at Tier 2 penalty rate (${demoTier2Rate.toFixed(2)}/kL)
                  </div>
                )}
              </div>
            </div>

            {/* Right Live Itemized Bill Calculation Breakdown */}
            <div style={{ background: 'rgba(15, 23, 42, 0.95)', padding: '2rem', borderRadius: '1.25rem', border: '1px solid rgba(56, 189, 248, 0.35)', boxShadow: '0 15px 35px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
                  Automated Invoice Preview
                </span>
                <span style={{ fontSize: '0.75rem', background: '#ecfdf5', color: '#047857', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                  {demoFlat}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Tier 1 Base ({Math.min(demoUsageKl, demoTier1Limit).toFixed(1)} kL × ${demoTier1Rate.toFixed(2)})</span>
                  <span style={{ fontWeight: 700, color: 'white' }}>${(Math.min(demoUsageKl, demoTier1Limit) * demoTier1Rate).toFixed(2)}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Tier 2 Surcharge ({Math.max(0, demoUsageKl - demoTier1Limit).toFixed(1)} kL × ${demoTier2Rate.toFixed(2)})</span>
                  <span style={{ fontWeight: 700, color: demoUsageKl > demoTier1Limit ? '#f59e0b' : 'white' }}>
                    ${(Math.max(0, demoUsageKl - demoTier1Limit) * demoTier2Rate).toFixed(2)}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>Shared Bulk Tanker Apportionment (1,200 sq ft)</span>
                  <span style={{ fontWeight: 700, color: 'white' }}>${demoSharedTankerCharge.toFixed(2)}</span>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'white', fontSize: '1rem' }}>Total Calculated Bill:</span>
                  <span style={{ fontWeight: 850, color: '#38bdf8', fontSize: '1.75rem' }}>
                    ${((Math.min(demoUsageKl, demoTier1Limit) * demoTier1Rate) + (Math.max(0, demoUsageKl - demoTier1Limit) * demoTier2Rate) + demoSharedTankerCharge).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Dynamic Anomaly Flag Status */}
              <div style={{ marginTop: '1.25rem', padding: '0.75rem', borderRadius: '8px', background: demoUsageKl > 25 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)', border: `1px solid ${demoUsageKl > 25 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(16, 185, 129, 0.35)'}` }}>
                {demoUsageKl > 25 ? (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: '#fca5a5', fontSize: '0.8rem', lineHeight: 1.4 }}>
                    <AlertTriangle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span><strong>POTENTIAL LEAK ALARM:</strong> Usage ({demoUsageKl.toFixed(1)} kL) is &gt; 2σ standard deviations above 30-day household average (14.2 kL). Background engine dispatches email alert.</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#86efac', fontSize: '0.8rem' }}>
                    <CheckCircle2 size={16} color="#10b981" />
                    <span><strong>NOMINAL PROFILE:</strong> Consumption consistent with peer benchmarks. Zero pipe burst anomalies detected.</span>
                  </div>
                )}
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
                <Link to="/resident-dashboard" className="btn-glow" style={{ flex: 1, fontSize: '0.82rem', padding: '0.55rem', textAlign: 'center', textDecoration: 'none' }}>
                  View in Resident Portal
                </Link>
                <Link to="/admin-panel" className="btn-glass" style={{ flex: 1, fontSize: '0.82rem', padding: '0.55rem', textAlign: 'center', textDecoration: 'none' }}>
                  Admin CSV Ingestion
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: SECTION 3D - THE 4 CORE MILESTONE MODULES */}
      <section id="modules" className="home-section" style={{ paddingTop: '2.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem' }}>
          <span className="section-tag">Curriculum & Architecture Implementation</span>
          <h2 className="section-heading">4 Core Implementation Modules</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Built systematically across the 8-week engineering lifecycle from PostgreSQL schema and Spring Security to reactive dashboards and automated transactional email dispatch.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.5rem' }}>
          {/* Module 1 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1.25rem', padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(56, 189, 248, 0.15)', padding: '0.5rem', borderRadius: '0.5rem', color: '#38bdf8' }}>
                <Database size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>Weeks 1-2 • Module 1</span>
                <h4 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Schema & Usage Ingestion</h4>
              </div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '1rem' }}>
              PostgreSQL relational schema with Flyway migrations. Spring Security 6 JWT authentication with Role-Based Access Control (Admin/Resident). Manual daily meter logging and weekly/monthly CSV ingestion with duplicate validation.
            </p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {['Spring Boot 3', 'PostgreSQL 16', 'Flyway', 'Spring Security 6', 'JWT', 'Bean Validation'].map(t => (
                <span key={t} style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '2px 7px', borderRadius: '4px', color: '#cbd5e1' }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Module 2 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1.25rem', padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '0.5rem', borderRadius: '0.5rem', color: '#818cf8' }}>
                <Sliders size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.7rem', color: '#818cf8', fontWeight: 700, textTransform: 'uppercase' }}>Weeks 3-4 • Module 2</span>
                <h4 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Billing & Alert Engines</h4>
              </div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '1rem' }}>
              Tiered tariff engine calculating progressive water charges based on actual consumption. Bulk tanker tracking and proportional shared-area cost apportionment. Automated @Scheduled statistical leak detector (&gt;2σ alarms).
            </p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {['Tiered Tariffs', 'Tanker Apportionment', '@Scheduled Tasks', 'Statistical 2σ Alarms', 'Billing Cycles'].map(t => (
                <span key={t} style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '2px 7px', borderRadius: '4px', color: '#cbd5e1' }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Module 3 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1.25rem', padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '0.5rem', borderRadius: '0.5rem', color: '#10b981' }}>
                <LayoutDashboard size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700, textTransform: 'uppercase' }}>Weeks 5-6 • Module 3</span>
                <h4 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>React UI & PDF Invoices</h4>
              </div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '1rem' }}>
              React.js resident portal with live flat selector, Recharts daily/monthly trend graphs, peer benchmarking, and water-saving feeds. Admin panel with comparative usage charts and downloadable PDF invoice generation via Apache PDFBox.
            </p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {['React 18', 'Recharts', 'Apache PDFBox', 'Peer Benchmarks', 'CSV Upload UI', 'Framer Motion'].map(t => (
                <span key={t} style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '2px 7px', borderRadius: '4px', color: '#cbd5e1' }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Module 4 */}
          <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1.25rem', padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: '0.5rem', borderRadius: '0.5rem', color: '#f59e0b' }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase' }}>Weeks 7-8 • Module 4</span>
                <h4 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Integration & Tuning</h4>
              </div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '1rem' }}>
              End-to-end integration across usage logging, billing engine, and React UI. 52 comprehensive unit and MockMvc integration tests. SWR client caching, JOIN FETCH query optimization, and gzip response compression for high performance.
            </p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {['JUnit 5 & Mockito', 'MockMvc', 'HikariCP Tuning', 'SWR Caching', 'JOIN FETCH', 'Gzip Compression'].map(t => (
                <span key={t} style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '2px 7px', borderRadius: '4px', color: '#cbd5e1' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE HYDRAULIC PIPELINE ARCHITECTURE */}
      <section id="pipeline" className="home-section" style={{ paddingTop: '1rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem' }}>
          <span className="section-tag">Enterprise Architecture</span>
          <h2 className="section-heading">Cyber-Physical Plumbing Architecture</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            A synchronized architecture connecting physical plumbing, digital smart telemetry, and automated financial accounting.
          </p>
        </div>

        {/* Interactive Pipeline Nodes */}
        <div className="pipeline-grid">
          {pipelineStages.map((stage, idx) => (
            <div 
              key={idx} 
              className={`pipeline-card ${activePipelineStep === idx ? 'active' : ''}`}
              onClick={() => setActivePipelineStep(idx)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: activePipelineStep === idx ? '#38bdf8' : '#64748b', textTransform: 'uppercase' }}>
                  {stage.category}
                </span>
                <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: '#cbd5e1' }}>
                  {stage.protocol}
                </span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem' }}>
                {stage.title}
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                {stage.desc}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
                <Zap size={14} /> {stage.stats}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE HARDWARE SIMULATOR & ACOUSTIC WAVEFORM (PRO COOL GIMMICK) */}
      <section id="simulator" className="home-section" style={{ paddingTop: '2rem' }}>
        <div className="simulator-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
            <div>
              <span className="section-tag">Interactive Hardware Simulator</span>
              <h2 style={{ fontSize: '2.4rem', fontWeight: 850, color: 'white', letterSpacing: '-0.02em' }}>
                Test the Smart Meter & AI Leak Engine Live
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1.05rem', marginTop: '0.5rem', maxWidth: '650px' }}>
                Switch operational scenarios below to simulate live telemetry data streaming into AquaTrack's anomaly engine.
              </p>
            </div>

            <div className="sim-button-group">
              <button 
                className={`sim-btn ${simMode === 'normal' ? 'active' : ''}`}
                onClick={() => setSimMode('normal')}
              >
                <CheckCircle2 size={16} color={simMode === 'normal' ? 'white' : '#10b981'} />
                Normal Morning Flow
              </button>
              <button 
                className={`sim-btn ${simMode === 'leak' ? 'active' : ''}`}
                onClick={() => setSimMode('leak')}
              >
                <AlertTriangle size={16} color={simMode === 'leak' ? 'white' : '#ef4444'} />
                Midnight Concealed Leak
              </button>
              <button 
                className={`sim-btn ${simMode === 'overuse' ? 'active' : ''}`}
                onClick={() => setSimMode('overuse')}
              >
                <Radio size={16} color={simMode === 'overuse' ? 'white' : '#f59e0b'} />
                Overuse Quota Spike
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '2.5rem' }}>
            {/* Live Meter Readout Screen */}
            <div className="meter-display-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Cpu size={20} color="#38bdf8" />
                  <span style={{ fontWeight: 700, letterSpacing: '0.05em', fontSize: '0.9rem', color: '#cbd5e1' }}>NODE ID: MTR-01-A402</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: simData.statusColor, fontWeight: 700 }}>
                  <span style={{ width: 8, height: 8, backgroundColor: simData.statusColor, borderRadius: '50%' }}></span>
                  {simData.status.toUpperCase()}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', margin: '2rem 0' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Current Flow</div>
                  <div style={{ fontSize: '2.4rem', fontWeight: 850, color: '#f8fafc', marginTop: '0.25rem' }}>{simData.flowRate}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Totalized Reading</div>
                  <div style={{ fontSize: '2.4rem', fontWeight: 850, color: '#38bdf8', marginTop: '0.25rem' }}>{simData.reading}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Riser Pressure</div>
                  <div style={{ fontSize: '2.4rem', fontWeight: 850, color: '#a855f7', marginTop: '0.25rem' }}>{simData.pressure}</div>
                </div>
              </div>

              {/* Simulated Flow Level Progress Bar */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                  <span>Meter Throughput Capacity</span>
                  <span style={{ fontWeight: 700 }}>{simData.gaugePercent}% Load</span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div 
                    animate={{ width: `${simData.gaugePercent}%` }} 
                    transition={{ duration: 0.5 }}
                    style={{ height: '100%', backgroundColor: simData.statusColor, borderRadius: '4px' }}
                  />
                </div>
              </div>

              {/* Ultrasonic Acoustic Waveform Visual */}
              <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                  <span>Acoustic Transit-Time Waveform (Ultrasonic DSP)</span>
                  <span style={{ color: simData.statusColor }}>{simData.waveformFreq.toUpperCase()} FREQ</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '36px' }}>
                  {Array.from({ length: 48 }).map((_, i) => {
                    let height = 12;
                    if (simMode === 'normal') {
                      height = 8 + Math.sin((i + simTick) * 0.4) * 8;
                    } else if (simMode === 'leak') {
                      height = 14 + ((i * 7 + simTick * 5) % 18);
                    } else {
                      height = 20 + Math.sin((i + simTick) * 0.8) * 14;
                    }
                    return (
                      <div 
                        key={i} 
                        style={{ 
                          flex: 1, 
                          height: `${Math.max(4, height)}px`, 
                          background: simData.statusColor, 
                          borderRadius: '2px', 
                          opacity: 0.8,
                          transition: 'height 0.2s ease' 
                        }} 
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* AI Engine Real-Time Analysis Feed & JSON Telemetry */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'rgba(22, 30, 49, 0.7)', borderRadius: '1.5rem', padding: '2rem', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem', color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase' }}>
                  <Activity size={18} />
                  Real-Time AI Anomaly Engine Feed
                </div>
                
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={simMode}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    style={{ 
                      padding: '1.25rem', 
                      borderRadius: '1rem', 
                      backgroundColor: simMode === 'normal' ? 'rgba(16, 185, 129, 0.1)' : simMode === 'leak' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      border: `1px solid ${simMode === 'normal' ? 'rgba(16, 185, 129, 0.3)' : simMode === 'leak' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.4)'}`
                    }}
                  >
                    <div style={{ color: simData.statusColor, fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem' }}>
                      {simMode === 'normal' ? '✓ NORMAL STATUS' : simMode === 'leak' ? '⚠️ CRITICAL ANOMALY DETECTED' : '⚠️ THRESHOLD EXCEEDED'}
                    </div>
                    <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.5 }}>
                      {simData.alertMsg}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Raw JSON Ingestion Payload Preview */}
                <div style={{ marginTop: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                    <Terminal size={12} /> Live Ingestion Payload (JSON over MQTT)
                  </div>
                  <pre style={{ 
                    background: '#030712', 
                    padding: '0.75rem', 
                    borderRadius: '0.5rem', 
                    color: '#38bdf8', 
                    fontSize: '0.75rem', 
                    fontFamily: 'monospace', 
                    overflowX: 'auto',
                    border: '1px solid rgba(255,255,255,0.06)' 
                  }}>
                    {JSON.stringify(simData.jsonPayload, null, 2)}
                  </pre>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Live PostgreSQL Alert Centre:</span>
                <Link to="/alerts" className="btn-glass" style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}>
                  Open Alert Engine <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE COMMUNITY RESERVOIR LEVEL SIMULATOR (SUPER COOL VISUAL WIDGET) */}
      <section className="home-section" style={{ paddingTop: '2rem' }}>
        <div className="reservoir-widget-box">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '3rem', alignItems: 'center' }}>
            {/* Left: Graphic Water Tank with Rising/Falling Liquid Wave */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="water-tank-container">
                <div className="water-tank-shell">
                  <div 
                    className={`water-liquid ${reservoirStatus === 'filling' ? 'filling' : reservoirStatus === 'draining' ? 'draining' : ''}`}
                    style={{ height: `${reservoirCapacity}%` }}
                  >
                    <div className="water-wave-top"></div>
                  </div>

                  <div className="tank-scale-markers">
                    <span>100% (50k L)</span>
                    <span>75% (37.5k L)</span>
                    <span>50% (25k L)</span>
                    <span>25% (12.5k L)</span>
                  </div>

                  <div className="tank-level-badge">
                    <Droplet size={18} fill="#38bdf8" color="#38bdf8" />
                    <span>{reservoirCapacity}% Full</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.85rem' }}>
                <button 
                  onClick={triggerTankerRefill} 
                  className="sim-btn"
                  style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
                >
                  <RefreshCw size={14} /> Simulate Tanker Refill (+15%)
                </button>
                <button 
                  onClick={triggerMorningPeak} 
                  className="sim-btn"
                  style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
                >
                  <Waves size={14} /> Morning Peak Rush (-18%)
                </button>
              </div>
            </div>

            {/* Right: Reservoir Telemetry Explanations */}
            <div>
              <span className="section-tag">Macro Community Balancing</span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 850, color: 'white', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
                Automated Society Reservoir & Borewell Telemetry
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                Prevent surprise dry taps and emergency midnight water shortages. AquaTrack continuously balances bulk inflow against sum-of-flat individual meters.
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Current Reserve Volume</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#38bdf8' }}>{Math.round(50000 * (reservoirCapacity / 100)).toLocaleString()} L</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>≈ {((50000 * (reservoirCapacity / 100)) / (householdCount * 180)).toFixed(1)} Days Remaining</div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Inflow / Outflow Delta</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981' }}>+4.2 kL / hr</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Borewell Inflow Active</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Check size={16} color="#10b981" /> Automatic Tanker Delivery Reconciliation against digital delivery receipts
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Check size={16} color="#10b981" /> Low-reservoir SMS & Push alerts to Association Estate Managers
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Check size={16} color="#10b981" /> Mass Balance Analysis identifies underground pipe bursts between sump and buildings
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. DUAL VIEWPORT EXPERIENCE: RESIDENT APP VS ADMIN COCKPIT */}
      <section id="dualview" className="home-section">
        <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 2.5rem' }}>
          <span className="section-tag">Role-Based Experience</span>
          <h2 className="section-heading">Designed for Residents. Built for Administrators.</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Toggle between the Resident Smartphone Experience and the Society Management Cockpit.
          </p>

          <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.06)', borderRadius: '9999px', padding: '4px', marginTop: '1.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <button 
              className={`persona-toggle-btn ${personaView === 'resident' ? 'active' : ''}`}
              onClick={() => setPersonaView('resident')}
            >
              <Smartphone size={16} /> Resident Mobile View
            </button>
            <button 
              className={`persona-toggle-btn ${personaView === 'admin' ? 'active' : ''}`}
              onClick={() => setPersonaView('admin')}
            >
              <Building2 size={16} /> Society Admin Cockpit
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {personaView === 'resident' ? (
            <motion.div 
              key="resident"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
            >
              <div className="showcase-img-box">
                <img src="/images/resident-mobile-app.jpg" alt="Resident Water App" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">Resident Mobile Experience</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  Real-Time Control and Zero Billing Surprises
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Residents monitor their hourly water profile, receive instant phone alerts if an internal toilet flap leaks, and download official PDF bills in 1 click.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Check size={18} color="#10b981" /> <strong>Personal Conservation Score:</strong> Gamified benchmarks comparing your flat to society average.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Check size={18} color="#10b981" /> <strong>Instant Leak Alarm:</strong> Push notifications if continuous water flows while you're at work or asleep.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Check size={18} color="#10b981" /> <strong>Transparent Billing:</strong> Itemized metered liters, tier transitions, and shared square-foot costs.
                  </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                  <Link to="/login" className="btn-glow" style={{ fontSize: '0.95rem', padding: '0.85rem 1.75rem' }}>
                    Explore Resident Portal <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
            >
              <div className="showcase-img-box">
                <img src="/images/analytics-dashboard.jpg" alt="Society Admin Cockpit" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">Estate & Committee Cockpit</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  Command 500+ Flats With Complete Operational Clarity
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  From automated meter provisioning to one-click billing cycles, eliminate manual excel entry and save over 20 administrative hours every single month.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Check size={18} color="#10b981" /> <strong>Live Aggregation:</strong> Daily averages, top consumer rankings, and unresolved leaks on one screen.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Check size={18} color="#10b981" /> <strong>Bulk Ingestion Engine:</strong> Ingest hundreds of smart meter logs via CSV or direct IoT gateways.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Check size={18} color="#10b981" /> <strong>Automated Cycle Closing:</strong> Generate and finalize branded PDF invoices for all blocks in seconds.
                  </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                  <Link to="/dashboard" className="btn-glow" style={{ fontSize: '0.95rem', padding: '0.85rem 1.75rem' }}>
                    Launch Admin Cockpit <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 8. TABBED ECOSYSTEM: HARDWARE & SOFTWARE SHOWCASE */}
      <section id="features" className="home-section">
        <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto' }}>
          <span className="section-tag">Unified Infrastructure</span>
          <h2 className="section-heading">Engineered for Apartment Communities</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            From high-precision IoT hardware to automated billing and resident transparency, AquaTrack solves shared water management end-to-end.
          </p>
        </div>

        <div className="tabs-header" style={{ marginTop: '3rem' }}>
          <button 
            className={`tab-pill ${activeTab === 'metering' ? 'active' : ''}`}
            onClick={() => setActiveTab('metering')}
          >
            <Cpu size={16} /> Precision Smart Meters
          </button>
          <button 
            className={`tab-pill ${activeTab === 'digitaltwin' ? 'active' : ''}`}
            onClick={() => setActiveTab('digitaltwin')}
          >
            <Building2 size={16} /> 3D Digital Twin
          </button>
          <button 
            className={`tab-pill ${activeTab === 'anomaly' ? 'active' : ''}`}
            onClick={() => setActiveTab('anomaly')}
          >
            <BellRing size={16} /> Anomaly & Leak Guard
          </button>
          <button 
            className={`tab-pill ${activeTab === 'tariffs' ? 'active' : ''}`}
            onClick={() => setActiveTab('tariffs')}
          >
            <Sliders size={16} /> Conservation Tariffs
          </button>
          <button 
            className={`tab-pill ${activeTab === 'invoicing' ? 'active' : ''}`}
            onClick={() => setActiveTab('invoicing')}
          >
            <FileText size={16} /> One-Click Invoicing
          </button>
        </div>

        {/* Tab Content Display */}
        <AnimatePresence mode="wait">
          {activeTab === 'metering' && (
            <motion.div 
              key="metering"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
              style={{ marginTop: '1rem' }}
            >
              <div className="showcase-img-box">
                <img src="/images/smart-meter.jpg" alt="Ultrasonic Smart Meter" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">IoT Digital Telemetry</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  Ultrasonic Precision Down to the Single Liter
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Traditional mechanical water meters lose accuracy and jam with sediment. AquaTrack pairs with solid-state ultrasonic meters that calculate flow velocity using high-frequency transit sound waves without moving parts.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> 10-Year lithium battery life with wireless RF / LoRa / WiFi connectivity</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Bulk CSV ingestion for manual logging or automated gateway sync</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Automatic provisioning of meter IDs upon household registration</div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'digitaltwin' && (
            <motion.div 
              key="digitaltwin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
              style={{ marginTop: '1rem' }}
            >
              <div className="showcase-img-box">
                <img src="/images/digital-twin-building.jpg" alt="Digital Twin Building" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">Township Digital Twin</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  Holistic Cybernetic View of the Society Network
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Map underground piping, overhead reservoirs, pressure reducing valves (PRVs), and individual household inlets in a synchronized real-time virtual model.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Hydraulic mass balance verification across all risers</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Pressure spike warnings protecting older PVC pipes from rupturing</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Multi-block support for townships up to 2,500 units</div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'anomaly' && (
            <motion.div 
              key="anomaly"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
              style={{ marginTop: '1rem' }}
            >
              <div className="showcase-img-box">
                <img src="/images/analytics-dashboard.jpg" alt="Anomaly Dashboard" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">Predictive Anomaly Engine</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  Stop Underground Water Loss Before It Costs Thousands
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  A running toilet or leaking valve can waste up to 40,000 liters in a month. AquaTrack's AI Engine flags continuous flow anomalies and immediately notifies property managers.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Off-peak midnight flow velocity monitoring</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> One-click interactive alert resolution with audit log tracking</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Immediate visual color-coded badges in the Alert Centre</div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'tariffs' && (
            <motion.div 
              key="tariffs"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
              style={{ marginTop: '1rem' }}
            >
              <div className="showcase-img-box">
                <img src="/images/hero-smart-water.jpg" alt="Tiered Tariffs" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">Fair & Progressive Tariffs</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  Incentivize Conservation, Protect Family Budgets
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  When everyone pays a flat maintenance fee, conscious savers subsidize excessive wasters. AquaTrack's tiered tariffs bill base usage at low cost and step up progressively.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Configurable Tier 1 Limit & Tier 2 excess penalty rates</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Shared area bulk tanker cost apportionment by unit square footage</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Complete transparency eliminating resident payment disputes</div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'invoicing' && (
            <motion.div 
              key="invoicing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="showcase-row"
              style={{ marginTop: '1rem' }}
            >
              <div className="showcase-img-box">
                <img src="/images/resident-mobile-app.jpg" alt="Invoices Showcase" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div>
                <span className="section-tag">Instant PDF Generation</span>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
                  One-Click Billing Finalization & Branded PDF Bills
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  No more spending three days creating spreadsheets at month-end. Click "Finalize Billing Cycle" and AquaTrack automatically generates individual downloadable PDF bills.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Direct browser binary PDF download stream from Spring Boot</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Line-item breakdown of metered kL, base charges & adjustments</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Check size={18} color="#10b981" /> Automated email notifications to registered apartment residents</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 9. REAL-WORLD CASE STUDIES & VERIFIED RESULTS */}
      <section className="home-section" style={{ paddingTop: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 3rem' }}>
          <span className="section-tag">Proven Impact</span>
          <h2 className="section-heading">Verified Community Results</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Real outcomes from residential townships after switching to AquaTrack.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
          <div className="case-study-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem' }}>
              <Building2 size={18} /> Silver Oaks Towers • 240 Flats
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 850, color: '#10b981', marginBottom: '0.5rem' }}>-44%</div>
            <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>Monthly Water Tanker Expense</div>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.5 }}>
              "Before AquaTrack, our society bought 35 tankers weekly. Within 60 days of introducing tiered billing, residents fixed leaks and our tanker spend dropped from $4,800 to $2,600."
            </p>
          </div>

          <div className="case-study-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818cf8', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem' }}>
              <ShieldCheck size={18} /> Greenwood Heights • 180 Flats
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 850, color: '#38bdf8', marginBottom: '0.5rem' }}>18 Mins</div>
            <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>Concealed Main Rupture Detected</div>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.5 }}>
              "AquaTrack's AlertEngine flagged an unexplained 60 L/min flow under Block C at 3:15 AM. We isolated the valve in under 20 minutes, saving over 90,000 liters and preventing basement flooding."
            </p>
          </div>

          <div className="case-study-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem' }}>
              <Trophy size={18} /> Emerald Bay Township • 420 Flats
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 850, color: '#f59e0b', marginBottom: '0.5rem' }}>100%</div>
            <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>On-Time Maintenance Billing</div>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.5 }}>
              "Generating bills used to cause shouting matches in every General Body meeting. Now every owner gets a verifiable PDF with daily curves. Zero disputes in 14 months."
            </p>
          </div>
        </div>
      </section>

      {/* 10. ADVANCED COMMUNITY ROI CALCULATOR WITH CURRENCY TOGGLE */}
      <section id="calculator" className="home-section">
        <div className="interactive-calculator">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="section-tag">Interactive Community ROI Tool</span>
            <h2 className="section-heading">Estimate Your Community's Water & Cost Savings</h2>
            <p className="section-desc" style={{ margin: '0 auto' }}>
              Adjust the sliders below to see the estimated environmental and financial impact of AquaTrack for your property.
            </p>

            <div style={{ display: 'inline-flex', gap: '0.5rem', marginTop: '1.25rem', background: 'rgba(255,255,255,0.06)', padding: '4px', borderRadius: '8px' }}>
              {(['$', '₹', '€'] as const).map(c => (
                <button 
                  key={c}
                  onClick={() => setCurrency(c)}
                  style={{ 
                    padding: '4px 12px', 
                    borderRadius: '6px', 
                    border: 'none', 
                    background: currency === c ? '#38bdf8' : 'transparent', 
                    color: currency === c ? '#0f172a' : '#94a3b8', 
                    fontWeight: 700, 
                    cursor: 'pointer' 
                  }}
                >
                  {c} {c === '$' ? 'USD' : c === '₹' ? 'INR' : 'EUR'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3.5rem', alignItems: 'center' }}>
            <div>
              {/* Slider 1: Total Households */}
              <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <label style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '1.05rem' }}>Total Households in Complex</label>
                  <span style={{ color: '#38bdf8', fontWeight: 800, fontSize: '1.2rem' }}>{householdCount} Units</span>
                </div>
                <input 
                  type="range" 
                  min="20" 
                  max="600" 
                  step="10" 
                  value={householdCount} 
                  onChange={(e) => setHouseholdCount(Number(e.target.value))}
                  style={{ width: '100%', height: '8px', accentColor: '#38bdf8', cursor: 'pointer', borderRadius: '4px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                  <span>20 Units</span>
                  <span>600 Units</span>
                </div>
              </div>

              {/* Slider 2: Average Monthly Consumption */}
              <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <label style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '1.05rem' }}>Avg Monthly Usage per Household</label>
                  <span style={{ color: '#818cf8', fontWeight: 800, fontSize: '1.2rem' }}>{avgUsage} kL / month</span>
                </div>
                <input 
                  type="range" 
                  min="5" 
                  max="50" 
                  step="1" 
                  value={avgUsage} 
                  onChange={(e) => setAvgUsage(Number(e.target.value))}
                  style={{ width: '100%', height: '8px', accentColor: '#818cf8', cursor: 'pointer', borderRadius: '4px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                  <span>5 kL</span>
                  <span>50 kL</span>
                </div>
              </div>

              {/* Slider 3: Tanker Reliance */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <label style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '1.05rem' }}>Tanker Purchase Reliance</label>
                  <span style={{ color: '#f59e0b', fontWeight: 800, fontSize: '1.2rem' }}>{tankerReliance}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  step="5" 
                  value={tankerReliance} 
                  onChange={(e) => setTankerReliance(Number(e.target.value))}
                  style={{ width: '100%', height: '8px', accentColor: '#f59e0b', cursor: 'pointer', borderRadius: '4px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                  <span>0% (Full Municipal)</span>
                  <span>100% (Full Tankers)</span>
                </div>
              </div>
            </div>

            {/* Projected Financial Return Box */}
            <div style={{ background: 'rgba(15, 23, 42, 0.95)', borderRadius: '1.75rem', padding: '2.5rem', border: '1px solid rgba(56, 189, 248, 0.35)', boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}>
              <div style={{ marginBottom: '1.75rem' }}>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Estimated Annual Water Conserved</div>
                <div style={{ fontSize: '2.8rem', fontWeight: 850, color: '#38bdf8', marginTop: '0.25rem', letterSpacing: '-0.02em' }}>
                  {annualWaterSavedLiters.toLocaleString()} <span style={{ fontSize: '1.1rem', color: '#cbd5e1' }}>Liters</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#38bdf8', marginTop: '0.25rem' }}>
                  ≈ {olympicPools} Olympic-sized swimming pools saved per year!
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem', marginBottom: '1.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Annual Community Savings</div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 850, color: '#10b981', marginTop: '0.25rem', letterSpacing: '-0.02em' }}>
                    {currency}{annualCostSaved.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Full Payback Period</div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 850, color: '#f59e0b', marginTop: '0.25rem', letterSpacing: '-0.02em' }}>
                    {estimatedPaybackMonths} <span style={{ fontSize: '1rem', color: '#cbd5e1' }}>Mo</span>
                  </div>
                </div>
              </div>

              <div style={{ paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> Based on 32% average conservation achieved in metered communities.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FAQ ACCORDION */}
      <section id="faq" className="home-section" style={{ paddingTop: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto' }}>
          <span className="section-tag">Frequently Answered</span>
          <h2 className="section-heading">Common Questions About AquaTrack</h2>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Everything you need to know about implementing precision water management for your residential society.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, i) => (
            <div key={i} className="faq-item">
              <div 
                className="faq-question"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span>{faq.q}</span>
                <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown size={20} color="#38bdf8" />
                </motion.div>
              </div>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="faq-answer">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* 12. ENTERPRISE CTA BANNER */}
      <section className="home-section" style={{ paddingTop: '1rem' }}>
        <div className="cta-banner">
          <h2 style={{ fontSize: '3.2rem', fontWeight: 850, color: 'white', marginBottom: '1rem', letterSpacing: '-0.025em' }}>
            Ready to Modernize Your Community's Water?
          </h2>
          <p style={{ fontSize: '1.2rem', color: '#cbd5e1', maxWidth: '700px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
            Join forward-thinking residential communities cutting water waste, eliminating disputes, and saving money with AquaTrack.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-glow" style={{ fontSize: '1.05rem', padding: '1rem 2.5rem' }}>
              Create Society Account <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard" className="btn-glass" style={{ fontSize: '1.05rem', padding: '1rem 2.25rem' }}>
              Explore Live Management App
            </Link>
          </div>
        </div>
      </section>

      {/* 13. ENTERPRISE FOOTER */}
      <footer className="home-footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1250px', margin: '0 auto', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 800, fontSize: '1.2rem', color: 'white' }}>
            <div style={{ backgroundColor: '#6366f1', color: 'white', padding: '0.35rem', borderRadius: '0.5rem', display: 'flex' }}>
              <Droplet size={18} fill="white" />
            </div>
            AquaTrack Water Intelligence OS
          </div>
          <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap' }}>
            <a href="#pipeline" style={{ color: '#94a3b8', textDecoration: 'none' }}>Architecture</a>
            <a href="#simulator" style={{ color: '#94a3b8', textDecoration: 'none' }}>Live Simulator</a>
            <a href="#dualview" style={{ color: '#94a3b8', textDecoration: 'none' }}>Resident View</a>
            <a href="#calculator" style={{ color: '#94a3b8', textDecoration: 'none' }}>ROI Tool</a>
            <Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/register" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600 }}>Create Account</Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            <span className="pulsing-beacon">
              <span></span>
              <span></span>
            </span>
            <span>All Systems Operational (PostgreSQL 16 + REST v2)</span>
          </div>
        </div>
        <div style={{ marginTop: '2rem', fontSize: '0.82rem', color: '#475569', display: 'flex', justifyContent: 'space-between', maxWidth: '1250px', margin: '2rem auto 0', flexWrap: 'wrap', gap: '1rem' }}>
          <div>© {new Date().getFullYear()} AquaTrack Water Intelligence Platform. Enterprise Edition.</div>
          <div>Built with Spring Boot 3 & React 18 • High-Precision IoT Water Management</div>
        </div>
      </footer>
    </div>
  );
}
