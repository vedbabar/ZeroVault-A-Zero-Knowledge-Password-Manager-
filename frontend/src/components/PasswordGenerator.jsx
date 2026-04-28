import { useState, useEffect } from 'react';
import { generatePassword, passwordStrength } from '../lib/crypto';
import { RefreshCw, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PasswordGenerator({ onUse }) {
  const [length, setLength] = useState(20);
  const [opts, setOpts] = useState({ lowercase: true, uppercase: true, numbers: true, symbols: true });
  const [pw, setPw] = useState('');
  const [copied, setCopied] = useState(false);

  const regen = () => setPw(generatePassword({ length, ...opts }));
  useEffect(() => { regen(); /* eslint-disable-line */ }, [length, opts]);

  const copy = async () => {
    await navigator.clipboard.writeText(pw);
    setCopied(true);
    toast.success('Copied');
    setTimeout(() => setCopied(false), 1500);
  };

  const strength = passwordStrength(pw);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <code className="flex-1 font-mono text-sm bg-ink-50 border border-ink-200 rounded-lg px-3 py-2.5 break-all">
          {pw}
        </code>
        <button onClick={regen} className="btn-ghost !px-2.5" title="Regenerate">
          <RefreshCw className="w-4 h-4" />
        </button>
        <button onClick={copy} className="btn-ghost !px-2.5" title="Copy">
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex h-1.5 gap-1">
        {[1,2,3,4,5].map((i) => (
          <div key={i} className={`flex-1 rounded-full ${i <= strength.score ? strength.color : 'bg-ink-200'}`} />
        ))}
      </div>
      <div className="text-xs text-ink-500">Strength: <span className="font-semibold">{strength.label}</span></div>

      <div>
        <div className="flex items-center justify-between text-xs text-ink-500 mb-1">
          <span>Length</span>
          <span className="font-mono font-semibold">{length}</span>
        </div>
        <input
          type="range" min={8} max={64} value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full accent-accent-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        {Object.entries({ lowercase: 'a-z', uppercase: 'A-Z', numbers: '0-9', symbols: '!@#$' }).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-ink-50 cursor-pointer">
            <input
              type="checkbox"
              checked={opts[key]}
              onChange={(e) => setOpts({ ...opts, [key]: e.target.checked })}
              className="accent-accent-500"
            />
            <span className="font-mono text-xs">{label}</span>
          </label>
        ))}
      </div>

      {onUse && (
        <button onClick={() => onUse(pw)} className="btn-primary w-full">Use this password</button>
      )}
    </div>
  );
}
