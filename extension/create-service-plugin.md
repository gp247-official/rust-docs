> 🌐 **Language:** [🇻🇳 Tiếng Việt](./create-service-plugin_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./create-service-plugin_ja.md)

# Create an external service: delivery and payment

## Introduction
An external service is a web server of yours that S-Cart Rust calls to ask for delivery fees or to open a payment page. This page is for developers, in any language. After reading it
you can run the sample service, you know how the two sides sign to recognise each other, and you know what S-Cart does when the service fails.

## At a glance

```mermaid
sequenceDiagram
    participant K as Customer
    participant S as S-Cart
    participant D as Service
    K->>S: Reaches the delivery step
    S->>D: Asks for fees (signed)
    D-->>S: Fees (signed)
    S-->>K: Shows the fees to choose from
    D->>S: Webhook: parcel on its way
    S-->>D: 202 received
```

- **The two sides share one secret key.** Every request and every answer is signed with it.
- **A failing service does not break the shop**: its method is hidden for a while, the others still work.
- **The sample service runs right away**: [examples/shipping-service](../examples/shipping-service/), written in Node.js, without any library.

## On this page
- [What the service must answer](#what-the-service-must-answer)
- [Try the sample service](#try-the-sample-service)
- [How to sign](#how-to-sign) — with numbers to check yourself
- [The request for fees and a valid answer](#the-request-for-fees-and-a-valid-answer)
- [Webhook](#webhook-the-service-tells-the-shop) — the service tells the shop
- [When the service fails, changes version or changes key](#when-the-service-fails-changes-version-or-changes-key)

## What the service must answer

| Address | When it is called | Answer |
|---|---|---|
| `GET /manifest` | At registration and at a refresh | The file that describes the service, see below |
| `GET /health` | Every minute | `{"status": "ok", "version": "1.0.0"}`, with the `version` of the manifest |
| `POST /shipping/rates` | When a customer reaches the delivery step | The table of fees |
| `POST /payment/collect` | When a customer chooses to pay through the service | The address of the payment page |

Every address, field and time limit is described in two OpenAPI contracts. Read them before you write a real service:

- [Delivery: shipping_v1](./service-contracts/shipping_v1.openapi.yaml) — quote fees, create a shipment, print a label, track, cancel
- [Payment: payment_v1](./service-contracts/payment_v1.openapi.yaml) — open a payment, refund

The manifest of the sample service:

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "service",
    "configGroup": "Plugins",
    "configKey": "WeightRates",
    "configCode": "Shipping",
    "name": "Delivery by weight",
    "version": "1.0.0",
    "auth": "Your name",
    "storeScope": "store",
    "permissions": ["service.webhook"],
    "capabilities": [{ "name": "shipping", "version": 1, "features": ["webhook"] }]
}
```

- **`capabilities`** — what the service does: `shipping` or `payment`, with `version` `1`. Anything else is refused (`capability_unknown`). In `features`, write only what already works; the
  admin area shows buttons only for those.
- **`permissions`** — write `service.webhook` when the service calls the shop back. When it does not, leave the list empty.
- **`name`** — for payment, this is the name customers see at checkout. Choose one they understand.
- **`configKey`** — follows the [general naming rules](./extension-introduction.md#naming-your-extension); it cannot be changed after registration.

## Try the sample service

These steps run the service next to a test site installed with Docker, on the private network of that site.

1. Go to the site's `deploy/docker` folder and create the shared key:

   ```sh
   export SERVICE_SECRET=$(openssl rand -hex 32)
   ```

2. Run the service. Replace `~/rust-docs` with the place where you keep this documentation, and `scart-prod` with the name in the first column of `docker compose ls`:

   ```sh
   docker run --detach --name rates --network scart-prod_back \
     --env SERVICE_SECRET --env HOST=0.0.0.0 \
     --volume ~/rust-docs/examples/shipping-service:/app:ro --workdir /app \
     node:24-slim node server.mjs
   docker logs rates
   ```

   Result: `listening on 0.0.0.0:9100`.

3. Register it with the shop, then approve it:

   ```sh
   printf '%s\n' "$SERVICE_SECRET" | docker compose exec -T web \
     s-cart gp247:ext-service-add http://rates:9100 --stdin --allow-private-network --force
   docker compose exec web s-cart gp247:ext-approve plugin WeightRates
   docker compose exec web s-cart gp247:ext-service-check WeightRates
   ```

   Result: `WeightRates answers.`

4. Open the shop, put an item in the cart and go to the delivery step: there is a new line "Standard delivery". If it is missing, open the
   **Shipping** screen (`/gp247_admin/config/shipping`) and check that delivery is turned on.

![The Delivery step of the checkout: Standard delivery of the sample service at 3.50 USD, estimated 2–4 days, above the built-in method](./images/create-service-plugin-checkout_en.png)

**You can also register in the admin area:**

1. Open **Extensions**, go to **Register an external service**, and enter the service URL and the shared key.
2. Enter your own sign-in password. The site asks again because the service receives data of the shop.
3. When the service runs on the private network of the server, tick the box for that. Press **Register**.
4. The service shows in the list below, with the capabilities and permissions waiting for approval. Read them carefully, then press **Approve and activate**.

![The form Register an external service filled in with the service URL, the shared key and your own password; below are the box for a private network and the button Register](./images/create-service-plugin-register_en.png)

After several wrong passwords you have to wait: six tries a minute are allowed.

> ⚠️ **Note:** `--allow-private-network` and `http://` are only for a service on the private network of the server. A service anywhere else needs an `https://` address and must not use this flag.

## How to sign

Every request of the shop has four headers:

| Header | Content |
|---|---|
| `X-GP247-Service` | The `configKey` of the service. During registration it is `pending-…`, so do not use it to choose a key |
| `X-GP247-Timestamp` | The time of sending, in Unix seconds |
| `X-GP247-Nonce` | 32 hex characters, different for every request |
| `X-GP247-Signature` | `v1=` followed by the signature in lower-case hex |

The signature is an HMAC-SHA256 with the shared key, over six lines joined by newline characters:

```text
v1
<method: GET, POST…>
<path, with ?query when there is one>
<timestamp>
<nonce>
<SHA-256 of the body, in hex; for an empty body, the SHA-256 of the empty string>
```

**When it receives a request**, the service does this in order:

1. Refuse it when the time is more than 300 seconds off.
2. Work out the signature again and compare with a constant-time function (`timingSafeEqual`, `hash_equals`…).
3. Refuse it when the nonce was already seen in the last 10 minutes.

**When it answers**, the service signs too, over the same six lines, with three differences:

- The method line is `RESPONSE` and the status code, for example `RESPONSE 200`.
- The nonce is **the nonce of the request**, not a new one.
- Send `X-GP247-Timestamp`, `X-GP247-Nonce` and `X-GP247-Signature`.

An answer that is not signed, or signed wrongly, is thrown away and counts as a failure.

Complete code: [signature.mjs](../examples/shipping-service/signature.mjs).

**Numbers to check yourself.** With the key `example-shared-key-0123456789abcdef` and the nonce `0123456789abcdef0123456789abcdef`:

| | Request | Answer |
|---|---|---|
| Method, path | `GET`, `/health` | `RESPONSE 200`, `/health` |
| Timestamp | `1767225600` | `1767225601` |
| Body | empty | `{"status":"ok","version":"1.0.0"}` |
| Signature | `v1=cec3b34d5a0a334bbd64df0a590a08bc1bd4b5162d99036acbd2304d830506ef` | `v1=595285b5a04bf02aab89a19b4d23b5ea22ee9d26d887e47207ece89a1c118052` |

> ⚠️ **Note:** a proxy in front of the service must not change the path. If you register `https://example.com/gp247`, the signature is made over `/gp247/manifest`, exactly as the shop calls it.

## The request for fees and a valid answer

The shop sends `POST /shipping/rates` (empty fields left out here):

```json
{
    "store_id": "1",
    "origin": { "country": "VN" },
    "destination": { "country": "VN", "province": "", "district": "", "ward": "", "postcode": "" },
    "items": [
        {
            "name": "Tea kettle",
            "qty": 4,
            "weight_grams": 500,
            "unit_value": { "amount": "30.00", "currency": "USD" },
            "sku": "KETTLE-1"
        }
    ],
    "declared_value": { "amount": "120", "currency": "USD" },
    "cod_amount": null
}
```

The sample service answers:

```json
{
    "rates": [
        {
            "service_code": "standard",
            "title": "Standard delivery",
            "amount": { "amount": "5.00", "currency": "USD" },
            "eta_min_days": 2,
            "eta_max_days": 4
        }
    ]
}
```

- **Money is text, not a number**: `"5.00"`, not `5.00`. The currency is the carrier's; the shop converts it.
- **There is no name, phone number or street address of the customer** in a request for fees. Those fields are there but empty; do not refuse the request because of that. They are filled in when a
  shipment is created.
- **When you cannot deliver to that place**, answer `"rates": []` with an entry in `errors`, not an HTTP error.
- **Answer within a few seconds.** A request for fees has 4.5 seconds, repeated calls included; after that the customer does not see this method.

## Webhook: the service tells the shop

The service calls `POST <shop address>/ext/<configKey>/webhook`, signed like a request, with the method `POST`. The body is at most 1 MB:

```json
{
    "capability": "shipping",
    "event": "tracking",
    "data": {
        "events": [
            {
                "tracking_number": "TRACK1",
                "status": "in_transit",
                "provider_status": "ON_THE_WAY",
                "occurred_at": 1767225600,
                "message": "Left the warehouse"
            }
        ]
    }
}
```

Send a test with the sample service (needs Node.js 22 or later on your computer):

```sh
node ~/rust-docs/examples/shipping-service/send-webhook.mjs https://shop.example.com TRACK1
```

| Status | Meaning | What to do |
|---|---|---|
| `202` | Received, the shop handles it later | Done |
| `401` | The signature is missing or wrong, the time is off, or the nonce was used | Check the key and the clock; use a new nonce to send again |
| `404` | No such service, not approved, or `service.webhook` not declared | Check the registration |
| `400`, `422` | The body has the wrong form, or the job is not in `capabilities` | Fix the body |
| `429` | Too many calls, 120 a minute by default | Wait a minute and send again |

Sending the same event twice does no harm: the shop drops the repeat. A shipment the shop does not know is ignored, and the answer is still `202`.

## When the service fails, changes version or changes key

**The service fails.** After three failures in a row the shop stops calling and hides the method. It still asks `/health` every minute; one right answer brings the method back.
`gp247:doctor` reports it on the line `extension_services`.

**A new version.** Raise `version` in the manifest, restart the service, then:

```sh
docker compose exec web s-cart gp247:ext-service-refresh WeightRates
```

When the permissions and `capabilities` are the same, the new version is used right away. When they changed, it needs approval again; meanwhile the approved version keeps running.

**A new key.** First let the service use the new key, then tell the shop right after. In the admin area: open **Extensions**, find the row of the service, press **Change key**,
enter the new key and your own sign-in password, then press **Save**. Or use the command line:

```sh
printf '%s\n' "$NEW_SECRET" | docker compose exec -T web \
  s-cart gp247:ext-service-secret WeightRates --stdin --force
```

The shop tries the new key before saving it. When the service does not use it yet, the command says `service_bad_response` and the old key stays. Between the two steps the method may be missing for a
moment, so do this at a quiet time.

**A new address.** Run the service at the new address with the same key, then press **Change address** on the row of the service. The shop calls the new address before saving it; if
that same service does not answer there, the old address stays.

## Conditions & Rules (know before you act)

- **The shared key has 32 to 255 characters**, without spaces or accented letters.
- **Do not put the key in a command line**: it would stay in the history of the terminal. Pass it through `--stdin` as above.
- **The service address must be `https://`**, without a user name, without redirects. Private addresses are blocked unless you allow them at registration or when you change the address.
- **An answer is at most 1 MB.**
- **The clocks of both machines must be right.** More than 5 minutes off and every request is refused.

## Q&A

**Q1: Registration says `service_bad_response`.**

→ The service answered but the signature does not match. Usually the two sides use different keys, or the answer was not signed. Try your code on the table "Numbers to check yourself".

**Q2: Registration says `service_address_blocked`.**

→ The address is `http://`, or points into a private network. If the service really runs on the private network, add `--allow-private-network`.

**Q3: My service runs on several machines. Where do I keep the nonces?**

→ In a shared place such as Redis. The sample keeps them in memory, which is only right for a single process.

**Q4: May the service store data of the customers?**

→ Keep only what delivery or bookkeeping needs, and delete it when you are done. You are responsible for the data in your service.

---

<sub>📅 **Last updated:** 2026-12-30 · ✍️ **Author:** GP247</sub>
