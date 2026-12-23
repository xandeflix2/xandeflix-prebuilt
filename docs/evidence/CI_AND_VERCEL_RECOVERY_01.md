# XANDEFLIX-CI-AND-VERCEL-RECOVERY-01 — Evidence Record

- **Gate**: `XANDEFLIX-CI-AND-VERCEL-RECOVERY-01`
- **Baseline Commit**: `5a4371aa7905960360013ab1f45422643d4e38bc`
- **Scope**:
  1. Portable Chrome/Chromium discovery (`scripts/resolve-chrome.mjs` + `scripts/test-resolve-chrome.mjs`) across Windows, Ubuntu and macOS for all browser-backed suites executed by `npm run canon:test` (`scripts/test-series-episode-return.mjs`, `scripts/test-episode-general-identity.mjs`, `scripts/test-detail-hero-refinement.mjs`, `scripts/test-actor-profile.mjs`, `scripts/test-identity-hero-recovery.mjs`).
  2. LF-normalized SHA-256 verification of `src/main.tsx` in `scripts/test-app-intro-branding-07.mjs` so Windows `core.autocrlf=true` checkouts validate the exact same content digest as Ubuntu without weakening the hash assertion.
- **No product runtime code, Android version, signing, Supabase or Vercel production settings were modified.**
