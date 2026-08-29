// Clean premium background: subtle animated gradient + grid + soft glow
export default function AuthBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-animated">
      {/* Perspective grid */}
      <div className="absolute inset-0 grid-overlay" />

      {/* Soft ambient glows (kept subtle for a faster, calmer feel) */}
      <div className="absolute -top-40 -left-40 w-[26rem] h-[26rem] rounded-full bg-indigo-600/25 blur-[90px] float-slow" />
      <div className="absolute -bottom-40 -right-40 w-[28rem] h-[28rem] rounded-full bg-cyan-500/15 blur-[100px] float-slower" />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.55)_100%)]" />
    </div>
  );
}

