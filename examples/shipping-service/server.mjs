/**
 * A delivery service for S-Cart Rust: one price per started kilogram. Node.js 22 or newer, no other package.
 *
 *   SERVICE_SECRET=<the shared key> node server.mjs
 *
 * PORT (9100) and HOST (127.0.0.1) say where it listens. Put HTTPS in front of it, or keep it on the private network of the
 * shop: this program only speaks plain HTTP.
 */
import { createServer } from 'node:http';
import { checkRequest, signResponse } from './signature.mjs';

const secret = process.env.SERVICE_SECRET ?? '';
if (!/^[\x21-\x7e]{32,255}$/.test(secret)) {
    console.error('SERVICE_SECRET must have 32 to 255 letters, digits or signs, and no spaces.');
    process.exit(1);
}

/** What the shop reads when the service is registered. */
const manifest = {
    manifestVersion: 1,
    platforms: ['rust'],
    tier: 'service',
    configGroup: 'Plugins',
    configKey: 'WeightRates',
    configCode: 'Shipping',
    name: 'Delivery by weight',
    version: '1.0.0',
    auth: 'Your name',
    storeScope: 'store',
    permissions: ['service.webhook'],
    capabilities: [{ name: 'shipping', version: 1, features: ['webhook'] }],
};

/** Price of a parcel, in cents of a US dollar: 2.00, and 1.50 for every started kilogram. */
function priceInCents(grams) {
    return 200 + 150 * Math.max(1, Math.ceil(grams / 1000));
}

/** Answers `POST /shipping/rates`. */
function rates(request) {
    const grams = request.items.reduce((sum, item) => sum + item.weight_grams * item.qty, 0);
    const cents = priceInCents(grams);
    return {
        rates: [
            {
                service_code: 'standard',
                title: 'Standard delivery',
                // Money is always text with a point, never a JSON number.
                amount: { amount: `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`, currency: 'USD' },
                eta_min_days: 2,
                eta_max_days: 4,
            },
        ],
    };
}

/** The answer to a request that was signed with the shared key: status and body. */
function answer(method, path, body) {
    if (method === 'GET' && path === '/manifest') return [200, manifest];
    if (method === 'GET' && path === '/health') return [200, { status: 'ok', version: manifest.version }];
    if (method === 'POST' && path === '/shipping/rates') return [200, rates(JSON.parse(body.toString('utf8')))];
    return [404, { error: { code: 'not_found', message: 'This service does not know that address.' } }];
}

createServer(async (request, response) => {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > 1024 * 1024) return request.destroy();
        chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    const refused = checkRequest(secret, request.method, request.url, request.headers, body);
    if (refused) {
        console.warn(`${request.method} ${request.url} refused: ${refused}`);
        // Not signed: a stranger must not get a signature out of this service.
        response.writeHead(401).end();
        return;
    }
    let [status, content] = [500, { error: { code: 'failed', message: 'The service has a problem.' } }];
    try {
        [status, content] = answer(request.method, request.url.split('?')[0], body);
    } catch (error) {
        console.error(error);
    }
    const text = Buffer.from(JSON.stringify(content));
    const headers = signResponse(secret, status, request.url, request.headers['x-gp247-nonce'], text);
    response.writeHead(status, { 'content-type': 'application/json', ...headers }).end(text);
    console.log(`${request.method} ${request.url} ${status}`);
}).listen(Number(process.env.PORT ?? 9100), process.env.HOST ?? '127.0.0.1', function () {
    console.log(`listening on ${this.address().address}:${this.address().port}`);
});
