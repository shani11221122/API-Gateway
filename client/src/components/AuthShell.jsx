import AuthBackground from './AuthBackground';

// Shared premium auth layout: brand panel (left) + form (right)
export default function AuthShell({ children }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-8 overflow-hidden">
      <AuthBackground />

      <div className="relative w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-stretch animate-fade-up">
        {/* ---------- Brand / info panel ---------- */}
        <div className="hidden lg:flex flex-col justify-between border-gradient rounded-3xl p-10 overflow-hidden relative">
          {/* inner glow */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-fuchsia-600/25 blur-[90px]" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-600/25 blur-[90px]" />

          <div className="relative">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/40 animate-pulse-ring">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="10" rx="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </div>
              <div>
                <p className="text-white font-bold text-xl leading-none">API Gateway</p>
                <p className="text-white/40 text-xs mt-1">Secure Key Management</p>
              </div>
            </div>

            <h1 className="text-4xl font-extrabold text-white leading-tight">
              Power your apps with{' '}
              <span className="text-gradient">effortless APIs</span>
            </h1>
            <p className="text-white/50 mt-4 leading-relaxed">
              Generate, manage and secure your API keys in one beautiful place.
              Built for modern developers who value speed and security.
            </p>

            <div className="mt-8 space-y-3">
              {[
                { icon: (<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>), t: 'Instant key generation' },
                { icon: (<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>), t: 'Secure, encrypted keys' },
                { icon: (<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v16a2 2 0 002 2h16" /><path d="M7 13l3-3 4 4 5-5" /></svg>), t: 'Real-time analytics' },
              ].map((f, i) => (
                <div key={i} className={`flex items-center gap-3 animate-fade-up`} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                  <span className="w-9 h-9 rounded-xl glass flex items-center justify-center text-indigo-300">{f.icon}</span>
                  <span className="text-white/70 text-sm font-medium">{f.t}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mt-10">
            <p className="text-white/35 text-xs">Built with Express · Prisma · React</p>
          </div>
        </div>

        {/* ---------- Form panel ---------- */}
        <div className="relative flex items-center">
          {children}
        </div>
      </div>
    </div>
  );
}
