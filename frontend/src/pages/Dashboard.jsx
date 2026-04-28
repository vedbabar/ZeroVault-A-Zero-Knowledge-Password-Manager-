import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiList, apiCreate, apiUpdate, apiDelete, apiLogs } from '../lib/api';
import { encryptItem, decryptItem } from '../lib/crypto';
import VaultItemCard from '../components/VaultItemCard';
import ItemFormModal from '../components/ItemFormModal';
import PasswordGenerator from '../components/PasswordGenerator';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import {
  Shield, Plus, Search, LogOut, Wand2, FileText, Download, Upload,
  Loader2, Lock, KeyRound, AlertTriangle
} from 'lucide-react';

export default function Dashboard() {
  const { user, encKey, logout } = useAuth();
  const [items, setItems] = useState([]); // each: { id, website, username, password, tag, notes, ... }
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showGen, setShowGen] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState([]);

  // Decrypt every vault item once we have the key
  const refresh = useCallback(async () => {
    if (!encKey) return;
    setLoading(true);
    try {
      const { data } = await apiList();
      const decrypted = await Promise.all(
        data.map(async (row) => {
          try {
            const plain = await decryptItem(row.ciphertext, row.iv, encKey);
            return { ...row, ...plain };
          } catch {
            return { ...row, password: '<<decryption failed>>', notes: '' };
          }
        })
      );
      setItems(decrypted);
    } catch (e) {
      toast.error('Failed to load vault');
    } finally {
      setLoading(false);
    }
  }, [encKey]);

  useEffect(() => { refresh(); }, [refresh]);

  // ---------- create / update ----------
  const handleSave = async ({ website, username, password, tag, notes }) => {
    const { ciphertext, iv } = await encryptItem({ password, notes }, encKey);
    const payload = { website, username, tag, notes_meta: notes ? '1' : null, ciphertext, iv };
    if (editing) {
      await apiUpdate(editing.id, payload);
      toast.success('Item updated');
    } else {
      await apiCreate(payload);
      toast.success('Item added');
    }
    await refresh();
    setEditing(null);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.website}" from your vault?`)) return;
    await apiDelete(item.id);
    toast.success('Deleted');
    refresh();
  };

  // ---------- export / import ----------
  const handleExport = async () => {
    // Export the *encrypted* blob list - safe to store anywhere
    try {
      const { data } = await apiList();
      const blob = new Blob([JSON.stringify({
        version: 1,
        format: 'zerovault-encrypted-export',
        exported_at: new Date().toISOString(),
        note: 'Items remain encrypted. Decryption requires your master password.',
        user_email: user.email,
        enc_salt: user.enc_salt,
        items: data,
      }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zerovault-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Encrypted backup downloaded');
    } catch (e) {
      toast.error('Export failed');
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const dump = JSON.parse(text);
      if (dump.format !== 'zerovault-encrypted-export') return toast.error('Unrecognized backup file');
      if (dump.user_email !== user.email) {
        if (!confirm('Backup is from a different account. Import anyway?')) return;
      }
      let count = 0;
      for (const it of dump.items || []) {
        await apiCreate({
          website: it.website,
          username: it.username,
          tag: it.tag,
          notes_meta: it.notes_meta,
          ciphertext: it.ciphertext,
          iv: it.iv,
        });
        count++;
      }
      toast.success(`Imported ${count} item${count !== 1 ? 's' : ''}`);
      refresh();
    } catch (err) {
      toast.error('Import failed: ' + err.message);
    }
  };

  // ---------- logs ----------
  const openLogs = async () => {
    try {
      const { data } = await apiLogs();
      setLogs(data);
      setShowLogs(true);
    } catch (e) { toast.error('Failed to load logs'); }
  };

  // ---------- filter ----------
  const visible = useMemo(() => {
    return items.filter((it) => {
      if (tagFilter !== 'all' && it.tag !== tagFilter) return false;
      if (!filter) return true;
      const q = filter.toLowerCase();
      return it.website?.toLowerCase().includes(q) || it.username?.toLowerCase().includes(q);
    });
  }, [items, filter, tagFilter]);

  // ---------- security stats ----------
  const stats = useMemo(() => {
    const pwds = items.map(i => i.password).filter(Boolean);
    const dupeMap = {};
    pwds.forEach(p => { dupeMap[p] = (dupeMap[p] || 0) + 1; });
    const reused = Object.values(dupeMap).filter(c => c > 1).length;
    const weak = items.filter(i => (i.password?.length || 0) < 10).length;
    return { total: items.length, reused, weak };
  }, [items]);

  const tags = ['all', ...new Set(items.map(i => i.tag).filter(Boolean))];

  return (
    <div className="min-h-full">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-ink-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-500 grid place-items-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight">ZeroVault</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:inline text-sm text-ink-500 mr-2">{user?.email}</span>
            <button onClick={() => setShowGen(true)} className="btn-ghost !py-2 !px-3" title="Generator">
              <Wand2 className="w-4 h-4"/><span className="hidden sm:inline">Generate</span>
            </button>
            <button onClick={openLogs} className="btn-ghost !py-2 !px-3" title="Audit logs">
              <FileText className="w-4 h-4"/><span className="hidden sm:inline">Logs</span>
            </button>
            <button onClick={logout} className="btn-ghost !py-2 !px-3" title="Sign out">
              <LogOut className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon={<KeyRound className="w-4 h-4"/>} label="Items" value={stats.total} color="text-accent-500"/>
          <StatCard icon={<AlertTriangle className="w-4 h-4"/>} label="Reused" value={stats.reused} color={stats.reused ? 'text-amber-500' : 'text-emerald-500'}/>
          <StatCard icon={<AlertTriangle className="w-4 h-4"/>} label="Weak (<10ch)" value={stats.weak} color={stats.weak ? 'text-red-500' : 'text-emerald-500'}/>
          <StatCard icon={<Lock className="w-4 h-4"/>} label="Encryption" value="AES-256" color="text-emerald-500"/>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400"/>
            <input
              className="input pl-9"
              placeholder="Search website or username…"
              value={filter} onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select className="input !w-auto" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
              {tags.map(t => <option key={t} value={t}>{t === 'all' ? 'All tags' : t}</option>)}
            </select>
            <button onClick={() => { setEditing(null); setShowAdd(true); }} className="btn-primary whitespace-nowrap">
              <Plus className="w-4 h-4"/> Add
            </button>
          </div>
        </div>

        {/* Item grid */}
        {loading ? (
          <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-accent-500"/></div>
        ) : visible.length === 0 ? (
          <div className="card p-12 text-center text-ink-500">
            <Lock className="w-10 h-10 mx-auto mb-3 text-ink-300"/>
            <p className="text-lg font-semibold text-ink-700 mb-1">
              {items.length === 0 ? 'Your vault is empty' : 'No matches'}
            </p>
            <p className="text-sm">
              {items.length === 0 ? 'Add your first password to get started.' : 'Try a different search term or tag.'}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visible.map(it => (
              <VaultItemCard key={it.id} item={it} onEdit={(i) => { setEditing(i); setShowAdd(true); }} onDelete={handleDelete} />
            ))}
          </div>
        )}

        {/* Backup row */}
        <div className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <div className="font-semibold text-sm">Backup &amp; restore</div>
            <div className="text-xs text-ink-500">Exports the <b>encrypted</b> vault as JSON. Safe to store on any cloud.</div>
          </div>
          <button onClick={handleExport} className="btn-ghost"><Download className="w-4 h-4"/>Export</button>
          <label className="btn-ghost cursor-pointer">
            <Upload className="w-4 h-4"/>Import
            <input type="file" accept="application/json" onChange={handleImport} className="hidden"/>
          </label>
        </div>

        <footer className="text-center text-xs text-ink-400 pt-4">
          Vault auto-locks after 10 minutes of inactivity.
        </footer>
      </main>

      <ItemFormModal
        open={showAdd}
        onClose={() => { setShowAdd(false); setEditing(null); }}
        onSave={handleSave}
        initial={editing}
        existingPasswords={items.map(i => i.password).filter(Boolean)}
      />

      <Modal open={showGen} onClose={() => setShowGen(false)} title="Password generator">
        <PasswordGenerator />
      </Modal>

      <Modal open={showLogs} onClose={() => setShowLogs(false)} title="Audit logs" maxWidth="max-w-2xl">
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {logs.length === 0 && <div className="text-sm text-ink-500 text-center py-6">No activity yet.</div>}
          {logs.map(l => (
            <div key={l.id} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-ink-50 text-sm">
              <span className="chip bg-ink-100 text-ink-700 font-mono">{l.action}</span>
              <span className="text-ink-700 flex-1 truncate">{l.detail}</span>
              <span className="text-xs text-ink-400 font-mono">{new Date(l.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card p-3 sm:p-4 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg bg-ink-50 grid place-items-center ${color}`}>{icon}</div>
      <div>
        <div className="text-[11px] uppercase tracking-wider text-ink-500 font-semibold">{label}</div>
        <div className="font-bold text-lg leading-tight">{value}</div>
      </div>
    </div>
  );
}
