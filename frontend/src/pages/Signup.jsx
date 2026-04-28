import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { passwordStrength } from '../lib/crypto';
import AuthLayout from '../components/AuthLayout';
import toast from 'react-hot-toast';
import { Loader2, Eye, EyeOff, AlertTriangle } from 'lucide-react';

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const strength = passwordStrength(password);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (password.length < 10) return toast.error('Master password must be at least 10 characters');
    if (password !== confirm) return toast.error('Passwords do not match');
    if (strength.score < 3) return toast.error('Please choose a stronger master password');

    setBusy(true);
    try {
      await signup(email.trim(), password);
      toast.success('Vault created. Welcome!');
      nav('/');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Signup failed';
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your vault"
      subtitle="Choose a strong master password. We can't recover it if you lose it."
      footer={<>Already have an account? <Link to="/login" className="text-accent-500 font-semibold hover:underline">Log in</Link></>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input
            type="email"
            required
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="label">Master password</label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              required
              className="input pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 10 characters"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
              tabIndex={-1}
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex h-1.5 gap-1">
              {[1,2,3,4,5].map((i) => (
                <div key={i} className={`flex-1 rounded-full transition ${i <= strength.score ? strength.color : 'bg-ink-200'}`} />
              ))}
            </div>
            <p className="text-xs text-ink-500">Strength: <span className="font-semibold">{strength.label}</span></p>
          </div>
        </div>
        <div>
          <label className="label">Confirm master password</label>
          <input
            type={showPw ? 'text' : 'password'}
            required
            className="input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 p-3 text-xs">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>
            Your master password is the only key to your vault. <b>It is never sent to the server.</b>
            If you forget it, your data cannot be recovered.
          </span>
        </div>

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {busy ? 'Creating vault…' : 'Create vault'}
        </button>
      </form>
    </AuthLayout>
  );
}
