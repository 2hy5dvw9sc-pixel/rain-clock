// Sends one Web Push message (RFC 8291 encryption, RFC 8292 sign-in). No packages needed.
import crypto from 'node:crypto';
const b64 = b => Buffer.from(b).toString('base64url'), un = s => Buffer.from(s, 'base64url'), mac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();

export function encrypt(text, sub, salt = crypto.randomBytes(16), priv) {
  const ec = crypto.createECDH('prime256v1'); if (priv) ec.setPrivateKey(priv); else ec.generateKeys();
  const ua = un(sub.keys.p256dh), me = ec.getPublicKey();
  const ikm = mac(mac(un(sub.keys.auth), ec.computeSecret(ua)), Buffer.concat([Buffer.from('WebPush: info\0'), ua, me, Buffer.from([1])]));
  const prk = mac(salt, ikm), key = mac(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16), iv = mac(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);
  const c = crypto.createCipheriv('aes-128-gcm', key, iv), body = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  return Buffer.concat([salt, Buffer.from([0, 0, 16, 0, me.length]), me, body]);
}

export function token(endpoint, pub, key, now = Date.now()) {
  const p = un(pub), jwk = { kty: 'EC', crv: 'P-256', x: b64(p.subarray(1, 33)), y: b64(p.subarray(33)), d: key };
  const head = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: 'https://2hy5dvw9sc-pixel.github.io/rain-clock/' }));
  return head + '.' + b64(crypto.sign('sha256', Buffer.from(head), { key: crypto.createPrivateKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }));
}

export async function push(box, message) {
  const r = await fetch(box.sub.endpoint, { method: 'POST', body: encrypt(JSON.stringify(message), box.sub), headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high', Authorization: `vapid t=${token(box.sub.endpoint, box.pub, box.key)}, k=${box.pub}` } });
  return r.status;
}
