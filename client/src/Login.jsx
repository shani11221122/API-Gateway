import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from './api';
import AuthShell from './components/AuthShell';
import Toast from './components/Toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const notify = (type, message) => setToast({ type, message });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      notify('error', 'Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      notify('success', 'Welcome back! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 700);
    } catch (err) {
      notify('error', err.response?.data?.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="w-full glass-strong rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black/40 relative overflow-hidden animate-fade-up">
        <span className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400" />

        <div className="lg:hidden flex items-center gap-3 mb-8 animate-fade-in">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>
          <p className="text-white font-bold text-lg">API Gateway</p>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-3xl font-bold text-white">Welcome back</h2>
          <p className="text-white/45 mt-2 text-sm">Sign in to manage your API keys and analytics.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <label className="block text-sm font-medium text-white/70 mb-2">Email address</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" /></svg>
              </span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="field w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/25 transition"
              />
            </div>
          </div>



          <div className="animate-fade-up" style={{ animationDelay: '0.2s' }}>
            <label className="block text-sm font-medium text-white/70 mb-2">Password</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
              </span>
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="field w-full pl-12 pr-12 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/25 transition"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><path d="M1 1l22 22" /></svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-premium w-full py-3.5 rounded-2xl font-semibold text-white disabled:opacity-70 disabled:cursor-not-allowed animate-fade-up"
            style={{ animationDelay: '0.25s' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2 relative z-10">
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in...
              </span>
            ) : (
              <span className="relative z-10">Sign In -&gt;</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-white/45 text-sm animate-fade-in" style={{ animationDelay: '0.3s' }}>
          Don't have an account?{' '}
          <Link to="/register" className="text-gradient font-semibold hover:opacity-80 transition-opacity">
            Create one free
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

