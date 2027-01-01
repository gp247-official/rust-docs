> 🌐 **Language:** [🇻🇳 Tiếng Việt](./api-troubleshooting_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./api-troubleshooting_ja.md)

# REST API troubleshooting

## Introduction
This page helps you find the cause when an API call does not do what you expected: look it up by **symptom**, or by the **error code** found in `code` of the answer. It is for developers of integrations and for whoever helps site owners.

## At a glance

```mermaid
flowchart LR
    A["Error answer"] --> B{"Is it JSON?"}
    B -- "no" --> C["Wrong address,<br/>or a server in between"]
    B -- "yes" --> D["Read code"]
    D --> E["Find the entry with<br/>that name below"]
```

- **Errors always look like** `{"error": 1, "msg": "…", "code": "…"}`. Errors in the data add `errors`, which names each field.
- **Write your program by `code`**, not by `msg`: the wording may change.
- **Every answer carries the header `X-Request-Id`.** Include it when you ask for help; whoever runs the server can find it in the log.

## Look up by symptom

| Symptom | Usual cause | What to do |
| --- | --- | --- |
| You get an **HTML** page | Wrong domain or path | Check that the address starts with `https://<domain>/api/v2/` |
| `404` with `api_disabled` | That group of the API is off | The site owner turns it on in **API manager** |
| `401` right after signing in | `Bearer ` is missing before the token; a customer's token used for `api/v2/core` or the other way round | Send `Authorization: Bearer <token>` to the right group |
| `401` after it worked for a while | The token expired, or the account changed its password | Call `refresh`, or sign in again |
| The token lasts only 60 minutes | You signed in with `with_refresh` | This is intended: use the refresh token to get a new one |
| `403` with `forbidden` | The administrator lacks permission on the matching screen | Give the permission to the account's role; it counts at once |
| Products are missing from a list | They are hidden or not yet approved | Check their status in the admin area |
| The price is `null` | The store hides its prices, or shows them only to signed-in customers | Sign the customer in, or change the store's settings |
| You get `304` and no data | The app sent `If-None-Match` and nothing changed | Use the copy you kept |
| The browser reports a **CORS** error | A server in between drops the CORS headers, or the app sends cookies along | Use a token, leave `credentials` off; check the server in between |
| `429` | Too many calls | Wait for the number of seconds in the header `Retry-After` |

## Sign-in and permissions

### `unauthenticated`
(`401`) The token is missing, wrong, expired or revoked. → Sign in again or call `refresh`.

