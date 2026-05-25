import { Link } from 'react-router-dom';
import { Shield, Lock, KeyRound } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-full bg-grid">
      <div className="min-h-screen grid lg:grid-cols-2">
        {/* Left side: form */}
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-accent-500 grid place-items-center text-white">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="font-bold text-lg tracking-tight text-ink-900">ZeroVault</span>
              </div>
              <Link
                to="/how-it-works"
                className="text-xs font-medium text-ink-400 hover:text-accent-500 transition-colors"
              >
                How it works →
              </Link>
            </div>

            <h1 className="text-3xl font-bold tracking-tight mb-2">{title}</h1>
            {subtitle && <p className="text-ink-500 mb-8">{subtitle}</p>}

            {children}

            {footer && <div className="mt-6 text-sm text-ink-500">{footer}</div>}
          </div>
        </div>

        {/* Right side: marketing panel */}
        <div className="hidden lg:flex items-center justify-center bg-ink-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage:'radial-gradient(circle at 20% 20%, #7c5cff 0%, transparent 40%), radial-gradient(circle at 80% 80%, #6a46f5 0%, transparent 40%)'
          }}/>
          <div className="relative z-10 max-w-md p-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold tracking-wider uppercase">
              <Lock className="w-3.5 h-3.5" /> Zero-knowledge architecture
            </div>
            <h2 className="text-3xl font-bold leading-tight">
              Your master password<br/>never leaves your device.
            </h2>
            <p className="text-ink-300 leading-relaxed">
              Vault items are encrypted with AES-256-GCM in your browser using a key derived
              from your master password via 250,000 rounds of PBKDF2. The server only ever
              sees ciphertext — even we cannot read your passwords.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <Feature icon={<KeyRound className="w-5 h-5"/>} title="AES-256-GCM" sub="Authenticated encryption"/>
              <Feature icon={<Shield className="w-5 h-5"/>} title="PBKDF2" sub="250k iterations"/>
              <Feature icon={<Lock className="w-5 h-5"/>} title="Auto-lock" sub="10 min inactivity"/>
              <Feature icon={<KeyRound className="w-5 h-5"/>} title="HIBP check" sub="k-anonymity model"/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon, title, sub }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
      <div className="text-accent-400 mb-2">{icon}</div>
      <div className="text-sm font-semibold">{title}</div>
      <div className="text-xs text-ink-300">{sub}</div>
    </div>
  );
}
