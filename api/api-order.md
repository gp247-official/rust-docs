> 🌐 **Language:** [🇻🇳 Tiếng Việt](./api-order_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./api-order_ja.md)

# Cart and orders through the API

## Introduction
This page shows how a shopping app or a website of your own places orders in S-Cart Rust: put goods in the cart, choose delivery and payment, place the order, then follow whether the money has arrived. It is for developers who can already call the API as in the [Quick start](./api-quickstart.md). Prices, tax, delivery fees and stock are worked out by the server, exactly as when a customer buys on the website.

## At a glance

```mermaid
flowchart LR
    A["Add to cart"] --> B["Address"]
    B --> C["Delivery"]
    C --> D["Payment"]
    D --> E["See the total"]
    E --> F["Place the order"]
    F --> G["Follow<br/>the payment"]
```

- **Ordering through the API is off from the start.** The site owner turns on **Ordering through the API (app / headless)** on the **API manager** screen.
- **Signed-in customers send their token.** Guests send `X-Cart-Token`, which they receive the first time they add something.
- **Each order has an `Idempotency-Key`**: when the network drops and the app sends again, there is still only one order.

## Whose cart it is
- **A signed-in customer** has **one cart everywhere**: what they add in the app is there on the website, and the other way round.
- **A guest** can shop when the store sells without an account. The first time something is added, the answer carries the header `X-Cart-Token`; the app keeps it and sends it from then on.
- **When a guest signs in or registers**, send `X-Cart-Token` along with `login` or `register`, and the old cart is merged into the account.

## Step 1: Put goods in the cart
1. Add a product. If the product has attributes (color, size…), choose one of every group in `options`:

   ```bash
   curl -i -X POST "https://shop.example.com/api/v2/front/cart/items" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"product_id": "<product-id>", "qty": 2}'
   ```

2. The answer `201` is the whole cart. A guest copies the value of the header `x-cart-token`.
3. Look at the cart again. A signed-in customer sends `Authorization: Bearer <token>` instead of the `X-Cart-Token` line:

   ```bash
   curl "https://shop.example.com/api/v2/front/cart" \
     -H "Accept: application/json" \
     -H "X-Cart-Token: <cart-token>"
   ```

Change a quantity with `PATCH cart/items/{rowId}` and remove a line with `DELETE cart/items/{rowId}`; the `rowId` is in each line of the cart.

## Step 2: Address, delivery, payment
Call them in this order, because the delivery fee depends on the address:

| Order | Call | What to send |
| --- | --- | --- |
| 1 | `PUT checkout/address` | Name, phone, address; or the `address_id` of one in the customer's address book |
| 2 | `GET checkout/shipping-methods` | Nothing. You get the options with their prices |
| 3 | `PUT checkout/shipping-method` | The `rate_id` of an option. Skip this when `required` is `false` |
| 4 | `GET checkout/payment-methods` | Nothing. You get the payment methods an app can use |
| 5 | `PUT checkout/payment-method` | The `key` of the method chosen |
| 6 | `GET checkout/totals` | Nothing. You get the rows of the total to show the customer |

> ⚠️ **Warning:** changing the address drops the delivery option chosen before; it has to be chosen again.

## Step 3: Place the order
1. Make a new key for this order (a UUID, for example) and **save it before you send**.
2. Send the order:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/front/checkout/place" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -H "X-Cart-Token: <cart-token>" \
     -H "Idempotency-Key: 7d3c2f0e-5b1a-4a52-9c0e-1f2a3b4c5d6e" \
     -d '{}'
   ```

3. Read the answer:
   - **`201`**: the order is placed. `order.id` is its number.
   - **`200`**: this key placed an order before; this is that very order.
   - **`409` `price_changed`**: a price has changed since the customer saw the total. Show them the new total, then send again.
   - **`422`**: something is missing or cannot be ordered; `code` says what, see [Troubleshooting](./api-troubleshooting.md).
4. A guest also receives an `access_token`: the app keeps it to look at and cancel this order.

## Step 4: Pay online
When `payment.type` is `hosted`, the customer pays on the page of the payment gateway.

```mermaid
sequenceDiagram
    participant A as App
    participant S as S-Cart
    participant G as Payment gateway
    A->>S: place (return_url)
    S-->>A: payment.url
    A->>G: open payment.url in the browser
    G-->>S: report the result
    G-->>A: back to return_url
    A->>S: GET orders/{id}/payment
    S-->>A: paid / not paid
```

1. Whoever runs the server lists the addresses of the app in the environment variable `GP247_PAYMENT_RETURN_URLS`, separated by commas. For example `https://app.example.com/paid,myshop://checkout`.
2. The app sends a `return_url` below one of the listed addresses, then opens `payment.url` in the browser.
3. When the customer comes back, **ask S-Cart** whether the money has arrived. Do not rely on the customer's return alone.

   | Who | Call | Header |
   | --- | --- | --- |
   | Signed-in customer | `GET member/orders/{id}/payment` | `Authorization: Bearer <token>` |
   | Guest | `GET orders/{id}/payment` | `X-Order-Access: <access_token>` |

4. If the customer changes their mind before paying: `POST` to the same address with `/cancel` in place of `/payment`. The goods go back into stock.

> ℹ️ **Note:** a `return_url` that is not on the list is ignored, and the customer ends on the result page of the website. That way nobody can use your site to lead customers to a strange page.

## Conditions & Rules
- **Only payment methods an app can use are offered.** Those that work only on the website are not on the list.
- **If the store guards its checkout with a captcha, the app has to send one too**, in the content of `checkout/place`, so robots cannot go around it through the API. `GET checkout` tells the name of the field in `captcha.field`; when it is `null`, none is needed.
- **While the store is closed for maintenance, the cart cannot be used and no order can be placed** (`503`); orders already placed can still be paid.
- **There are no promotion codes** in the API yet. Promotional prices of products do count.
- **Each shopper may call the cart and checkout up to 60 times a minute** and place up to 10 orders a minute, so a faulty app does not fill the shop with junk orders.
- **Unpaid orders are canceled automatically** after the time the store has set, like orders on the website.
- **An order can be canceled while no money has arrived and the shop has not started on it.**

## Q&A
**Q1: The app lost its connection just as it placed the order. What now?**

→ Send exactly the same again with the **same** `Idempotency-Key`. If the order was placed you get it back; if not, it is placed now.

**Q2: When do I use a new key?**

→ When the customer places another order. Ordering again after changing the address or the delivery also counts as a new order.

**Q3: Why can I not order although there is something in the cart?**

→ Look at `code`. `403 api_checkout_disabled` means the site owner has not turned on ordering through the API.

**Q4: May the app work out the total itself?**

→ Better not. Always show the figures of `checkout/totals`; the order is refused when what the customer saw differs from what the server works out.

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
