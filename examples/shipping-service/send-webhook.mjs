/**
 * Tells the shop where a parcel is.
 *
 *   SERVICE_SECRET=<the shared key> node send-webhook.mjs https://shop.example.com <tracking number>
 *
 * The shop answers 202 when it takes the message. It ignores a tracking number it does not know.
 */
import { signWebhook } from './signature.mjs';

const SERVICE = 'WeightRates';
const [shop, trackingNumber] = process.argv.slice(2);
if (!shop || !trackingNumber || !process.env.SERVICE_SECRET) {
    console.error('usage: SERVICE_SECRET=… node send-webhook.mjs <address of the shop> <tracking number>');
    process.exit(1);
}

const url = new URL(`/ext/${SERVICE}/webhook`, shop);
const body = Buffer.from(
    JSON.stringify({
        capability: 'shipping',
        event: 'tracking',
        data: {
            events: [
                {
                    tracking_number: trackingNumber,
                    status: 'in_transit',
                    provider_status: 'ON_THE_WAY',
                    occurred_at: Math.floor(Date.now() / 1000),
                    message: 'Left the warehouse',
                },
            ],
        },
    }),
);
const headers = { 'content-type': 'application/json', ...signWebhook(process.env.SERVICE_SECRET, SERVICE, url.pathname, body) };
const response = await fetch(url, { method: 'POST', headers, body });
console.log(response.status);
process.exitCode = response.status === 202 ? 0 : 1;
