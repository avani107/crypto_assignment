function modInverse(a, m) {
  a = ((a % m) + m) % m;
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) return x;
  }
  return null;
}

function encrypt() {
  const message = document.getElementById("message").value.toUpperCase();
  const a = parseInt(document.getElementById("a").value);
  const b = parseInt(document.getElementById("b").value);
  const output = document.getElementById("output");
  const steps = document.getElementById("steps");
  steps.innerHTML = "";

  if (!message || isNaN(a) || isNaN(b)) {
    output.textContent = "Please enter all fields correctly.";
    return;
  }

  let cipher = "";
  for (let char of message) {
    if (char >= "A" && char <= "Z") {
      let x = char.charCodeAt(0) - 65;
      let enc = (a * x + b) % 26;
      let encryptedChar = String.fromCharCode(enc + 65);
      cipher += encryptedChar;

      let card = document.createElement("div");
      card.className = "step-card";
      card.innerHTML = `
        <h3>Encryption Step</h3>
        <p><b>Input:</b> ${char} → ${x}</p>
        <p><b>Formula:</b> (${a}×${x} + ${b}) mod 26 = ${enc}</p>
        <p><b>Output:</b> ${encryptedChar}</p>`;
      steps.appendChild(card);
    } else {
      cipher += char;
    }
  }
  output.textContent = "Encrypted Message: " + cipher;
}

function decrypt() {
  const message = document.getElementById("message").value.toUpperCase();
  const a = parseInt(document.getElementById("a").value);
  const b = parseInt(document.getElementById("b").value);
  const output = document.getElementById("output");
  const steps = document.getElementById("steps");
  steps.innerHTML = "";

  const a_inv = modInverse(a, 26);
  if (a_inv === null) {
    output.textContent = "Invalid key 'a'. It must be coprime to 26.";
    return;
  }

  let plain = "";
  for (let char of message) {
    if (char >= "A" && char <= "Z") {
      let y = char.charCodeAt(0) - 65;
      let dec = (a_inv * (y - b + 26)) % 26;
      let decryptedChar = String.fromCharCode(dec + 65);
      plain += decryptedChar;

      let card = document.createElement("div");
      card.className = "step-card";
      card.innerHTML = `
        <h3>Decryption Step</h3>
        <p><b>Input:</b> ${char} → ${y}</p>
        <p><b>Formula:</b> ${a_inv}×(${y} - ${b}) mod 26 = ${dec}</p>
        <p><b>Output:</b> ${decryptedChar}</p>`;
      steps.appendChild(card);
    } else {
      plain += char;
    }
  }
  output.textContent = "Decrypted Message: " + plain;
}
