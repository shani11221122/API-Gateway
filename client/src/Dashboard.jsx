import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from './api';
import Toast from './components/Toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { io } from 'socket.io-client';

const maskKey = (key) => `${key.slice(0, 8)}••••••••••••${key.slice(-6)}`;

export default function Dashboard() {
  const [keys, setKeys] = useState([]);
  const [keyName, setKeyName] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [revealed, setRevealed] = useState({}); // revealed key ids
  const [toast, setToast] = useState(null);
  const [chartData, setChartData] = useState([]); // Chart ke data ke liye state
  const [chartLoading, setChartLoading] = useState(true);
  const navigate = useNavigate();

  const notify = (type, message) => setToast({ type, message });

  const fetchKeys = useCallback(async () => {
    try {
      const { data } = await API.get('/keys');
      setKeys(data);
      setLoading(false);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        notify('error', err.response?.data?.error || 'Failed to load keys.');
        setLoading(false);
      }
    }
  }, [navigate]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const { data } = await API.get('/analytics');

      // Raw logs ko Daily Requests mein group karna
      const groupedData = data.reduce((acc, log) => {
        // Date ko 'Aug 27' format mein convert karna
        const dateStr = format(new Date(log.createdAt), 'MMM dd');

        const existing = acc.find((item) => item.date === dateStr);
        if (existing) {
          existing.requests += 1;
        } else {
          acc.push({ date: dateStr, requests: 1 });
        }
        return acc;
      }, []);

      setChartData(groupedData);
      setChartLoading(false);
    } catch (err) {
      console.error('Error fetching analytics', err);
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchKeys();
    fetchAnalytics();

    // Backend Socket Server se connect karein (Dashboard ko live banane ke liye)
    const socket = io('http://localhost:5000');

    // Token decode kar ke user ki ID nikalein (sirf uski keys ka data live aaye)
    const token = localStorage.getItem('token');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1])); // JWT se user ID nikalna
      const userId = payload.user?.id; // Is project ka JWT: { user: { id } }

      if (userId) {
        // Apne specific update event ka intezar karein
        socket.on(`live_update_${userId}`, () => {
          console.log("🔥 Live API Request Received! Updating Chart...");
          fetchAnalytics(); // Naya data database se mangwa lein chart ke liye
        });
      }
    }

    // Component band hone par socket disconnect kar dein
    return () => socket.disconnect();
  }, [fetchKeys, fetchAnalytics, navigate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!keyName.trim()) {
      notify('error', 'Please give your key a name.');
      return;
    }
    setCreating(true);
    try {
      await API.post('/keys/generate', { name: keyName.trim() });
      setKeyName('');
      notify('success', 'API key generated successfully!');
      await fetchKeys();
    } catch (err) {
      notify('error', err.response?.data?.error || 'Failed to generate key.');
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const copyKey = async (key) => {
    try {
      await navigator.clipboard.writeText(key);
      notify('success', 'API key copied to clipboard.');
    } catch {
      notify('error', 'Could not copy key.');
    }
  };

  const toggleReveal = (id) =>
    setRevealed((r) => ({ ...r, [id]: !r[id] }));

  return (
    <div className="relative min-h-screen bg-animated overflow-hidden">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="absolute inset-0 grid-overlay" />
      <div className="absolute -top-40 -left-40 w-[24rem] h-[24rem] rounded-full bg-indigo-600/20 blur-[90px] float-slow" />
      <div className="absolute -bottom-40 -right-40 w-[26rem] h-[26rem] rounded-full bg-cyan-500/15 blur-[90px] float-slower" />

      {/* ---------- Navbar ---------- */}
      <header className="relative z-10 glass-strong border-x-0 border-t-0 border-white/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/40">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold leading-none">API Gateway</p>
              <p className="text-white/40 text-xs mt-1">Developer Console</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition border border-white/10 hover:border-rose-400/40 group"
          >
            <svg className="w-4 h-4 group-hover:text-rose-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>
            Logout
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-10">

        {/* Welcome */}
        <div className="animate-fade-up">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Developer <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-white/45 mt-2">Generate and manage your API keys with ease.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          {[
            {
              label: 'Total API Keys', value: keys.length,
              icon: (<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></svg>),
              delay: '0.15s'
            },
            {
              label: 'Status', value: 'Operational',
              icon: (<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4 12 14.01l-3-3" /></svg>),
              delay: '0.2s'
            },
            {
              label: 'Plan', value: 'Free',
              icon: (<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>),
              delay: '0.25s'
            },
          ].map((s) => (
            <div key={s.label} className="glass rounded-2xl p-5 animate-fade-up card-lift" style={{ animationDelay: s.delay }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/45 text-xs font-medium">{s.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{s.value}</p>
                </div>
                <span className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-300">{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Analytics Chart */}
        <div className="glass rounded-3xl p-7 mt-8 animate-fade-up" style={{ animationDelay: '0.25s' }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v16a2 2 0 002 2h16" /><path d="M7 13l3-3 4 4 5-5" /></svg>
                </span>
                API Traffic
              </h2>
              <p className="text-sm text-white/40 mt-1">Daily request volume across all your API keys.</p>
            </div>
            <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-white/70">
              {chartData.length > 0
                ? `${chartData.reduce((sum, d) => sum + d.requests, 0)} total requests`
                : 'No data'}
            </span>
          </div>

          <div className="h-72 w-full">
            {chartLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="loading-bar h-2 w-40 rounded-full bg-white/10" />
              </div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.15)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                    dy={6}
                  />
                  <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ stroke: 'rgba(129,140,248,0.4)', strokeWidth: 1 }}
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '13px',
                      boxShadow: '0 16px 40px -12px rgb(0 0 0 / 0.6)',
                    }}
                    labelStyle={{ color: '#94A3B8', fontWeight: 600 }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="requests"
                    stroke="#818CF8"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#818CF8', strokeWidth: 2, stroke: '#0b0f1a' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v16a2 2 0 002 2h16" /><path d="M7 13l3-3 4 4 5-5" /></svg>
                </div>
                <div>
                  <p className="text-white/55 font-medium">No traffic data available yet</p>
                  <p className="text-sm text-white/35 mt-1">Use your API Key with <code className="font-mono text-indigo-300/70 bg-white/5 px-1.5 py-0.5 rounded">/v1</code> to see your charts here!</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Generate form */}
        <div className="border-gradient rounded-3xl p-7 mt-8 animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            </span>
            Generate new API key
          </h2>
          <form onSubmit={handleCreate} className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="e.g., Production Server"
              className="field flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/25 transition"
            />
            <button
              type="submit"
              disabled={creating}
              className="btn-premium px-6 py-3 rounded-2xl font-semibold text-white disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {creating ? (
                <span className="flex items-center justify-center gap-2 relative z-10">
                  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating...
                </span>
              ) : (
                <span className="relative z-10">Generate Key</span>
              )}
            </button>
          </form>
        </div>


        {/* Keys list */}
        <div className="glass rounded-3xl mt-8 overflow-hidden animate-fade-up" style={{ animationDelay: '0.35s' }}>
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Your API Keys</h2>
            <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-white/70">{keys.length} total</span>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="loading-bar h-14 rounded-xl bg-white/5" />
              ))}
            </div>
          ) : keys.length === 0 ? (
            <div className="p-12 text-center text-white/40">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></svg>
              </div>
              <p className="font-medium text-white/60">No API keys yet</p>
              <p className="text-sm mt-1">Generate your first key above to get started.</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {keys.map((k, i) => {
                const isOpen = revealed[k.id];
                const display = isOpen ? k.key : maskKey(k.key);
                return (
                  <li
                    key={k.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 hover:bg-white/5 transition-colors animate-fade-up"
                    style={{ animationDelay: `${0.05 * i}s` }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{k.name || 'Untitled Key'}</p>
                      <p className="font-mono text-sm text-white/40 truncate mt-1">{display}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-white/40">
                        {new Date(k.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                      <button
                        onClick={() => toggleReveal(k.id)}
                        className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition" title={isOpen ? 'Hide key' : 'Show key'}
                      >
                        {isOpen ? (
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><path d="M1 1l22 22" /></svg>
                        ) : (
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                        )}
                      </button>
                      <button
                        onClick={() => copyKey(k.key)}
                        className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition" title="Copy key"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

