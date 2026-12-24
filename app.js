'use strict';
const KEY = 'research-pass', main = document.getElementById('main'), form = document.getElementById('lock'), msg = document.getElementById('msg'), pass = document.getElementById('pass');
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const mem = { get() { try { return localStorage.getItem(KEY); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch {} }, del() { try { localStorage.removeItem(KEY); } catch {} } };
async function open(p) {
  const r = await fetch('data.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('net');
  const d = await r.json(), s = crypto.subtle;
  const k = await s.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(d.salt), iterations: d.iter }, await s.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const html = new TextDecoder().decode(await s.decrypt({ name: 'AES-GCM', iv: bytes(d.iv) }, k, bytes(d.data)));
  mem.set(p); main.innerHTML = html; document.body.classList.remove('locked');
  main.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  const b = document.createElement('button'); b.className = 'out'; b.textContent = 'נעילת האתר במכשיר הזה'; b.onclick = () => { mem.del(); location.reload(); }; main.append(b);
}
async function attempt(p, saved) {
  const btn = form.querySelector('button'); btn.disabled = true; msg.textContent = 'פותח…';
  try { await open(p); } catch (e) {
    const wrong = e.name === 'OperationError'; if (wrong && saved) mem.del();
    msg.textContent = wrong ? (saved ? 'הסיסמה הוחלפה. צריך להקליד את החדשה' : 'הסיסמה לא נכונה') : 'האתר לא נטען. בדוק את החיבור ונסה שוב'; btn.disabled = false;
  }
}
form.addEventListener('submit', e => { e.preventDefault(); attempt(pass.value.trim().toLowerCase()); });
if (mem.get()) attempt(mem.get(), true);
