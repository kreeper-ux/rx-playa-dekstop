// Одноразовые коды RFC 6238: те же, что показывают Google Authenticator и Яндекс Ключ. Всё считается в браузере.
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Новый секретный ключ: 160 случайных бит в base32. */
export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => ABC[b & 31]).join("");

function bytes(key: string) {
  const out = new Uint8Array(Math.floor((key.length * 5) / 8));
  let bits = 0, value = 0, n = 0;
  for (const c of key) {
    value = ((value << 5) | ABC.indexOf(c)) & 0xfff;
    bits += 5;
    if (bits >= 8) out[n++] = (value >> (bits -= 8)) & 255;
  }
  return out;
}

export async function codeAt(key: string, seconds: number) {
  const hmac = await crypto.subtle.importKey("raw", bytes(key), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const step = new DataView(new ArrayBuffer(8));
  step.setUint32(4, Math.floor(seconds / 30));
  const mac = new DataView(await crypto.subtle.sign("HMAC", hmac, step.buffer));
  return String((mac.getUint32(mac.getUint8(19) & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
}

/** Соседние полминуты тоже подходят: часы телефона и компьютера расходятся. */
export async function matches(key: string, code: string) {
  const now = Date.now() / 1000;
  return (await Promise.all([-30, 0, 30].map((d) => codeAt(key, now + d)))).includes(code);
}
