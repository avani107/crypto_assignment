// affine.js — tailored for your current simulation.html
// IDs expected exactly: message, a, b, encryptBtn, decryptBtn, clearAll, output, stepsContainer
// Validator IDs (optional): a_check, checkBtn, checkResult

(function () {
  // ---------- helpers ----------
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = a % b; a = b; b = t; }
    return a;
  }
  function modInverse(a, m = 26) {
    a = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
    return null;
  }
  function isLetter(ch) { return /[A-Za-z]/.test(ch); }
  function isUpper(ch) { return ch >= 'A' && ch <= 'Z'; }
  function isLower(ch) { return ch >= 'a' && ch <= 'z'; }
  function escapeHtml(s) {
    if (s === ' ') return '(space)';
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function safeGet(id) {
    const el = document.getElementById(id);
    if (!el) console.warn(`affine.js: element '#${id}' not found.`);
    return el;
  }

  // ---------- DOM references ----------
  const msgEl = safeGet('message');
  const aEl = safeGet('a');
  const bEl = safeGet('b');
  const encryptBtn = safeGet('encryptBtn');
  const decryptBtn = safeGet('decryptBtn');
  const clearBtn = safeGet('clearAll');
  const outputEl = safeGet('output');
  const stepsContainer = safeGet('stepsContainer');

  const aCheckEl = safeGet('a_check');
  const checkBtn = safeGet('checkBtn');
  const checkResult = safeGet('checkResult');

  // ---------- table builders ----------
  function buildEncryptTable(plaintext, aNum, bNum) {
    let rows = [];
    rows.push(`<tr>
      <th>Plaintext</th><th>x (num)</th><th>Formula (a·x + b) mod 26</th><th>y (num)</th><th>Cipher</th>
    </tr>`);
    let result = '';
    for (const ch of plaintext) {
      if (isLetter(ch)) {
        const base = isUpper(ch) ? 65 : 97;
        const x = ch.charCodeAt(0) - base;
        const y = (aNum * x + bNum) % 26;
        const cipher = String.fromCharCode(y + base);
        result += cipher;
        rows.push(`<tr>
          <td>${escapeHtml(ch)}</td>
          <td>${x}</td>
          <td>${aNum}×${x} + ${bNum} ≡ ${y}</td>
          <td>${y}</td>
          <td>${cipher}</td>
        </tr>`);
      } else {
        result += ch;
        rows.push(`<tr>
          <td>${escapeHtml(ch)}</td>
          <td>—</td>
          <td>Non-letter (unchanged)</td>
          <td>—</td>
          <td>${escapeHtml(ch)}</td>
        </tr>`);
      }
    }
    return { result, table: `<table>${rows.join('')}</table>` };
  }

  function buildDecryptTable(ciphertext, aNum, bNum) {
    const aInv = modInverse(aNum, 26);
    let rows = [];
    rows.push(`<tr>
      <th>Ciphertext</th><th>y (num)</th><th>Formula (a⁻¹·(y-b) mod 26)</th><th>x (num)</th><th>Plain</th>
    </tr>`);
    let result = '';
    for (const ch of ciphertext) {
      if (isLetter(ch)) {
        const base = isUpper(ch) ? 65 : 97;
        const y = ch.charCodeAt(0) - base;
        let x = (aInv * ((y - bNum + 26) % 26)) % 26;
        if (x < 0) x += 26;
        const plain = String.fromCharCode(x + base);
        result += plain;
        rows.push(`<tr>
          <td>${escapeHtml(ch)}</td>
          <td>${y}</td>
          <td>${aInv}×(${y}-${bNum}) mod 26 ≡ ${x}</td>
          <td>${x}</td>
          <td>${plain}</td>
        </tr>`);
      } else {
        result += ch;
        rows.push(`<tr>
          <td>${escapeHtml(ch)}</td>
          <td>—</td>
          <td>Non-letter (unchanged)</td>
          <td>—</td>
          <td>${escapeHtml(ch)}</td>
        </tr>`);
      }
    }
    return { result, table: `<table>${rows.join('')}</table>` };
  }

  // ---------- core actions (global functions too) ----------
  window.runEncrypt = function runEncrypt() {
    if (!msgEl || !aEl || !bEl || !outputEl || !stepsContainer) {
      console.error('RunEncrypt: required elements missing.');
      return;
    }
    const plaintextRaw = msgEl.value || '';
    const aNum = parseInt(aEl.value, 10);
    const bNum = parseInt(bEl.value, 10);

    if (!Number.isFinite(aNum) || !Number.isFinite(bNum)) {
      outputEl.innerHTML = `<span style="color:#ffb3b3">Enter numeric keys a and b.</span>`;
      stepsContainer.innerHTML = '';
      return;
    }
    if (gcd(aNum, 26) !== 1) {
      outputEl.innerHTML = `<span style="color:#ffb3b3">Invalid key 'a' — gcd(a,26) must be 1.</span>`;
      stepsContainer.innerHTML = '';
      return;
    }

    const out = buildEncryptTable(String(plaintextRaw), aNum, bNum);
    outputEl.innerHTML = `<strong>Encrypted Text:</strong> ${escapeHtml(out.result)}`;
    stepsContainer.innerHTML = out.table;
  };

  window.runDecrypt = function runDecrypt() {
    if (!msgEl || !aEl || !bEl || !outputEl || !stepsContainer) {
      console.error('RunDecrypt: required elements missing.');
      return;
    }
    const ciphertextRaw = msgEl.value || '';
    const aNum = parseInt(aEl.value, 10);
    const bNum = parseInt(bEl.value, 10);

    if (!Number.isFinite(aNum) || !Number.isFinite(bNum)) {
      outputEl.innerHTML = `<span style="color:#ffb3b3">Enter numeric keys a and b.</span>`;
      stepsContainer.innerHTML = '';
      return;
    }
    if (gcd(aNum, 26) !== 1) {
      outputEl.innerHTML = `<span style="color:#ffb3b3">Invalid key 'a' — gcd(a,26) must be 1.</span>`;
      stepsContainer.innerHTML = '';
      return;
    }

    const inv = modInverse(aNum, 26);
    if (inv === null) {
      outputEl.innerHTML = `<span style="color:#ffb3b3">No modular inverse found for a.</span>`;
      stepsContainer.innerHTML = '';
      return;
    }

    const out = buildDecryptTable(String(ciphertextRaw), aNum, bNum);
    outputEl.innerHTML = `<strong>Decrypted Text:</strong> ${escapeHtml(out.result)}`;
    stepsContainer.innerHTML = out.table;
  };

  // ---------- attach event listeners (safe) ----------
  function attachListeners() {
    if (encryptBtn) encryptBtn.addEventListener('click', runEncrypt);
    // also allow inline onclick="encrypt()" older pages — define global alias
    window.encrypt = runEncrypt;

    if (decryptBtn) decryptBtn.addEventListener('click', runDecrypt);
    window.decrypt = runDecrypt;

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (msgEl) msgEl.value = '';
        if (outputEl) outputEl.innerHTML = '';
        if (stepsContainer) stepsContainer.innerHTML = '';
      });
    }

    // validator
    if (checkBtn && aCheckEl && checkResult) {
      checkBtn.addEventListener('click', () => {
        const aVal = parseInt(aCheckEl.value, 10);
        if (!Number.isFinite(aVal)) {
          checkResult.textContent = 'Enter numeric a';
          checkResult.style.background = '';
          return;
        }
        const g = gcd(aVal, 26);
        if (g === 1) {
          const inv = modInverse(aVal, 26);
          checkResult.textContent = `Valid — gcd(${aVal},26)=1 — inverse = ${inv}`;
          checkResult.style.background = 'linear-gradient(90deg,#7b61ff,#00e5ff)';
          checkResult.style.color = '#00131a';
        } else {
          checkResult.textContent = `Invalid — gcd(${aVal},26) = ${g}`;
          checkResult.style.background = 'rgba(255,0,0,0.08)';
          checkResult.style.color = '#8b0000';
        }
      });
    }
  }

  // attach when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachListeners);
  } else {
    attachListeners();
  }

  // small console hint
  console.info('affine.js loaded — runEncrypt() & runDecrypt() available (and buttons attached).');
})();
