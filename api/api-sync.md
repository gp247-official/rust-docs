> 🌐 **Language:** [🇻🇳 Tiếng Việt](./api-sync_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./api-sync_ja.md)

# Sync with an ERP, warehouse software or a CRM

## Introduction
This page shows how to connect S-Cart Rust with accounting, warehouse or customer software: fetch what has changed without downloading everything, hear about new orders at once, then write order statuses, prices and stock back to the site. It is for whoever builds the integration and can already sign in to the admin API as in the [Quick start](./api-quickstart.md).

## At a glance

```mermaid
flowchart LR
    S["S-Cart"] -->|"updated_since<br/>event log<br/>webhook"| E["ERP"]
    E -->|"order status<br/>prices, stock"| S
```

| Way to read | Use it for | Advantage |
| --- | --- | --- |
| **`updated_since`** | The first sync, regular checks | Nothing to turn on, misses no change |
| **Event log** | Following changes all the time | Every change in order, deleted records included |
| **Webhook** | Knowing at once | S-Cart tells the ERP by itself |

## Before you start
1. On the **API manager** screen, turn on **Admin API (core)** and **Event log for sync (ERP)**.
2. Make **a separate administrator account for the ERP**, with only the permissions it needs on the Order, Products and Customers screens.
3. Sign in with `"with_refresh": true` so the ERP renews its token by itself and need not keep the password at hand for every call.

> ⚠️ **Warning:** turn the log on **before** the first sync. Changes made while it is off never appear in it.

## Fetch what has changed (`updated_since`)
Available on the lists `product`, `category`, `brand`, `supplier`, `customer`, `order`, `banner` and `page` of `api/v2/core`.

```bash
curl -G "https://shop.example.com/api/v2/core/product/list" \
  --data-urlencode "updated_since=2026-12-31T08:00:00Z" \
  --data-urlencode "page[size]=100" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

1. Store the records you get, matched by `id`.
2. While `meta.has_more` is `true`, call the address in `links.next`.
3. After the last page, save `meta.sync_until` for next time.
4. Next time, send `updated_since` as that `sync_until` **minus 5 seconds**, and match duplicates by `id`.

- A time without a time zone is read as UTC.
- A record changed in the last few seconds comes with the next reading, so a change still being saved is not missed.
- **Deleted** records are not here. To learn of them, read the event log.

## Read the event log (`events`)

```bash
curl -G "https://shop.example.com/api/v2/core/events" \
  --data-urlencode "after=1520" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

1. The first time, leave out `after`: you start from the oldest event still kept.
2. Work through the **whole page** before you save `meta.next_after`.
3. Next time, send `after` with the value you saved. Save it even when the page is empty.
4. Skip the events the ERP caused itself: `source` is `api` and `actor.id` is the ERP's account.

| Kind of event | When | Screen the account must be able to open |
| --- | --- | --- |
| `order.created` | There is a new order | Order |
| `order.status_changed` | The order status or the delivery status changed | Order |
| `order.payment_status_changed` | Money came in or was refunded | Order |
| `stock.changed` | The stock changed | Products |
| `product.updated`, `product.deleted` | A product was changed or deleted | Products |
| `customer.created`, `customer.updated` | A new customer, or changed details | Customers |

Events hold no name, address or e-mail address. When you need the details, read the record at its detail address.

> ℹ️ **Note:** the log is kept for 30 days. An ERP that pauses longer gets `410 cursor_expired`: fetch the gap with `updated_since`, then read the log again without `after`.

## Hear at once with a webhook
Only administrators with the `administrator` role see this part of the **API manager** screen.

1. Choose **New webhook**, enter the receiving address (it must be `https` and on the public internet) and pick the kinds of events.
2. **Copy the signing key at once**; it is shown only once.
3. The ERP receives a `POST` whose content is like one entry of the event log, with three headers:

   | Header | What it is |
   | --- | --- |
   | `X-GP247-Event-Id` | Number of the event, to drop duplicates |
   | `X-GP247-Event-Type` | Kind of event |
   | `X-GP247-Signature` | `t=<unix time>,v1=<signature>` |

