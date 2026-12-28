/** Signature `v1` between S-Cart Rust and an outside service, in both directions. */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/** Largest difference between the two clocks, in seconds. */
const MAX_SKEW = 300;
/** How long a nonce is remembered, in seconds. */
const NONCE_LIFE = 600;
/** Nonces seen, with the second they may be forgotten. Several servers need a shared store instead, such as Redis. */
const seen = new Map();

const now = () => Math.floor(Date.now() / 1000);

/** `v1=<hex>` over the six lines both sides build in the same way. */
export function sign(secret, method, path, timestamp, nonce, body) {
    const bodyHash = createHash('sha256').update(body).digest('hex');
    const text = ['v1', method, path, timestamp, nonce, bodyHash].join('\n');
    return `v1=${createHmac('sha256', secret).update(text).digest('hex')}`;
}

/** Why a request from the shop is refused, or `null` when it is genuine. `path` is as received, with its query. */
export function checkRequest(secret, method, path, headers, body) {
    const timestamp = headers['x-gp247-timestamp'] ?? '';
    const nonce = headers['x-gp247-nonce'] ?? '';
    if (!/^\d{1,12}$/.test(timestamp) || !/^[0-9a-f]{32}$/.test(nonce)) return 'headers missing';
    if (Math.abs(now() - Number(timestamp)) > MAX_SKEW) return 'too old, or the clocks differ';
    const expected = Buffer.from(sign(secret, method, path, timestamp, nonce, body));
    const given = Buffer.from(headers['x-gp247-signature'] ?? '');
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'wrong signature';
    for (const [old, until] of seen) if (until < now()) seen.delete(old);
    if (seen.has(nonce)) return 'sent twice';
    seen.set(nonce, now() + NONCE_LIFE);
    return null;
}

/** Headers of the answer: the status is signed too, and the nonce is the one of the request. */
export function signResponse(secret, status, path, nonce, body) {
    const timestamp = String(now());
    return {
        'x-gp247-timestamp': timestamp,
        'x-gp247-nonce': nonce,
        'x-gp247-signature': sign(secret, `RESPONSE ${status}`, path, timestamp, nonce, body),
    };
}

/** Headers of a message this service sends to the shop. */
export function signWebhook(secret, service, path, body) {
    const timestamp = String(now());
    const nonce = randomBytes(16).toString('hex');
    return {
        'x-gp247-service': service,
        'x-gp247-timestamp': timestamp,
        'x-gp247-nonce': nonce,
        'x-gp247-signature': sign(secret, 'POST', path, timestamp, nonce, body),
    };
}
