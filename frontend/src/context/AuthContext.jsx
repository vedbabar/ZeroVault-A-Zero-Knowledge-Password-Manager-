import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { apiSignup, apiLogin, apiSalt, apiMe } from '../lib/api';
import { deriveKeys, randomSalt } from '../lib/crypto';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Session timeout (ms) - locks vault after this much inactivity
const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [encKey, setEncKey] = useState(null); // CryptoKey, kept in memory only
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);

  const timerRef = useRef(null);

  // ---------- inactivity timer ----------
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (encKey) {
      timerRef.current = setTimeout(() => {
        // Forget the encryption key. The token may still be valid but vault is locked.
        setEncKey(null);
        setLocked(true);
      }, INACTIVITY_TIMEOUT_MS);
    }
  }, [encKey]);

  useEffect(() => {
    if (!encKey) return;
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer();
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [encKey, resetTimer]);

  // ---------- restore session on page reload ----------
  // Note: encKey is only in memory, so reloads will require unlock with master pwd.
  useEffect(() => {
    const token = localStorage.getItem('zv_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiMe()
      .then(({ data }) => {
        setUser(data);
        setLocked(true); // token valid but no encKey -> require unlock
      })
      .catch(() => {
        localStorage.removeItem('zv_token');
      })
      .finally(() => setLoading(false));
  }, []);

  // ---------- signup ----------
  const signup = async (email, masterPassword) => {
    const enc_salt = randomSalt(16);
    const { authHash, encKey: key } = await deriveKeys(masterPassword, enc_salt);
    const { data } = await apiSignup({ email, auth_hash: authHash, enc_salt });
    localStorage.setItem('zv_token', data.access_token);
    setUser(data.user);
    setEncKey(key);
    setLocked(false);
    return data.user;
  };

  // ---------- login ----------
  const login = async (email, masterPassword) => {
    // Get this user's salt so we can reproduce the same derivation
    const { data: saltData } = await apiSalt(email);
    const { authHash, encKey: key } = await deriveKeys(masterPassword, saltData.enc_salt);
    const { data } = await apiLogin({ email, auth_hash: authHash });
    localStorage.setItem('zv_token', data.access_token);
    setUser(data.user);
    setEncKey(key);
    setLocked(false);
    return data.user;
  };

  // ---------- unlock (re-derive key when locked but token still valid) ----------
  const unlock = async (masterPassword) => {
    if (!user) throw new Error('No active session');
    const { authHash, encKey: key } = await deriveKeys(masterPassword, user.enc_salt);
    // We can't verify authHash against the server without re-logging in; instead,
    // we fetch the vault and try to decrypt one item. If decryption fails, the
    // password was wrong. For UX we just trust + let decryption errors surface.
    setEncKey(key);
    setLocked(false);
    return key;
  };

  // ---------- logout ----------
  const logout = () => {
    localStorage.removeItem('zv_token');
    setUser(null);
    setEncKey(null);
    setLocked(false);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const value = { user, encKey, loading, locked, signup, login, logout, unlock };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
