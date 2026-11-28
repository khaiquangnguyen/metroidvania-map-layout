// Encrypts _src/index.html (git-ignored) into index.html behind a password.
// Usage: SITE_PASSWORD=... node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const pw = process.env.SITE_PASSWORD;
if (!pw) { console.error('Set SITE_PASSWORD'); process.exit(1); }
const ITER = 310000;
const plain = readFileSync('_src/index.html');
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
const b64 = (u) => Buffer.from(u).toString('base64');

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Metroidvania Analysis</title>
<style>
:root { color-scheme: light dark; --bg: #fff; --fg: #1b1d22; --muted: #5d6472; --line: #dfe2e8; --panel: #f4f5f8; }
@media (prefers-color-scheme: dark) { :root { --bg: #15171c; --fg: #e8eaef; --muted: #9aa2b1; --line: #2e333d; --panel: #1e2128; } }
html, body { margin: 0; height: 100%; background: var(--bg); color: var(--fg); font: 14px/1.45 "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
body { display: grid; place-items: center; padding: 16px; box-sizing: border-box; }
form { width: min(340px, 100%); display: grid; gap: 10px; padding: 24px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
h1 { margin: 0; font: 400 24px Georgia, "Times New Roman", serif; }
p { margin: 0; color: var(--muted); font-size: 12.5px; }
input, button { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); color: var(--fg); }
button { cursor: pointer; font-weight: 600; }
#err { color: #d2645f; min-height: 1.2em; }
</style>
</head>
<body>
<form id="f">
  <h1>Metroidvania Analysis</h1>
  <p>This page is password protected.</p>
  <input id="pw" type="password" autocomplete="current-password" aria-label="Password" placeholder="Password" required autofocus>
  <button type="submit">Open</button>
  <p id="err" role="alert"></p>
</form>
<script>
const D = { salt: "${b64(salt)}", iv: "${b64(iv)}", iter: ${ITER}, ct: "${b64(ct)}" };
const u8 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function open(pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u8(D.salt), iterations: D.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8(D.iv) }, key, u8(D.ct));
  const html = new TextDecoder().decode(pt);
  try { sessionStorage.setItem('mv-pw', pw); } catch (e) {}
  document.open(); document.write(html); document.close();
}
const f = document.getElementById('f'), err = document.getElementById('err');
f.addEventListener('submit', async (e) => {
  e.preventDefault(); err.textContent = 'Opening…';
  try { await open(document.getElementById('pw').value); } catch (x) { err.textContent = 'Wrong password.'; }
});
let saved = null; try { saved = sessionStorage.getItem('mv-pw'); } catch (e) {}
if (saved) open(saved).catch(() => { try { sessionStorage.removeItem('mv-pw'); } catch (e) {} });
</script>
</body>
</html>
`;
writeFileSync('index.html', page);
console.log('index.html written,', plain.length, 'bytes encrypted');
