# SRI v0.1.0 — PHP Edition
Target: https://github.com/denuwan0/SRI. Single-user localhost development prototype. This package is an overlay installer, not a vendored CI4 distribution. Composer downloads CI4 4.6 appstarter. No paid API required.

## Windows setup
1. Install PHP 8.2+, Composer, MySQL 8, Node.js (optional CSS build), and Ollama. Enable PHP intl, mbstring, mysqli, curl, openssl and required Composer extensions. Verify `php -v` and `composer -V`.
2. Extract this archive. Open PowerShell in the project root. Run `powershell -ExecutionPolicy Bypass -File .\install.ps1` (only for this trusted local script). Composer needs internet.
3. Import `database/schema.sql` using MySQL Workbench or mysql client. Prefer a dedicated database user with SELECT, INSERT, DELETE on sri.memories rather than root. Configure backend/.env database settings.
4. Generate a password hash: `php -r 'echo password_hash(readline("SRI password: "), PASSWORD_DEFAULT), PHP_EOL;'` (if PowerShell quoting fails, use cmd or a temporary PHP script). Put the resulting hash inside single quotes in `sri.passwordHash` in backend/.env. Never commit this file. Use a strong password.
5. Run `ollama pull qwen2.5:3b` and ensure Ollama is running locally. Test `curl.exe http://127.0.0.1:11434/api/tags`.
6. In project root, optionally run `npm install` then `npm run css`; rerun install.ps1 to copy built assets. Plain CSS is included so Node is optional.
7. `cd backend` then `php spark serve --host localhost --port 8080`. Open http://localhost:8080/sri/index.html in Chrome or Edge. Sign in, select a voice, try time, remember buy milk, list memories, and a general AI question.
8. Optional cloud: set sri.cloudEnabled=true and sri.openaiKey in backend/.env, then explicitly check cloud fallback in UI. Only current command is sent to cloud; saved memories are supplied to local Ollama only. Cloud calls can cost money.

## API
GET /api/sri/session returns authentication status and CSRF token. POST /api/sri/login accepts password. POST /api/sri/chat accepts message and cloud boolean. POST /api/sri/delete accepts memory id. POST /api/sri/logout ends session. All POSTs require X-SRI-CSRF and authenticated session except login. Same-origin only. No mobile bearer token yet. Use HTTPS and secure cookies before any remote deployment; do not expose spark or Ollama publicly.

## Limitations
Browser recognition may send audio to vendor servers and may stop unexpectedly; wake phrase is foreground speech recognition, not dedicated offline wake-word detection. TTS voice availability varies. PWA caches static shell only; commands require local server, AI requires Ollama. No native app control, WhatsApp, PC, solar or system touch access yet. No multi-user support. Memory is plaintext in local MySQL; delete via ID. No persistent chat history. PHP and JS syntax checks only; full CI4 install, DB and browser testing required. Existing GitHub repository has not been modified.

## GitHub
Clone target repo, copy this package contents into clone (preserve existing LICENSE), review changes, create branch feat/php-phase1, commit and push. Open PR. Generated backend and secrets excluded. Do not overwrite existing work without review.
