> 🌐 **Language:** [🇻🇳 Tiếng Việt](./api-quickstart_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./api-quickstart_ja.md)

# Quick start with the REST API

## Introduction
This page takes you from a freshly installed S-Cart Rust site to **three successful API calls**: see the products, sign in as a customer and see that customer's orders, sign in as an administrator and see the shop's orders. It is for developers of a mobile app, another website or an ERP, and for site owners who want to open the API to a partner. You need no knowledge of how S-Cart works inside: just copy each command.

## At a glance

```mermaid
flowchart LR
    A["See the products<br/>no sign-in"] --> B["Sign in as a customer<br/>see their orders"]
    B --> C["Turn the admin API on<br/>sign in, see orders"]
    C --> D["Load openapi.json<br/>into Postman"]
```

- **Each request is an address** like `https://<domain>/api/v2/...`; the answer is JSON.
- **You sign in to get a token**, then send it in the header `Authorization: Bearer <token>`.
- **The API for shoppers is on from the start. The admin API is off**: the site owner turns it on when needed.

## Before you start
1. **A running S-Cart Rust site.** The sample domain here is `shop.example.com`; replace it with yours.
2. **A customer account** registered in the shop, and **an administrator account**.
3. **The `curl` command.** macOS, Linux and Windows 10 or later have it. On Windows, use Git Bash or WSL, because Command Prompt treats quotes differently.

> 💡 **Tip:** each `-H "…"` line is a **header** (information that goes with the request), `-d '…'` is the **content** you send, and the `\` at the end of a line only breaks the line for easier reading.

## Step 1: See the products, without signing in
1. Run this command:

   ```bash
   curl "https://shop.example.com/api/v2/front/product/list" \
     -H "Accept: application/json"
   ```

2. If it works, you see JSON starting with `{"data":[`: the list of products, with `meta` (current page, total) and `links` (address of the next page).
3. See which version the site runs and which languages it has:

   ```bash
   curl "https://shop.example.com/api/v2/front/meta" \
     -H "Accept: application/json"
   ```

## Step 2: Sign in as a customer and see their orders
1. Send the customer's e-mail address and password:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/front/login" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"email": "customer@example.com", "password": "customer-password"}'
   ```

2. The answer holds `"access_token": "…"`. That is the **token**; it works for 7 days. Copy it.
3. See the orders, with `<token>` replaced by what you copied:

   ```bash
   curl "https://shop.example.com/api/v2/front/member/order/list" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <token>"
   ```

4. You see the orders of **this customer only**. If they have bought nothing yet, `data` is an empty list.

## Step 3: Sign in as an administrator and see the shop's orders
The admin API is off on a new site, because it is one more place to sign in with an administrator password. Turn it on only when an application needs it.

1. In the admin area, open **API manager** and turn on **Admin API (core)**.
2. Sign in with the **username**, not the e-mail address:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/core/login" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"username": "admin", "password": "admin-password"}'
   ```

3. Copy the `access_token`, then see the shop's orders:

   ```bash
   curl "https://shop.example.com/api/v2/core/order/list" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <admin-token>"
   ```

4. When you are done, sign out so the token stops working at once:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/core/logout" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <admin-token>"
   ```

> ℹ️ **Note:** a `403` with `"code": "forbidden"` means the account cannot open the **Order** screen. The API never shows more than the screens do.

## Step 4: Load the whole API into Postman
The file [openapi.json](./openapi.json) describes every address, parameter and answer. Load it into a tool to try calls with a click instead of typing commands.

1. Download [openapi.json](./openapi.json) to your computer.
2. Open **Postman** or **Insomnia** installed on your computer, choose **Import** and pick the file.
3. Set the variable `domain` to your domain.
4. For addresses that need a sign-in, choose **Bearer Token** as the authorization and paste the token.

> ⚠️ **Warning:** paste tokens only into a tool installed on your computer. Never into a web page, least of all an administrator's token.

Rather read than click? See [API reference: storefront](./api-reference-front.md) and [API reference: admin](./api-reference-admin.md).

## Conditions & Rules
- **Customer tokens and administrator tokens are separate.** A customer's token cannot call `api/v2/core`, nor the other way round, so losing one does not open the other.
- **Tokens expire.** After 7 days by default; after only 60 minutes if you sign in with `"with_refresh": true`, in which case you also get a refresh token to ask for a new one.
- **Changing the password ends every earlier token**, so whoever got hold of the old password is locked out.
- **Too many wrong passwords are blocked for a while** (`429`), to stop guessing.

## Q&A
**Q1: Do I have to pay or register for anything to use the API?**

→ No. The API is part of S-Cart Rust.

**Q2: Calls from a browser fail with a CORS error?**

→ See [Troubleshooting](./api-troubleshooting.md#look-up-by-symptom).

**Q3: I am building a shopping app. What do I read next?**

→ [Cart and orders through the API](./api-order.md). To connect warehouse or accounting software, read [Sync with an ERP](./api-sync.md).

**Q4: I want only my own application to be able to call the API.**

→ Turn on **Security with API connection**; see [Concepts](./api-concepts.md#a-key-for-each-application-api-connection).

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
