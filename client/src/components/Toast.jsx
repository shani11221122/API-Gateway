import { useEffect } from 'react';

// Types: 'success' | 'error' | 'info'
const styles = {
  success: {
    ring: 'border-emerald-400/40',
    bar: 'bg-emerald-400',
    iconBg: 'bg-emerald-500/20 text-emerald-300',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6L9 17l-5-5" />
      </svg>
    ),
  },
  error: {
    ring: 'border-rose-400/40',
    bar: 'bg-rose-400',
    iconBg: 'bg-rose-500/20 text-rose-300',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    ),
  },
  info: {
    ring: 'border-indigo-400/40',
    bar: 'bg-indigo-400',
    iconBg: 'bg-indigo-500/20 text-indigo-300',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8h.01M12 12v4" />
      </svg>
    ),
  },
};

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const s = styles[toast.type] || styles.info;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] animate-toast">
      <div className={`relative flex items-center gap-3 glass-strong rounded-2xl py-3 pl-4 pr-5 border ${s.ring} shadow-2xl shadow-black/40`}>
        <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-full ${s.bar}`} />
        <span className={`flex items-center justify-center w-9 h-9 rounded-xl ${s.iconBg}`}>{s.icon}</span>
        <p className="text-sm font-medium text-white max-w-xs">{toast.message}</p>
        <button onClick={onClose} className="ml-2 text-white/40 hover:text-white transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
    </div>
  );
}
