import { useState } from 'react';
import { Eye, EyeOff, Copy, Check, Pencil, Trash2, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

const TAG_STYLES = {
  personal: 'bg-blue-100 text-blue-800',
  work: 'bg-purple-100 text-purple-800',
  finance: 'bg-emerald-100 text-emerald-800',
  social: 'bg-pink-100 text-pink-800',
  dev: 'bg-amber-100 text-amber-900',
  other: 'bg-ink-200 text-ink-700',
};

export default function VaultItemCard({ item, onEdit, onDelete }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(null);

  const copy = async (val, what) => {
    await navigator.clipboard.writeText(val);
    setCopied(what);
    toast.success(`${what} copied`);
    setTimeout(() => setCopied(null), 1500);
  };

  const tagStyle = TAG_STYLES[item.tag] || TAG_STYLES.other;
  const favicon = item.website
    ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(item.website)}&sz=64`
    : null;

  return (
    <div className="card p-4 hover:shadow-md transition group">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-ink-50 border border-ink-200 grid place-items-center flex-shrink-0 overflow-hidden">
          {favicon ? (
            <img src={favicon} alt="" className="w-6 h-6" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          ) : (
            <Globe className="w-4 h-4 text-ink-400" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-ink-900 truncate">{item.website}</h3>
            {item.tag && <span className={`chip ${tagStyle}`}>{item.tag}</span>}
          </div>
          <div className="text-sm text-ink-500 truncate">{item.username}</div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button onClick={() => onEdit(item)} className="p-1.5 rounded-md hover:bg-ink-50 text-ink-500" title="Edit">
            <Pencil className="w-4 h-4"/>
          </button>
          <button onClick={() => onDelete(item)} className="p-1.5 rounded-md hover:bg-red-50 text-red-500" title="Delete">
            <Trash2 className="w-4 h-4"/>
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 bg-ink-50 rounded-lg px-3 py-2">
        <code className="flex-1 font-mono text-sm tracking-wider truncate">
          {show ? item.password : '•'.repeat(Math.min(14, item.password?.length || 12))}
        </code>
        <button onClick={() => setShow(!show)} className="text-ink-500 hover:text-ink-900 p-1" title={show ? 'Hide' : 'Show'}>
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
        <button onClick={() => copy(item.password, 'Password')} className="text-ink-500 hover:text-ink-900 p-1" title="Copy password">
          {copied === 'Password' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <div className="mt-2 flex items-center gap-3 text-xs text-ink-400">
        <button onClick={() => copy(item.username, 'Username')} className="hover:text-ink-700 inline-flex items-center gap-1">
          {copied === 'Username' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          Copy username
        </button>
        {item.notes && <span className="truncate">📝 has notes</span>}
      </div>
    </div>
  );
}