### `api_connection_invalid`
(`401`) The site only answers applications with a key, and the header `apiconnection` / `apikey` is missing or wrong. → Get the pair from the site owner; see [A key for each application](./api-concepts.md#a-key-for-each-application-api-connection).

### `forbidden`
(`403`) Signed in, but not allowed. On a line of `stock/batch` it means `set` was used without the `administrator` role. → Give the permission, or use `delta`.

### `password_change_required`
(`403`) The administrator must choose a new password first. → Sign in to the admin area in a browser, set a new password, then sign in to the API again.

### `login_required`
(`401`) The store does not sell to guests. → Have the customer sign in first.

### `email_not_verified`
(`403`) The store asks for a confirmed e-mail address. Until then a customer can only view their profile, not change it, use the address book, see orders or place one. → The customer follows the link in the letter; the app calls `POST member/email/verify` to have it sent again.

### `refresh_token_invalid`
(`401`) The refresh token is wrong, expired or signed out. → Sign in again with the password.

### `refresh_token_reused`
(`401`) A used refresh token was sent once more. That is a sign it leaked, so the whole session is signed out. → Sign in again; after each `refresh`, save the new token before doing anything else.

### `refresh_in_progress`
(`409`) The app sent two `refresh` calls at almost the same time. → Use the token the other call received.

## General errors

### `api_disabled`
(`404`) The site owner has this group of the API switched off. → Turn it on in **API manager**.

### `not_found`
(`404`) The record does not exist, or is not yours. → Check the `id`.

### `validation_failed`
(`422`) The data sent is wrong. → Read `errors` and correct the fields it names. Unknown fields are reported here too.

### `too_many_attempts`
(`429`) Too many calls, or too many wrong passwords. → Wait as `Retry-After` says. Renewing a token more than 30 times in an hour gives this code too: wait for the next hour, and keep the token you have instead of asking for a new one with every call.

### `method_not_allowed`
(`405`) The wrong method, for example `GET` at an address that only takes `POST`. → See the reference.

### `http_error`
(other codes) An HTTP error that none of these codes covers. → Read `msg`; include `X-Request-Id` when you ask for help.

### `server_error`
(`500`) Something failed inside the site. → Send the `X-Request-Id` to whoever runs the server.

## Cart and orders

### `api_checkout_disabled`
(`403`) The site owner has not allowed orders through the API. → Turn on **Ordering through the API (app / headless)** in **API manager**.

### `store_maintenance`
(`503`) The owner has closed the store for maintenance: no new sign-ins, no cart, no orders. → Ask customers to come back later. Orders already placed can still be viewed and paid.

### `cart_empty`
(`422`) There is nothing in the cart to order. → Add something. Right after an order an empty cart is correct.

### `cart_conflict`
(`409`) The cart was just changed somewhere else, for example in a browser the customer has open. → Read the cart again and retry.

### `cart_line_limit`
(`422`) The cart has as many lines as it can hold. → Remove some, or order first.

### `product_not_for_sale`
(`422`) The product cannot be bought: it is hidden, sold out, or a group of products. → Leave it out of the cart.

### `product_unavailable`
(`422`) A product in the cart is no longer sold. → Read the cart again and remove the lines whose `purchasable` is `false`.

### `insufficient_stock`
(`422`) There is not enough stock for the quantity. → Lower the quantity.

### `invalid_quantity`
(`422`) The quantity is not valid, for example a fraction in a store that counts whole numbers. → Correct it. A line of `stock/batch` can have this code too.

### `minimum_not_met`
(`422`) Below the smallest quantity sold; `minimums` tells it for each product. → Raise the quantity.

### `address_required`
(`422`) There is no address yet. → Call `PUT checkout/address` first.

### `shipping_method_required`
(`422`) No delivery was chosen, or the choice was dropped because the address changed. → Fetch the list again and choose.

### `shipping_unquotable`
(`422`) No delivery price can be given for this address. → Choose another delivery, or correct the address.

### `payment_method_required`
(`422`) No payment method was chosen. → Call `PUT checkout/payment-method`.

### `method_unavailable`
(`422`) The delivery or payment method chosen is no longer available. → Fetch the list again and choose anew.

### `price_changed`
(`409`) A price has changed since the customer saw the total. → Show the new total from the answer, then order again.

### `order_not_cancellable`
(`409`) Money has arrived, the shop has started on the order, or it was not placed through an app. → The customer contacts the shop.

## Writing data and sync

### `idempotency_key_required`
(`400`) The header `Idempotency-Key` is missing, or is not 8 to 255 printable characters. → Send a UUID.

### `idempotency_key_reused`
(`409`) This key was already used for **another** request. → Make a new key for each request; send an old key only with exactly the same content.

### `idempotency_in_progress`
(`409`) The first request with this key is still running. → Wait a second, then send the same again.

### `stock_would_be_negative`
(`422`) More was issued than there is. → Compare the figures on both sides; the stock did not change.

### `stock_managed_by_components`
(`422`) This is a build product. → Change the stock of its components.

### `group_has_no_stock`
(`422`) This is a group, which only lists other products. → Change the stock of each product in the group.

### `tracking_taken`
(`409`) The tracking number belongs to another order. → Check the number.

### `admin.order.reopen_blocked_stock`
(`409`) A canceled order is to be reopened but there is not enough stock. → Receive more goods first.

### `admin.shipment.order_locked`
(`409`) The order is closed, so no tracking number can be recorded. → Reopen the order if needed.

### `admin.shipment.active_exists`
(`409`) The order is being sent with a carrier connected to the site. → Cancel the carrier's shipment first.

### `event_log_disabled`
(`409`) The event log is off. → Turn on **Event log for sync (ERP)** in **API manager**.

### `cursor_expired`
(`410`) The events after the position you sent have been cleaned up. → Fetch the gap with `updated_since`, then read the log again without `after`; see [Sync with an ERP](./api-sync.md#read-the-event-log-events).

## Q&A
**Q1: I got a code that is not on this page.**

→ An extension that was added may have codes of its own. Read `msg` and ask whoever made the extension.

**Q2: Should my program retry by itself after an error?**

→ For `429`, `409 idempotency_in_progress` and network failures, yes, after waiting. With other `4xx` errors, calling again gives the same result.

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
