# 🔐 ZeroVault — Zero-Knowledge Password Manager

A production-style, end-to-end encrypted password manager.
Built with **FastAPI + SQLAlchemy** on the backend and **React (Vite) + Tailwind CSS** on the frontend, with all cryptography handled in the browser via the **Web Crypto API**.

> **The server stores ciphertext only.** Your master password and the AES key derived from it never leave your device.

---

## ✨ Features

### Core
- 🔒 **End-to-end encryption** — AES-256-GCM, fresh IV per item, performed in the browser
- 🔑 **PBKDF2** key derivation (250,000 SHA-256 iterations) from the master password
- 🪪 **JWT authentication** with bcrypt-hashed *client-derived* auth hashes
- 📂 **Vault CRUD** — add, edit, delete, search, filter by tag
- 🎲 **Password generator** with length, charset, and live strength meter
- 📋 **Show / hide / copy** with auto-clearing toast feedback

### Security extras (the impressive stuff)
- 🛡️ **Breach detection** via Have I Been Pwned's k-anonymity range API — only the first 5 chars of SHA-1 ever leave the browser
- 🔁 **Password reuse detection** — warns when a password is used on multiple items
- 💪 **Strength analyzer** — 6-level meter, flags common patterns
- ⏱️ **Auto-lock** — vault locks after 10 min of inactivity, master password required to unlock
- 📜 **Audit logs** — every login, signup, and CRUD action is recorded
- 💾 **Encrypted backup / restore** — export and import the encrypted blob safely

