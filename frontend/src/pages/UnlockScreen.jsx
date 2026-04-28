import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { Loader2, Eye, EyeOff, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiList } from '../lib/api';
import { decryptItem } from '../lib/crypto';

export default function UnlockScreen() {
  const { user, unlock, logout } = useAuth();
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const key = await unlock(password);

      // Verify the password by trying to decrypt one item if any exist
      const { data } = await apiList();
      if (data.length > 0) {
        try {
          await decryptItem(data[0].ciphertext, data[0].iv, key);
        } catch {
          logout();
          toast.error('Wrong master password');
          return;
        }
      }
      toast.success('Vault unlocked');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not unlock vault');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Vault locked"
      subtitle={`Enter your master password to unlock ${user?.email}.`}
      footer={
        <button onClick={logout} className="inline-flex items-center gap-1 text-ink-500 hover:text-ink-900">
          <LogOut className="w-3.5 h-3.5"/> Sign out instead
        </button>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Master password</label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              required
              autoFocus
              className="input pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {busy ? 'Unlocking…' : 'Unlock'}
        </button>
      </form>
    </AuthLayout>
  );
}
