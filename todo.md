# Aegis-AI Platform - TODO

## Phase 1: Infrastructure & Database
- [x] Database schema: users, scan_jobs, scan_results, vulnerabilities, osint_results, payloads, reports, alerts, chat_messages, ios_analysis
- [x] tRPC routers: scans, osint, ai, payloads, reports, alerts, ios, dashboard
- [x] Server-side helpers: scan simulator, AI analyzer, report generator, OSINT simulator

## Phase 2: Design & Layout
- [x] Dark cybersecurity theme (deep navy/black + neon green/cyan accents)
- [x] DashboardLayout with sidebar navigation (all modules)
- [x] Global CSS variables and typography (JetBrains Mono)
- [x] Responsive mobile-first layout

## Phase 3: Main Dashboard
- [x] Risk score widget (0-100 animated gauge)
- [x] Critical vulnerabilities summary panel
- [x] Recent scans activity feed
- [x] AI insights panel (top risks + suggested actions)
- [x] Recharts: vulnerability trend, severity distribution, scan history
- [x] Quick action buttons (New Scan, OSINT, AI Chat)

## Phase 4: Offensive Scanning Module
- [x] Scan job creation form (target, tool selection, options)
- [x] Nmap scan simulation with result parsing
- [x] Nuclei scan simulation with template selection
- [x] SQLMap scan simulation with injection detection
- [x] Smart scan mode (AI-driven multi-tool)
- [x] Scan results table with severity badges
- [x] Scan history with filtering and search
- [x] Input validation (rejects malicious targets)

## Phase 5: OSINT Module
- [x] Shodan search interface (IP/domain lookup)
- [x] Have I Been Pwned email breach checker
- [x] IntelX OSINT search
- [x] DeHashed credential leak search
- [x] Censys network/certificate intelligence
- [x] VirusTotal file/URL/IP analysis
- [x] Whois / DNS / SSL certificate lookup
- [x] CVE/NVD vulnerability database search
- [x] OSINT results history and display

## Phase 6: AI Engine
- [x] AI vulnerability analyzer (type, severity, impact, explanation)
- [x] AI recommendations engine (code-level + config-level fixes)
- [x] AI pentest assistant chat interface
- [x] Smart scan mode (AI decides next tool/payload)
- [x] Context-aware responses based on scan results
- [x] AI payload suggestions per target type

## Phase 7: Defense & Payloads
- [x] Smart payload engine (categorized, ranked by effectiveness)
- [x] AI payload suggestions per target type
- [x] Payload library (XSS, SQLi, SSRF, RCE, LFI, XXE, CSRF, IDOR, SSTI)
- [x] Anomaly detection dashboard
- [x] Attack pattern recognition and alerting
- [x] Real-time alert feed with severity levels
- [x] iOS security analysis module (TCC permissions, CVE database iOS 17/18)

## Phase 8: Reports & Storage
- [x] JSON report export
- [x] S3 storage for scan results and reports
- [x] Report history with download links
- [x] Vulnerability summary with AI explanations
- [x] Risk score in reports

## Phase 9: Security & Testing
- [x] Rate limiting on all scan endpoints
- [x] Input validation and sanitization (target format validation)
- [x] Command execution sandbox (no real OS commands - simulation only)
- [x] Vitest unit tests: 25 tests passing across all routers
- [x] Final checkpoint and delivery

## Phase 10: New Modules (Link Analysis, Orchestrator, Geo-IP, Attack Path)
- [x] Link Analysis module: correlate IPs, emails, usernames with visual graph
- [x] Orchestrator module: automated workflow chaining between scan modules
- [x] Geo-IP Intelligence module: geographic IP analysis with interactive visualization
- [x] Attack Path Mapping: vulnerability exploitation path simulation and visualization
- [x] Update database schema for new modules (link_entities, workflows, geoip_results)
- [x] Update DashboardLayout sidebar with new navigation items
- [x] Update App.tsx routes for new pages
- [x] Vitest tests for new routers (16 tests passing)


## Bug Fixes
- [x] Fix React setState during render error on /dashboard page (Home component) - moved navigation to useEffect


## Phase 11: Advanced Authentication System

### Database Schema
- [ ] Add password_hash, is_verified, twofa_enabled, twofa_secret_encrypted to users table
- [ ] Create backup_codes table (id, user_id, code_hash, used, created_at)
- [ ] Create webauthn_credentials table (id, user_id, credential_id, public_key, counter, created_at)
- [ ] Create login_attempts table (id, email, ip, attempted_at, success)

### Backend Services
- [ ] Create auth service (bcrypt hashing, password validation)
- [ ] Create TOTP service (generate secret, validate OTP)
- [ ] Create JWT service (token generation, validation)
- [ ] Create WebAuthn service (credential registration, verification)
- [ ] Create backup codes service (generation, validation, marking used)
- [ ] Create email verification service

### API Endpoints
- [ ] POST /auth/signup (email, password)
- [ ] POST /auth/login (email, password)
- [ ] POST /auth/verify-email (token)
- [ ] POST /auth/verify-2fa (otp)
- [ ] POST /2fa/setup (generate secret + QR code)
- [ ] POST /2fa/enable (verify OTP)
- [ ] POST /2fa/disable (password confirmation)
- [ ] GET /2fa/backup-codes (generate new codes)
- [ ] POST /2fa/use-backup-code (code)
- [ ] POST /webauthn/register (start + complete)
- [ ] POST /webauthn/authenticate (start + complete)

### Frontend Pages
- [ ] Login page with email/password form
- [ ] 2FA setup page with QR code display
- [ ] OTP verification page
- [ ] Backup codes display page
- [ ] WebAuthn registration page
- [ ] Account security settings page

### Middleware & Security
- [ ] Rate limiting for login attempts
- [ ] Account lockout after failed attempts
- [ ] CORS configuration
- [ ] HTTPS enforcement
- [ ] Session management middleware

### Testing
- [ ] Unit tests for auth services
- [ ] Integration tests for auth endpoints
- [ ] E2E tests for login flow
- [ ] 2FA validation tests
