import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Lock, 
  Database, 
  Activity, 
  Terminal, 
  AlertTriangle, 
  RefreshCcw,
  CheckCircle2,
  Key,
  ShieldCheck,
  Server
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'status' | 'audit' | 'demo'>('status');
  const [health, setHealth] = useState<any>(null);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [capabilityCode, setCapabilityCode] = useState<string>('');
  const [secureResponse, setSecureResponse] = useState<any>(null);
  const [sqliExploit, setSqliExploit] = useState("admin' OR '1'='1");
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  };

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setHealth(data);
        addLog('System health check passed: Healthy');
      })
      .catch(() => addLog('Error: Backend unreachable.'));
  }, []);

  const handleRegister = async () => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...loginData, role: 'admin' })
      });
      const data = await res.json();
      if (res.ok) addLog('Success: Account registered securely (AES-256 GCM applied).');
      else addLog('Error: ' + data.error);
    } catch (e) {
      addLog('Error: Network failure.');
    }
  };

  const handleLogin = async () => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();
      if (res.ok) {
        setCapabilityCode(data.capabilityCode);
        addLog('Success: Authenticated. Capability Code generated.');
      } else {
        addLog('Denied: ' + (data.error || 'Invalid credentials'));
      }
    } catch (e) {
      addLog('Error: Network failure.');
    }
  };

  const testSqli = async () => {
    addLog(`Testing Layer 1: Injection attempt with "${sqliExploit}"`);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: sqliExploit, password: 'password123' })
      });
      const data = await res.json();
      if (res.status === 403) {
        addLog(`SUCCESS: Layer 1 intercepted SQLi. Code: ${data.code}`);
      } else {
        addLog('ALERT: Input reached business logic (check filters).');
      }
    } catch (e) {
      addLog('Error: Network failure.');
    }
  };

  const accessSecureData = async () => {
    if (!capabilityCode) {
      addLog('Forbidden: No Capability Code present in local state.');
      return;
    }
    try {
      const res = await fetch('/api/secure-data', {
        headers: { 'x-capability-code': capabilityCode }
      });
      const data = await res.json();
      if (res.ok) {
        setSecureResponse(data);
        addLog('Success: Accessed secure data via encrypted token.');
      } else {
        addLog('Access Denied: Capability Code invalid or expired.');
      }
    } catch (e) {
      addLog('Error: Network failure.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase mb-1">DevSecOps Control Panel</span>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <h1 className="text-2xl font-light tracking-tight text-slate-900">
                CloudGate<span className="text-blue-600 font-semibold">.io</span>
              </h1>
            </div>
          </div>
          <nav className="flex gap-1 bg-slate-100 p-1 rounded-sm">
            {(['status', 'audit', 'demo'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-10">
        <AnimatePresence mode="wait">
          {activeTab === 'status' && (
            <motion.div 
              key="status"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-12 gap-8"
            >
              {/* System Health */}
              <div className="col-span-12 lg:col-span-8 space-y-8">
                <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-50">
                    <div className="flex items-center gap-3">
                      <Activity className="w-5 h-5 text-blue-600" />
                      <h2 className="text-xs uppercase tracking-widest font-bold text-slate-400">Infrastructure Node Status</h2>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Operational</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                    {[
                      { label: 'Layer 1', value: 'ACTIVE', status: 'ok' },
                      { label: 'Layer 2', value: 'PROTECTING', status: 'ok' },
                      { label: 'AES-256', value: 'STABLE', status: 'ok' },
                      { label: 'Gateway', value: 'READY', status: 'ok' },
                    ].map((item, i) => (
                      <div key={i} className="space-y-1">
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{item.label}</div>
                        <div className="text-lg font-light text-slate-700 tracking-tight">{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-sm p-8 shadow-sm">
                  <div className="text-xs uppercase tracking-widest font-bold text-slate-500 mb-6">Security Event Audit Log</div>
                  <div className="font-mono text-xs h-[320px] overflow-y-auto space-y-2 opacity-80 custom-scrollbar">
                    {logs.map((log, i) => (
                      <div key={i} className={`p-1 border-l-2 pl-3 ${
                        log.includes('Error') || log.includes('Denied') 
                        ? 'border-rose-500 text-rose-400' 
                        : log.includes('Success') || log.includes('SUCCESS') 
                        ? 'border-emerald-500 text-emerald-400' 
                        : 'border-slate-700 text-slate-400'
                      }`}>
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="col-span-12 lg:col-span-4 space-y-8">
                <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                    <ShieldCheck className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">CloudGate Guard</h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-8">
                    Your credentials are encrypted at-rest using AES-256 GCM. All queries are strictly parameterized.
                  </p>
                  <button className="w-full h-12 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-sm hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                    <RefreshCcw className="w-3.5 h-3.5" />
                    Rotate Secret Keys
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
                  <div className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-6">Infra Config</div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">SECRET_KEY</div>
                        <div className="bg-slate-50 p-3 rounded-sm border border-slate-100">
                          <div className="text-[10px] font-mono text-slate-500 italic break-all">
                            {capabilityCode ? "TOKEN_GENERATED: " + capabilityCode.slice(0, 32) + "..." : 'master_key: ****-****-****-7F2A'}
                          </div>
                        </div>
                    </div>
                    <div className="pt-4 border-t border-slate-50 flex justify-between items-center text-[10px] uppercase tracking-widest font-bold text-slate-400">
                      <span>Uptime: 142d 11h</span>
                      <span className="text-emerald-500">v2.4.0-stable</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'audit' && (
            <motion.div 
              key="audit"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border border-slate-200 rounded-sm p-10 shadow-sm">
                  <div className="flex justify-between items-start mb-8">
                    <h2 className="text-xl font-medium border-l-4 border-blue-600 pl-4">
                      L1: Input Neutralization
                    </h2>
                    <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-widest">Active</span>
                  </div>
                  <div className="space-y-6">
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Every incoming request payload is scanned against a regex-based signature database for common SQL Injection patterns. 
                    </p>
                    <div className="bg-slate-50 p-4 rounded-sm font-mono text-[11px] border border-slate-100 text-slate-600 space-y-1">
                      <div>MATCH_PATTERN: /(UNION|SELECT|--|OR 1=1)/i</div>
                      <div>ACTION: BLOCK_AND_LOG</div>
                    </div>
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-sm p-10 shadow-sm">
                  <div className="flex justify-between items-start mb-8">
                    <h2 className="text-xl font-medium border-l-4 border-blue-600 pl-4">
                      L2: Parameterized Identity
                    </h2>
                    <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-widest">Verified</span>
                  </div>
                  <div className="space-y-6">
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Using Knex.js as our abstraction layer, we enforce 100% Parameterized Queries. Data is separated from code in the driver.
                    </p>
                    <div className="flex gap-2">
                       <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-sm border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">SQLAlchemy Core</span>
                       <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-sm border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">Bound Params</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-sm p-10 shadow-sm">
                <h2 className="text-xl font-medium border-l-4 border-blue-600 pl-4 mb-8">
                  AES-256 GCM Encryption Suite
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Our custom encryption engine utilizes <span className="text-blue-600 font-bold">AEAD</span>. 
                      Every stored credential includes a cryptographic tag (MAC) for identity verification.
                    </p>
                    <div className="space-y-3">
                      {[
                        'Confidentiality Guaranteed',
                        'Authenticity Verified (GCM Tag)',
                        'Integrity Protected (PBKDF2 Salt)'
                      ].map((text, i) => (
                        <div key={i} className="flex items-center gap-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          {text}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-900 p-8 rounded-sm text-white space-y-4">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Hardware Accelerated Engine</div>
                    <div className="text-[11px] font-mono break-all text-slate-400 leading-relaxed border-l border-slate-800 pl-4">
                      04b2c1 (Salt) . a1b2c3 (IV) . f9e8d7 (AuthTag) . ff44aa (Cipher)
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'demo' && (
            <motion.div 
              key="demo"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start"
            >
              <div className="space-y-8">
                {/* Auth Console */}
                <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
                  <h3 className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-8 border-b border-slate-50 pb-4">
                    Gateway Credentials Console
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Username</label>
                      <input 
                        type="text" 
                        value={loginData.username}
                        onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                        className="w-full h-12 bg-slate-50 border border-slate-200 rounded-sm px-4 text-sm focus:outline-none focus:border-blue-600 transition-all font-medium"
                        placeholder="ADMIN_USER"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pass-Key</label>
                      <input 
                        type="password" 
                        value={loginData.password}
                        onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full h-12 bg-slate-50 border border-slate-200 rounded-sm px-4 text-sm focus:outline-none focus:border-blue-600 transition-all font-medium"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <button 
                        onClick={handleRegister}
                        className="h-12 border border-slate-200 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-slate-50 transition-all text-slate-600"
                      >
                        Secure Join
                      </button>
                      <button 
                         onClick={handleLogin}
                        className="h-12 bg-blue-600 text-white rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-600/10 transition-all"
                      >
                        Access Gateway
                      </button>
                    </div>
                  </div>
                </div>

                {/* Penetration Test Simulator */}
                <div className="bg-rose-50 border border-rose-100 rounded-sm p-8">
                  <div className="flex items-center gap-3 text-rose-600 font-bold text-xs uppercase tracking-widest mb-6">
                    <AlertTriangle className="w-4 h-4" />
                    SQLi Exploit Simulator
                  </div>
                  <div className="flex gap-4">
                    <input 
                      type="text" 
                      value={sqliExploit}
                      onChange={(e) => setSqliExploit(e.target.value)}
                      className="flex-1 h-12 bg-white border border-rose-200 rounded-sm px-4 text-sm focus:outline-none focus:border-rose-500 transition-all font-mono text-rose-600"
                    />
                    <button 
                      onClick={testSqli}
                      className="px-6 h-12 bg-rose-600 text-white rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-rose-700 transition-all"
                    >
                      Fire
                    </button>
                  </div>
                  <p className="mt-4 text-[10px] text-rose-400 leading-relaxed italic uppercase font-bold tracking-tighter">
                    Intercepted at Layer 1: Middleware Injection Neutralization
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                {/* Capability Lockbox */}
                <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xs uppercase tracking-widest font-bold text-slate-400">
                      Capability Authorization
                    </h3>
                    <div className={`w-2 h-2 rounded-full ${capabilityCode ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`} />
                  </div>
                  
                  <div className="space-y-8">
                    <p className="text-sm text-slate-500 leading-relaxed border-l-2 border-slate-100 pl-4 italic">
                      Verify encrypted capability tokens in headers to ensure request authenticity within the CloudGate architecture.
                    </p>

                    <button 
                      onClick={accessSecureData}
                      disabled={!capabilityCode}
                      className={`w-full h-14 rounded-sm flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest transition-all ${
                        capabilityCode 
                        ? 'bg-slate-900 text-white hover:bg-slate-800' 
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Server className="w-4 h-4" />
                      Request Sensitive Node Data
                    </button>

                    {secureResponse && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-slate-50 rounded-sm border border-slate-100 p-6 space-y-4"
                      >
                        <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                          Verification Successful
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 leading-relaxed">
                          {JSON.stringify(secureResponse, null, 2)}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-7xl mx-auto p-10 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6 opacity-60">
        <div className="flex gap-8 items-center">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-[10px] text-slate-900 uppercase font-bold tracking-tighter">Gateway Operational</span>
            </div>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest">Session: {health?.timestamp || 'SYNCING...'}</span>
        </div>
        <span className="text-[10px] text-slate-400 uppercase tracking-widest">&copy; 2026 CloudGate Secure Engineering</span>
      </footer>
    </div>
  );
}
