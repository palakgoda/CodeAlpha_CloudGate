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
  Server,
  ChevronRight,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const API_BASE = "";

export default function App() {
  const [activeTab, setActiveTab] = useState<'status' | 'audit' | 'portal'>('status');
  const [health, setHealth] = useState<any>(null);
  const [regData, setRegData] = useState({ identifier: '', secret_data: '' });
  const [logs, setLogs] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [securityAlert, setSecurityAlert] = useState(false);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  };

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/health`);
        const data = await res.json();
        setHealth(data);
        addLog('System health check passed: ' + data.engine);
      } catch (e) {
        addLog('Error: Backend unreachable on port 8080.');
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRegister = async () => {
    if (!regData.identifier || !regData.secret_data) {
      addLog('Error: All fields are required for registration.');
      return;
    }
    
    setIsSubmitting(true);
    addLog(`Initiating secure registration for identifier: ${regData.identifier}`);
    
    try {
      const res = await fetch(`${API_BASE}/auth/register-capability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regData)
      });
      const data = await res.json();
      
      if (res.ok) {
        addLog(`Success: ${data.message}`);
        setRegData({ identifier: '', secret_data: '' });
      } else {
        if (res.status === 403) {
          addLog(`SECURITY ALERT: ${data.detail}`);
          setSecurityAlert(true);
        } else {
          addLog(`Error: ${data.detail || 'Registration failed'}`);
        }
      }
    } catch (e) {
      addLog('Error: Network failure. Ensure FastAPI is running on port 8080.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      {/* Premium Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-[0.3em] text-blue-600/60 uppercase mb-0.5">Quantum Security Mesh</span>
            <div className="flex items-center gap-2.5">
              <div className="bg-slate-900 p-1.5 rounded-lg">
                <Shield className="w-5 h-5 text-blue-400" />
              </div>
              <h1 className="text-2xl font-light tracking-tight text-slate-900">
                Cloud<span className="font-semibold">Gate</span>
              </h1>
            </div>
          </div>
          
          <nav className="hidden md:flex gap-2 bg-slate-100 p-1 rounded-xl">
            {(['status', 'audit', 'portal'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  activeTab === tab 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-100">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">v2.4.0 Live</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        <AnimatePresence mode="wait">
          {activeTab === 'status' && (
            <motion.div 
              key="status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-12 gap-8"
            >
              {/* Main Dashboard Section */}
              <div className="col-span-12 lg:col-span-8 space-y-8">
                {/* Real-time Audit Feed */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                  <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                    <div className="flex items-center gap-2.5">
                      <Terminal className="w-4 h-4 text-blue-400" />
                      <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">Real-time Audit Feed</h2>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                    </div>
                  </div>
                  <div className="p-6 font-mono text-xs h-[400px] overflow-y-auto space-y-2.5 custom-scrollbar bg-[radial-gradient(circle_at_top_right,rgba(30,41,59,1),rgba(15,23,42,1))]">
                    {logs.length === 0 && (
                      <div className="text-slate-600 italic">Awaiting secure events...</div>
                    )}
                    {logs.map((log, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={i} 
                        className={`p-2 rounded-md border-l-4 ${
                          log.includes('Error') || log.includes('ALERT') 
                          ? 'bg-rose-500/5 border-rose-500 text-rose-400' 
                          : log.includes('Success') 
                          ? 'bg-emerald-500/5 border-emerald-500 text-emerald-400' 
                          : 'bg-slate-800/20 border-slate-700 text-slate-400'
                        }`}
                      >
                        <span className="opacity-50 mr-2 font-light"># {logs.length - i}</span>
                        {log}
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Infrastructure Snapshot */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { icon: ShieldCheck, label: 'L1 Shield', status: securityAlert ? 'High Alert' : 'Active', color: securityAlert ? 'rose' : 'blue' },
                    { icon: Lock, label: 'AES-256', status: 'Stable', color: 'emerald' },
                    { icon: Database, label: 'Firestore', status: 'Connected', color: 'blue' },
                  ].map((stat, i) => (
                    <div key={i} className={`bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group ${stat.color === 'rose' ? 'ring-2 ring-rose-500/20' : ''}`}>
                      <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">{stat.label}</div>
                      <div className="text-lg font-medium text-slate-900">{stat.status}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sidebar Section */}
              <div className="col-span-12 lg:col-span-4 space-y-8">
                <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
                  <div className="relative">
                    <h3 className="text-lg font-medium text-slate-900 mb-2">Gate Status</h3>
                    <p className="text-sm text-slate-500 leading-relaxed mb-6">
                      {securityAlert 
                        ? "Critical threat detected. Layer 1 Interceptor has locked the node and blocked malicious payload injection."
                        : "System operational under current security policies. All traffic is being monitored for injection vectors."
                      }
                    </p>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-400">Response Time</span>
                        <span className="text-slate-900">14ms</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full w-[85%] rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                  <h3 className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-6">Active Encryption</h3>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6 font-mono text-[10px] text-slate-500">
                    <div className="flex justify-between mb-2">
                      <span className="text-blue-600/60 font-bold">ALGO:</span>
                      <span>AES-256-GCM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-600/60 font-bold">KEY_ROTATION:</span>
                      <span>Enabled</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setSecurityAlert(false);
                      addLog("System reset: Credentials rotated and security logs cleared.");
                    }}
                    className="w-full py-4 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 group"
                  >
                    <RefreshCcw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                    Rotate Credentials
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'portal' && (
            <motion.div 
              key="portal"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-xl shadow-slate-200/50">
                <div className="text-center mb-12">
                  <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <UserPlus className="w-10 h-10 text-blue-600" />
                  </div>
                  <h2 className="text-3xl font-light text-slate-900 mb-2">Capability Portal</h2>
                  <p className="text-slate-500">Register new secure access nodes with end-to-end encryption.</p>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Node Identifier</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Database className="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                      </div>
                      <input 
                        type="text" 
                        value={regData.identifier}
                        onChange={(e) => setRegData(prev => ({ ...prev, identifier: e.target.value }))}
                        className="w-full h-14 bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 text-sm focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                        placeholder="NODE_UUID_OR_ALIAS"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Secret Capability Data</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                      </div>
                      <input 
                        type="password" 
                        value={regData.secret_data}
                        onChange={(e) => setRegData(prev => ({ ...prev, secret_data: e.target.value }))}
                        className="w-full h-14 bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 text-sm focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                        placeholder="••••••••••••••••"
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      onClick={handleRegister}
                      disabled={isSubmitting}
                      className={`w-full h-16 bg-blue-600 text-white rounded-2xl text-sm font-bold uppercase tracking-[0.2em] shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isSubmitting ? (
                        <RefreshCcw className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Key className="w-5 h-5" />
                          Secure & Deploy Node
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-4 py-6 px-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                    <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic uppercase tracking-tighter">
                      Layer 1 Interceptor active: Any SQLi patterns in the identifier or data will trigger an immediate 403 blockade.
                    </p>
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
                <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-full -mr-12 -mt-12" />
                   <h2 className="text-xl font-medium border-l-4 border-blue-600 pl-4 mb-6 relative">
                      Injection Neutralization (L1)
                    </h2>
                    <p className="text-sm text-slate-500 leading-relaxed mb-8 relative">
                      Dynamic regex analysis intercepts high-risk payloads before they reach the data orchestration layer.
                    </p>
                    <div className="bg-slate-900 p-6 rounded-2xl font-mono text-[11px] text-blue-400 space-y-1.5 shadow-inner">
                      <div className="text-slate-500"># Current Block List</div>
                      <div>/UNION\s+SELECT/i</div>
                      <div>/DROP\s+TABLE/i</div>
                      <div>/OR\s+['"]?\d+/i</div>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/50 rounded-full -mr-12 -mt-12" />
                   <h2 className="text-xl font-medium border-l-4 border-emerald-500 pl-4 mb-6 relative">
                      Cryptographic GCM (L2)
                    </h2>
                    <p className="text-sm text-slate-500 leading-relaxed mb-8 relative">
                      Credentials undergo AES-256 Galois/Counter Mode encryption, ensuring both confidentiality and data authenticity.
                    </p>
                    <div className="flex gap-2 relative">
                       <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">AEAD Standard</span>
                       <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">PBKDF2 Salted</span>
                    </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-sm">
                <div className="flex flex-col md:flex-row items-center gap-12">
                  <div className="flex-1 space-y-6">
                    <h2 className="text-2xl font-light text-slate-900 italic underline decoration-blue-600/30 underline-offset-8">
                      Security Architecture Principles
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        'Zero-Trust Identification',
                        'Parameterized Drivers',
                        'Cryptographic Integrity',
                        'Real-time Threat Feeds'
                      ].map((p, i) => (
                        <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="w-full md:w-80 bg-slate-900 p-8 rounded-3xl shadow-2xl relative group overflow-hidden">
                    <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Server className="w-12 h-12 text-blue-500/20 absolute -bottom-2 -right-2 rotate-12" />
                    <div className="relative">
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-4">Node Capability</div>
                      <div className="font-mono text-[10px] text-slate-400 leading-loose">
                        SEC_LEVEL: {securityAlert ? '0x99' : '0x07'}<br/>
                        ENC_MODE: GCM_256<br/>
                        AUTH_TAG: {securityAlert ? 'UNVERIFIED' : 'VERIFIED'}<br/>
                        {securityAlert ? (
                          <span className="text-rose-500 animate-pulse font-bold">ACCESS: DENIED</span>
                        ) : (
                          <span className="text-emerald-500">ACCESS: GRANTED</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8 opacity-60">
        <div className="flex gap-10 items-center">
            <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-[10px] text-slate-900 uppercase font-bold tracking-tighter">Gateway Operational</span>
            </div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-3 h-3" />
              Node Health: {health?.status || 'Active'}
            </div>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest">&copy; 2026 CloudGate Secure Engineering</span>
          <div className="h-4 w-px bg-slate-200 hidden md:block" />
          <div className="flex gap-4">
            <Shield className="w-3.5 h-3.5 text-slate-300" />
            <Lock className="w-3.5 h-3.5 text-slate-300" />
            <Database className="w-3.5 h-3.5 text-slate-300" />
          </div>
        </div>
      </footer>
    </div>
  );
}