4. **Check the signature before you trust the content**: it is the HMAC-SHA256 of `<t>.<content exactly as received>`, and `t` must be no more than 5 minutes off. An example in Node.js:

   ```js
   import { createHmac, timingSafeEqual } from 'node:crypto';

   export function isFromShop(header, rawBody, secret) {
       const parts = Object.fromEntries((header ?? '').split(',').map((part) => part.split('=')));
       if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false;
       const expected = Buffer.from(createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex'));
       const received = Buffer.from(parts.v1 ?? '');
       return expected.length === received.length && timingSafeEqual(expected, received);
   }
   ```

5. Answer with a `2xx` code quickly: store the event, work on it later.

When sending fails, S-Cart tries again after 1 minute, 5 minutes, 30 minutes, 2 hours and 12 hours. After 50 failures in a row the webhook switches itself off. Messages can arrive twice or out of order, so **keep reading the event log regularly** to make up for any you missed.

## Write back to the site

| Task | Call | Send |
| --- | --- | --- |
| Change the order status | `POST order/{id}/status` | `{"status": 2}` |
| Delivery, tracking number | `POST order/{id}/shipping` | `{"shipping_status": 2, "tracking_number": "VN123"}` |
| Internal note | `POST order/{id}/notes` | `{"content": "…"}` |
| Price, cost, on sale or not | `PATCH product/{id}` | `{"price": 199000, "status": 1}` |
| Receive or issue stock | `POST product/{id}/stock` | `{"delta": 20}` or `{"delta": -3}` |
| Many products at once | `POST stock/batch` | `{"items": [{"sku": "A", "delta": 5}]}`, up to 100 lines |
| Lock, unlock a customer | `PATCH customer/{id}` | `{"status": 0}` |

A status changed through the API has the same consequences as on the order screen: canceling puts the goods back into stock, and the history tells who made the change.

### Send again without writing twice
Send the header `Idempotency-Key` with a new value for **each** write. When the connection drops, send the same request again with the same key:

```bash
curl -X POST "https://shop.example.com/api/v2/core/stock/batch" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -H "Idempotency-Key: goods-receipt-000123" \
  -d '{"items": [{"sku": "TSHIRT-01", "delta": 20}, {"sku": "TSHIRT-02", "delta": -3}]}'
```

- If the work was already done, you get the earlier answer with the header `Idempotent-Replayed: true`, and the stock does not change again.
- A key is remembered for 24 hours. Stock calls **require** a key; for the others it is a good idea.

> 💡 **Tip:** use `delta` (the difference) for everyday receipts and issues: orders placed at the same moment are not lost. Use `set` (overwrite the stock) only after a count; it needs the `administrator` role.

## Conditions & Rules
- **Stock never goes below 0** when issued through the API, even if the store sells beyond its stock, so wrong figures show up early.
- **A build product has no stock of its own**: it follows from its components. A group of products has neither stock nor price.
- **The payment status cannot be written**: it follows from the money received.
- **The price must stay above any promotional price** the product has.
- **Unknown fields are refused**, not silently ignored, so the ERP learns that it sends something it may not write.
- **Up to 300 writes a minute for each account**; one `stock/batch` counts once.

## Q&A
**Q1: Where should I start?**

→ `updated_since` every 5 minutes is enough for most shops. Add a webhook when you need to hear of new orders at once.

**Q2: If one line of `stock/batch` fails, do the others go through?**

→ Yes. Each line has its own result in `results`. Only when the list itself is malformed (a missing field, a wrong type) is no line carried out.

**Q3: Is a newly created product in the log?**

→ There is no "product created" event. New products are in `product/list` with `updated_since`.

**Q4: The webhook sends nothing?**

→ Check that the event log is on, then look at **Last deliveries** of the webhook for the error. The **System alerts** screen tells you when the background process is not running.

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
