import { useState, useEffect } from 'react';
import Modal from './Modal';
import PasswordGenerator from './PasswordGenerator';
import { Eye, EyeOff, Wand2, Loader2, Shield, AlertCircle } from 'lucide-react';
import { passwordStrength, sha1Hex } from '../lib/crypto';
import { apiBreachCheck } from '../lib/api';
import toast from 'react-hot-toast';

const TAGS = ['personal', 'work', 'finance', 'social', 'dev', 'other'];

export default function ItemFormModal({ open, onClose, onSave, initial, existingPasswords = [] }) {
  const [website, setWebsite] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tag, setTag] = useState('personal');
  const [notes, setNotes] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showGen, setShowGen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [breach, setBreach] = useState(null); // null | 'checking' | { count }
  const [reuseCount, setReuseCount] = useState(0);

  useEffect(() => {
    if (open) {
      setWebsite(initial?.website || '');
      setUsername(initial?.username || '');
      setPassword(initial?.password || '');
      setTag(initial?.tag || 'personal');
      setNotes(initial?.notes || '');
      setBreach(null);
      setShowGen(false);
    }
  }, [open, initial]);

  // Detect reuse
  useEffect(() => {
    if (!password) { setReuseCount(0); return; }
    const dupes = existingPasswords.filter(p => p === password && p !== initial?.password).length;
    setReuseCount(dupes);
  }, [password, existingPasswords, initial]);

  const checkBreach = async () => {
    if (!password) return;
    setBreach('checking');
    try {
      const hash = await sha1Hex(password);
      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);
      const { data } = await apiBreachCheck(prefix);
      const found = data.suffixes
        .map(line => line.split(':'))
        .find(([s]) => s === suffix);
      setBreach({ count: found ? Number(found[1]) : 0 });
    } catch (e) {
      toast.error('Breach check failed');
      setBreach(null);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await onSave({ website, username, password, tag, notes });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const strength = passwordStrength(password);

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit item' : 'Add password'} maxWidth="max-w-xl">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Website / Service</label>
            <input className="input" required value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="github.com"/>
          </div>
          <div>
            <label className="label">Tag</label>
            <select className="input" value={tag} onChange={(e) => setTag(e.target.value)}>
              {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Username / Email</label>
          <input className="input" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="you@example.com"/>
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              className="input pr-20 font-mono"
              required
              value={password}
              onChange={(e) => { setPassword(e.target.value); setBreach(null); }}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <button type="button" onClick={() => setShowPw(!showPw)} className="text-ink-400 hover:text-ink-700 p-1" tabIndex={-1}>
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => setShowGen(!showGen)} className="text-accent-500 hover:text-accent-600 p-1" tabIndex={-1} title="Generate">
                <Wand2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-2 flex h-1.5 gap-1">
            {[1,2,3,4,5].map((i) => (
              <div key={i} className={`flex-1 rounded-full ${i <= strength.score ? strength.color : 'bg-ink-200'}`} />
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-ink-500">Strength: <span className="font-semibold">{strength.label}</span></span>
            <button type="button" onClick={checkBreach} disabled={!password || breach === 'checking'} className="text-accent-500 hover:underline inline-flex items-center gap-1">
              {breach === 'checking' ? <Loader2 className="w-3 h-3 animate-spin"/> : <Shield className="w-3 h-3"/>}
              Check breach
            </button>
          </div>

          {breach && breach !== 'checking' && (
            breach.count > 0 ? (
              <div className="mt-2 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 text-red-800 p-2.5 text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                <span>This password has appeared in <b>{breach.count.toLocaleString()}</b> known breaches. Strongly consider changing it.</span>
              </div>
            ) : (
              <div className="mt-2 flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 text-xs">
                <Shield className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                <span>Not found in known data breaches.</span>
              </div>
            )
          )}

          {reuseCount > 0 && (
            <div className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 p-2.5 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
              <span>You're already using this password on <b>{reuseCount}</b> other item{reuseCount > 1 ? 's' : ''}.</span>
            </div>
          )}
        </div>

        {showGen && (
          <div className="rounded-xl border border-ink-200 bg-ink-50 p-4">
            <PasswordGenerator onUse={(p) => { setPassword(p); setShowGen(false); }} />
          </div>
        )}

        <div>
          <label className="label">Notes (optional, encrypted)</label>
          <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="2FA enabled, recovery email is..."/>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy && <Loader2 className="w-4 h-4 animate-spin"/>}
            {initial ? 'Save changes' : 'Add to vault'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
