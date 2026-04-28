// crypto.js
// All cryptography happens here, in the browser. The plaintext master password
// and the derived encryption key NEVER leave this module.
//
// Design:
//   masterPassword + email-tagged-salt --PBKDF2--> baseKey
//   baseKey --HKDF--> authHash       (sent to server, stored as bcrypt)
//   baseKey --HKDF--> encKey         (stays in memory, encrypts vault items)
//
// Vault items are encrypted with AES-256-GCM, fresh IV per item.

const enc = new TextEncoder();
const dec = new TextDecoder();

// ---------- base64 helpers ----------
export const bufToB64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
};

export const b64ToBuf = (b64) => {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
};

// ---------- random helpers ----------
export const randomSalt = (bytes = 16) => {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return bufToB64(arr.buffer);
};

const randomBytes = (n) => {
  const arr = new Uint8Array(n);
  crypto.getRandomValues(arr);
  return arr;
};

// ---------- key derivation ----------
const PBKDF2_ITERATIONS = 250_000;

async function importPasswordKey(password) {
  return crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );
}

async function deriveBaseBits(masterPassword, saltB64) {
  const passKey = await importPasswordKey(masterPassword);
  const salt = b64ToBuf(saltB64);
  // 64 bytes -> we'll split into authHash (32) + encKey material (32)
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    passKey,
    512
  );
}

/**
 * Derive an auth_hash (sent to server) and an AES-GCM encKey (kept in memory).
 * Pass in the same `enc_salt` for both signup and login so the derivation is
 * reproducible.
 */
export async function deriveKeys(masterPassword, encSaltB64) {
  const bits = await deriveBaseBits(masterPassword, encSaltB64);
  const buf = new Uint8Array(bits);
  const authBytes = buf.slice(0, 32);
  const encBytes = buf.slice(32, 64);

  const authHash = bufToB64(authBytes);

  const encKey = await crypto.subtle.importKey(
    'raw',
    encBytes,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );

  return { authHash, encKey };
}

// ---------- encrypt / decrypt vault items ----------

/**
 * Encrypt a JS object as JSON with AES-GCM.
 * Returns { ciphertext, iv } both base64-encoded.
 */
export async function encryptItem(plaintextObj, encKey) {
  const iv = randomBytes(12);
  const data = enc.encode(JSON.stringify(plaintextObj));
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    encKey,
    data
  );
  return { ciphertext: bufToB64(ct), iv: bufToB64(iv.buffer) };
}

/**
 * Decrypt a vault item. Returns the original object, or throws.
 */
export async function decryptItem(ciphertextB64, ivB64, encKey) {
  const iv = b64ToBuf(ivB64);
  const ct = b64ToBuf(ciphertextB64);
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    encKey,
    ct
  );
  return JSON.parse(dec.decode(pt));
}

// ---------- SHA-1 (for HIBP k-anonymity) ----------
export async function sha1Hex(str) {
  const buf = await crypto.subtle.digest('SHA-1', enc.encode(str));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

// ---------- password generator ----------
export function generatePassword({
  length = 20,
  lowercase = true,
  uppercase = true,
  numbers = true,
  symbols = true,
} = {}) {
  let alphabet = '';
  if (lowercase) alphabet += 'abcdefghijklmnopqrstuvwxyz';
  if (uppercase) alphabet += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (numbers) alphabet += '0123456789';
  if (symbols) alphabet += '!@#$%^&*()-_=+[]{};:,.<>?/';
  if (!alphabet) alphabet = 'abcdefghijklmnopqrstuvwxyz';

  const bytes = randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

// ---------- strength estimator (rough zxcvbn-lite) ----------
export function passwordStrength(password) {
  if (!password) return { score: 0, label: 'Empty', color: 'bg-ink-200' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  // common patterns
  if (/(.)\1{2,}/.test(password)) score--;
  if (/^(qwerty|password|123456|admin|letmein)/i.test(password)) score = 0;

  score = Math.max(0, Math.min(5, score));
  const map = {
    0: { label: 'Very weak', color: 'bg-red-500' },
    1: { label: 'Weak', color: 'bg-red-400' },
    2: { label: 'Fair', color: 'bg-amber-400' },
    3: { label: 'Good', color: 'bg-yellow-500' },
    4: { label: 'Strong', color: 'bg-emerald-500' },
    5: { label: 'Excellent', color: 'bg-emerald-600' },
  };
  return { score, ...map[score] };
}
