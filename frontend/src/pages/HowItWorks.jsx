import { Link } from 'react-router-dom';
import {
  Shield, Lock, KeyRound, ShieldCheck, Server,
  CheckCircle, XCircle, EyeOff, AlertTriangle,
  Fingerprint, ClipboardList, ArrowDown,
} from 'lucide-react';

// ─── Navbar ──────────────────────────────────────────────────────────────────
function Navbar() {
  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-ink-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-accent-500 grid place-items-center text-white">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-bold text-ink-900 tracking-tight">ZeroVault</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="text-sm font-medium text-ink-600 hover:text-ink-900 px-3 py-1.5 rounded-lg hover:bg-ink-100 transition-colors"
          >
            Sign in
          </Link>
          <Link to="/signup" className="btn-primary">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="bg-grid py-20 sm:py-28 text-center px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-500/10 text-accent-500 border border-accent-500/20 text-xs font-semibold tracking-wider uppercase">
          <Lock className="w-3 h-3" />
          Zero-knowledge architecture
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
          Your passwords,{' '}
          <span className="text-accent-500">known only to you.</span>
        </h1>

        <p className="text-lg text-ink-500 max-w-xl mx-auto leading-relaxed">
          ZeroVault encrypts everything in your browser before it ever leaves your device.
          Our servers see only scrambled data — even we can't read your passwords.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/signup" className="btn-primary px-6 py-3 text-base">
            Get started — it's free
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900 transition-colors"
          >
            See how it works <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="pt-6">
          <div className="w-20 h-20 rounded-3xl bg-accent-500/10 border border-accent-500/20 grid place-items-center mx-auto">
            <Shield className="w-10 h-10 text-accent-500" />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Problem ─────────────────────────────────────────────────────────────────
const TRADITIONAL_PROBLEMS = [
  'Your password is uploaded and decrypted on their server',
  'If their servers are hacked, your passwords can be exposed',
  'The company can technically read your data',
  'You must fully trust a third party with your most sensitive data',
];

const ZEROVAULT_BENEFITS = [
  'Encryption happens in your browser, before anything is sent',
  'Our servers only ever receive scrambled, unreadable ciphertext',
  'We are mathematically incapable of reading your passwords',
  'Even if we are hacked, attackers get worthless encrypted blobs',
];

function Problem() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-900">
            Why most password managers are risky
          </h2>
          <p className="text-ink-500 mt-2">
            The difference isn't just features — it's a fundamentally different model.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-red-100 grid place-items-center">
                <EyeOff className="w-4 h-4 text-red-500" />
              </div>
              <h3 className="font-semibold text-ink-900">Traditional managers</h3>
            </div>
            <ul className="space-y-3">
              {TRADITIONAL_PROBLEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-600">
                  <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 bg-emerald-50/30">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 grid place-items-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-ink-900">ZeroVault</h3>
            </div>
            <ul className="space-y-3">
              {ZEROVAULT_BENEFITS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-600">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Steps ───────────────────────────────────────────────────────────────────
const STEPS = [
  {
    icon: Lock,
    title: 'You create a master password',
    desc: 'This is the only password you need to remember. It never leaves your device — not even to ZeroVault.',
  },
  {
    icon: KeyRound,
    title: 'Your browser derives an encryption key',
    desc: 'Using PBKDF2 (310,000 iterations), your browser turns your master password into a 256-bit key. Fast for you, impossibly slow for attackers.',
  },
  {
    icon: ShieldCheck,
    title: 'Passwords are encrypted before upload',
    desc: 'Every password is encrypted in your browser using AES-256-GCM — the same standard used by governments and banks.',
  },
  {
    icon: Server,
    title: 'Only encrypted data reaches our servers',
    desc: 'We store the scrambled blob. Without your master password, it is mathematically impossible to decrypt — even for us.',
  },
];

function HowItWorksSteps() {
  return (
    <section id="how-it-works" className="py-16 px-4 bg-white border-y border-ink-200">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-900">How it works</h2>
          <p className="text-ink-500 mt-2">Four steps. All encryption happens on your device.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-accent-500 text-white text-xs font-bold grid place-items-center flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-accent-500/10 grid place-items-center">
                    <Icon className="w-4 h-4 text-accent-500" />
                  </div>
                </div>
                <h3 className="font-semibold text-ink-900 mb-1.5 text-sm">{step.title}</h3>
                <p className="text-xs text-ink-500 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── What Lives Where ────────────────────────────────────────────────────────
function WhatLivesWhere() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-900">What lives where</h2>
          <p className="text-ink-500 mt-2">
            Full transparency about what we store — and what we never touch.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-accent-500/10 grid place-items-center">
                <Fingerprint className="w-3.5 h-3.5 text-accent-500" />
              </div>
              <h3 className="font-semibold text-ink-900">Your device only</h3>
            </div>
            <p className="text-xs text-ink-400 mb-3 uppercase tracking-wider font-semibold">
              These never leave your browser:
            </p>
            <ul className="space-y-2.5">
              {[
                'Your master password',
                'Your 256-bit encryption key',
                'Plaintext passwords',
                'The ability to decrypt your vault',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink-600">
                  <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-ink-100 grid place-items-center">
                <Server className="w-3.5 h-3.5 text-ink-500" />
              </div>
              <h3 className="font-semibold text-ink-900">Our servers</h3>
            </div>
            <p className="text-xs text-ink-400 mb-3 uppercase tracking-wider font-semibold">
              This is all we store:
            </p>
            <ul className="space-y-2.5">
              {[
                'Encrypted ciphertext (scrambled data)',
                'Your email address',
                'Salt (used to derive your key — useless alone)',
                'Random IV per password (part of the encrypted envelope)',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink-600">
                  <CheckCircle className="w-4 h-4 text-ink-400 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-xs text-ink-400 mt-4 pt-4 border-t border-ink-100">
              Without your master password, this data is completely worthless.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Encryption Flow ─────────────────────────────────────────────────────────
function FlowBox({ label, sub, accent }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm font-semibold text-center ${
        accent
          ? 'bg-accent-500/10 border-accent-500/30 text-accent-500'
          : 'bg-white border-ink-200 text-ink-700 shadow-soft'
      }`}
    >
      {label}
      {sub && <div className="text-xs font-normal text-ink-400 mt-0.5">{sub}</div>}
    </div>
  );
}

function FlowArrow({ label }) {
  return (
    <div className="flex flex-col items-center py-1 gap-1">
      <div className="w-px h-4 bg-ink-300" />
      <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor" className="text-ink-300">
        <path d="M0 0l5 6 5-6z" />
      </svg>
      {label && (
        <span className="text-[10px] text-ink-400 italic text-center max-w-[180px] leading-tight">
          {label}
        </span>
      )}
    </div>
  );
}

function EncryptionFlow() {
  return (
    <section className="py-16 px-4 bg-white border-y border-ink-200">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-900">Under the hood</h2>
          <p className="text-ink-500 mt-2">
            For the technically curious — the exact flow, simplified.
          </p>
        </div>

        <div className="card p-6 sm:p-8">
          <div className="flex flex-col items-center">
            <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
              <FlowBox label="Master Password" sub="only in your head" />
              <FlowBox label="Salt" sub="stored on server" />
            </div>
            <FlowArrow label="combined and processed by" />
            <div className="w-full max-w-sm">
              <FlowBox
                label="PBKDF2 — 310,000 rounds"
                sub="makes brute-forcing take centuries"
                accent
              />
            </div>
            <FlowArrow label="produces a" />
            <div className="w-full max-w-sm">
              <FlowBox
                label="256-bit Encryption Key"
                sub="lives only in your browser's memory"
                accent
              />
            </div>
            <FlowArrow label="used with" />
            <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
              <FlowBox label="AES-256-GCM" sub="the encryption algorithm" accent />
              <FlowBox label="Random IV" sub="unique per password" />
            </div>
            <FlowArrow label="produces" />
            <div className="w-full max-w-sm">
              <FlowBox label="Encrypted Blob" sub="all we ever see" />
            </div>
            <FlowArrow label="stored in" />
            <div className="w-full max-w-sm">
              <FlowBox
                label="ZeroVault Servers"
                sub="encrypted blob + IV + salt — nothing else"
              />
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-ink-100 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-ink-500 leading-relaxed">
              <span className="font-semibold text-ink-700">Decryption works in reverse</span> — and
              only in your browser. When you log in, your browser re-derives the key from your master
              password and decrypts the blobs locally. Your plaintext passwords never travel over the
              network.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Security Features ───────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Lock,
    title: 'AES-256-GCM Encryption',
    desc: 'Military-grade authenticated encryption. The same standard used by governments, banks, and intelligence agencies worldwide.',
    iconClass: 'text-accent-500 bg-accent-500/10',
  },
  {
    icon: KeyRound,
    title: 'PBKDF2 Key Derivation',
    desc: '310,000 rounds of PBKDF2-SHA256 make brute-forcing your master password computationally impractical — even with modern hardware.',
    iconClass: 'text-accent-500 bg-accent-500/10',
  },
  {
    icon: EyeOff,
    title: 'Zero-Knowledge Architecture',
    desc: 'We are mathematically incapable of reading your vault. This is a cryptographic guarantee, not a policy promise.',
    iconClass: 'text-purple-500 bg-purple-100',
  },
  {
    icon: Fingerprint,
    title: 'JWT Session Tokens',
    desc: 'Short-lived, signed tokens for authentication. No server-side sessions, no cookies tracking you across requests.',
    iconClass: 'text-blue-500 bg-blue-100',
  },
  {
    icon: AlertTriangle,
    title: 'Breach Detection',
    desc: 'Check if your passwords appeared in known data breaches using k-anonymity — without ever revealing your actual password to anyone.',
    iconClass: 'text-amber-500 bg-amber-100',
  },
  {
    icon: ClipboardList,
    title: 'Audit Logs',
    desc: 'Every login and vault change is recorded. Know exactly when and from where your account was accessed.',
    iconClass: 'text-emerald-600 bg-emerald-100',
  },
];

function SecurityFeatures() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-900">
            Built to be secure by default
          </h2>
          <p className="text-ink-500 mt-2">
            Every layer of the stack was designed with security first.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card p-5">
                <div className={`w-9 h-9 rounded-xl grid place-items-center mb-3 ${f.iconClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-ink-900 mb-1.5 text-sm">{f.title}</h3>
                <p className="text-xs text-ink-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────
const FAQS = [
  {
    q: 'Can ZeroVault employees read my passwords?',
    a: 'No. Encryption happens entirely in your browser before any data is sent. Our servers receive only encrypted blobs. Without your master password — which we never see — decryption is mathematically impossible.',
  },
  {
    q: 'What if ZeroVault gets hacked?',
    a: 'Attackers would only get encrypted ciphertext. Without your master password, it cannot be decrypted. A full database breach exposes nothing readable — that is the entire point of zero-knowledge design.',
  },
  {
    q: 'What if I forget my master password?',
    a: 'There is no way to recover it, and that is intentional. No recovery means no back door. We strongly recommend keeping your master password written down somewhere safe and offline.',
  },
  {
    q: 'What is k-anonymity breach checking?',
    a: 'When you check if a password has been breached, only the first 5 characters of its SHA-1 hash are sent to Have I Been Pwned. They return all matching hashes and your browser checks the rest locally. Your actual password is never sent anywhere.',
  },
];

function FAQ() {
  return (
    <section className="py-16 px-4 bg-white border-y border-ink-200">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-900">Common questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map(({ q, a }) => (
            <div key={q} className="card p-5">
              <h3 className="font-semibold text-ink-900 mb-2">{q}</h3>
              <p className="text-sm text-ink-500 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Footer ──────────────────────────────────────────────────────────────
function CTAFooter() {
  return (
    <footer className="bg-ink-900 text-white py-16 px-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 50%, #7c5cff 0%, transparent 50%), radial-gradient(circle at 80% 50%, #6a46f5 0%, transparent 50%)',
        }}
      />
      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-accent-500/20 border border-accent-500/30 grid place-items-center mx-auto">
          <Shield className="w-7 h-7 text-accent-400" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
          Your passwords. Your keys. Your control.
        </h2>
        <p className="text-ink-300">No tracking. No ads. No back doors. Just math.</p>
        <div className="pt-2">
          <Link to="/signup" className="btn-primary px-8 py-3 text-base inline-flex">
            Start for free
          </Link>
        </div>
        <p className="text-xs text-ink-500 pt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-ink-300 hover:text-white underline">
            Sign in
          </Link>
        </p>
      </div>
    </footer>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-ink-50 text-ink-900">
      <Navbar />
      <Hero />
      <Problem />
      <HowItWorksSteps />
      <WhatLivesWhere />
      <EncryptionFlow />
      <SecurityFeatures />
      <FAQ />
      <CTAFooter />
    </div>
  );
}