### UX
- Mobile-friendly responsive UI
- Real favicons per saved site (via Google's S2 favicon API)
- Tag-based filtering & free-text search
- Hot-toast notifications

---

## 📐 Architecture

```
┌────────────────────────┐   ciphertext + iv only   ┌───────────────────┐
│  Browser (React)       │ ───────────────────────► │  FastAPI server   │
│                        │                          │                   │
│  master password       │ ◄─── salt, ciphertext ── │  PostgreSQL/      │
│      │                 │                          │  SQLite           │
│      ▼ PBKDF2 (250k)   │                          │                   │
│  baseKey (512 bits)    │                          │  Stores:          │
│      │                 │                          │   - email         │
│      ├── auth_hash ────┼─── bcrypt'd on server ──►│   - bcrypt(auth)  │
│      │                 │                          │   - enc_salt      │
│      └── AES-GCM key   │ (kept in memory only)    │   - ciphertext    │
│                        │                          │   - iv            │
└────────────────────────┘                          └───────────────────┘
```

The master password is run through PBKDF2 to produce 64 bytes:
- The **first 32 bytes** become the *auth hash*. This is sent to the server, where it is bcrypt-hashed and stored. It's used purely for login.
- The **second 32 bytes** become the *AES-256 encryption key*. This **never** leaves the browser. It encrypts every vault item with AES-GCM and a fresh 96-bit IV.

Even if the entire database is exfiltrated, an attacker gets only ciphertext blobs and bcrypt(PBKDF2(password)) — both costly to brute-force.

---

## 🗂️ Project structure

```
password-manager/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry
│   │   ├── config.py            # env settings
│   │   ├── database.py          # SQLAlchemy engine
│   │   ├── models.py            # User, VaultItem, AuditLog
│   │   ├── schemas.py           # Pydantic request/response
│   │   ├── auth.py              # JWT + bcrypt + current_user dep
│   │   └── routers/
│   │       ├── auth_router.py
│   │       ├── passwords_router.py
│   │       └── misc_router.py   # logs, breach-check
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx              # routes
    │   ├── lib/
    │   │   ├── crypto.js        # 🔐 all crypto lives here
    │   │   └── api.js           # axios client + interceptors
    │   ├── context/
    │   │   └── AuthContext.jsx  # session, encKey, auto-lock
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── UnlockScreen.jsx
    │   └── components/
    │       ├── AuthLayout.jsx
    │       ├── Modal.jsx
    │       ├── PasswordGenerator.jsx
    │       ├── ItemFormModal.jsx
    │       └── VaultItemCard.jsx
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── .env.example
```

---

## 🚀 Getting started

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**
- (Optional) **PostgreSQL** — SQLite is the default and needs zero setup

---

### 1. Backend setup

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy env file and edit it
cp .env.example .env
```

**Edit `backend/.env`** — at minimum, change `SECRET_KEY` to a long random string.
Generate one with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

To use PostgreSQL instead of SQLite, set:
```
DATABASE_URL=postgresql://user:password@localhost:5432/vaultdb
```
and `pip install psycopg2-binary`.

Then run the server:

```bash
uvicorn app.main:app --reload --port 8000
```

The API is now at **http://localhost:8000**, with interactive docs at **http://localhost:8000/docs**.

---

### 2. Frontend setup

In a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Copy env file
cp .env.example .env

# Start dev server
npm run dev
```

The app is now at **http://localhost:5173**.

---

### 3. Use it

1. Open **http://localhost:5173**
2. Click **Create one** to sign up
3. Pick a strong master password (this is the *only* key — there is no recovery)
4. Add your first password — try the generator and the breach-check button
5. Sign out, sign back in, leave it idle for 10 minutes to see auto-lock

---

## 🧪 Quick smoke test (backend only)

After starting the backend:

```bash
# Health check
curl http://localhost:8000/api/health

# Signup (note: auth_hash here is fake — the real client computes it)
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@test.com","auth_hash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","enc_salt":"bbbbbbbbbbbbbbbb"}'
```

---

## 📡 API reference

| Method | Path                  | Auth | Description                               |
|--------|-----------------------|------|-------------------------------------------|
| POST   | `/api/auth/signup`    | —    | Create account, returns JWT               |
| POST   | `/api/auth/salt`      | —    | Look up a user's encryption salt          |
| POST   | `/api/auth/login`     | —    | Verify auth_hash, return JWT              |
| GET    | `/api/auth/me`        | ✅   | Current user                              |
| GET    | `/api/passwords`      | ✅   | List all encrypted vault items            |
| POST   | `/api/passwords`      | ✅   | Create encrypted item                     |
| PUT    | `/api/passwords/{id}` | ✅   | Update encrypted item                     |
| DELETE | `/api/passwords/{id}` | ✅   | Delete item                               |
| GET    | `/api/logs`           | ✅   | Audit log entries                         |
| POST   | `/api/breach-check`   | ✅   | Proxy to HIBP range API                   |

Full interactive docs: **http://localhost:8000/docs**

---

## 🗃️ Database schema

### `users`
| column        | type     | notes                                  |
|---------------|----------|----------------------------------------|
| id            | int (PK) |                                        |
| email         | str      | unique, indexed                        |
| hashed_auth   | str      | bcrypt of client-derived auth hash     |
| enc_salt      | str      | base64; client uses to derive AES key  |
| created_at    | datetime |                                        |

### `vault_items`
| column      | type   | notes                            |
|-------------|--------|----------------------------------|
| id          | int    | PK                               |
| user_id     | int    | FK → users.id, ON DELETE CASCADE |
| website     | str    | plaintext (searchable)           |
| username    | str    | plaintext (searchable)           |
| tag         | str    | plaintext                        |
| ciphertext  | text   | base64 AES-GCM blob              |
| iv          | str    | base64 96-bit IV                 |
| created_at  | dt     |                                  |
| updated_at  | dt     |                                  |

### `audit_logs`
| column      | type | notes                                                |
|-------------|------|------------------------------------------------------|
| id          | int  | PK                                                   |
| user_id     | int  | FK                                                   |
| action      | str  | `LOGIN_SUCCESS`, `ITEM_CREATE`, `ITEM_DELETE`, etc.  |
| detail      | str  |                                                      |
| ip_address  | str  |                                                      |
| created_at  | dt   |                                                      |

---

## 🛡️ Security notes (and honest caveats)

**What this project does well**
- Server is genuinely zero-knowledge for vault contents
- Master password is never transmitted in plaintext
- AES-256-GCM provides authenticated encryption (tampering is detected)
- Audit logging is on by default
- Auto-lock + JWT expiry limit blast radius of a stolen device

**What you'd add for real production**
- HTTPS termination (use a reverse proxy / Caddy / nginx)
- Rate limiting on `/api/auth/login` and `/api/auth/signup` (e.g. SlowAPI)
- 2FA via TOTP (lib like `pyotp`) — UI hooks already exist in `Settings`
- Argon2id instead of PBKDF2 (use `argon2-browser`)
- Database migrations with Alembic instead of `Base.metadata.create_all`
- A proper Content Security Policy header
- Secrets in a vault (AWS Secrets Manager / HashiCorp Vault), not `.env`

**What would break the model**
- A malicious frontend (XSS, supply-chain attack on `npm`) could leak the master password since cryptography happens client-side. This is the fundamental trade-off of every browser-based zero-knowledge system.

---

## 🧑‍💻 Development scripts

```bash
# Backend
cd backend && source venv/bin/activate
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm run dev      # dev server with HMR
npm run build    # production build
npm run preview  # preview the built site
```

---

## 📜 License

MIT — do anything you want, attribution appreciated.

Built as a zero-trust password-manager reference implementation.
