> 🌐 **Language:** [🇻🇳 Tiếng Việt](./api-concepts_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./api-concepts_ja.md)

# Concepts to know when you use the REST API

## Introduction
This page explains in plain words what makes the same call give different results: the two groups of the API, the switches, the key of an application, the permissions of an administrator account. It is for developers and for site owners who open the API to a partner. After reading it you will understand why you get `401`, `403`, `404` or an empty list, without reading the source code.

## At a glance
A request passes three checks before there is any data:

```mermaid
flowchart LR
    A["Request"] --> B["1. Group switched on?<br/>no: 404"]
    B --> C["2. Application key<br/>wrong: 401"]
    C --> D["3. Token and permission<br/>wrong: 401 / 403"]
    D --> E["Data"]
```

- **The site owner decides which group is open** on the **API manager** screen.
- **A token may do exactly what its account may do** in the admin area, and no more.
- **Writing needs the permission to change something**; reading only needs the permission to open the screen.

## The two groups of the API

| Group | Address | For | Who signs in | On a new site |
| --- | --- | --- | --- | --- |
| **Public & customer API (front)** | `api/v2/front` | Shopping apps, other websites | Shoppers, or nobody | On |
| **Admin API (core)** | `api/v2/core` | ERP, warehouse software, staff apps | Administrators | Off |

**Placing orders** in the front group has a switch of its own, which is also off on a new site. See [Cart and orders](./api-order.md).

## The switches on the API manager screen
A change counts from the next call on; nothing has to be restarted.

| Switch | What it does | On a new site |
| --- | --- | --- |
| **REST API (all groups)** | When off, every API address is closed, MCP included | On |
| **Public & customer API (front)** | `api/v2/front` | On |
| **Ordering through the API (app / headless)** | Lets applications place orders | Off |
| **Admin API (core)** | `api/v2/core` | Off |
| **Event log for sync (ERP)** | Records changes for an ERP to read | Off |

![The switches on the API manager screen: the REST API and the public API are on; the admin API and the event log have boxes of their own](./images/api-concepts-switches_en.png)

A group that is off answers `404` with the code `api_disabled`.

> ℹ️ **Note:** whoever runs the server can remove the API from it altogether with the environment variable `GP247_API_MODE=0`. The switches on the admin screen then cannot turn it back on.

## A key for each application (API connection)
This is a second lock, in front of even the public part: only applications with a key can call the API. It is off from the start.

1. On the **API manager** screen, create one connection for each application: give it a name and leave the key empty so the system makes one.
2. **Copy the key at once**: it is shown only once, and the system keeps only a hash of it.
3. Turn on **Security with API connection**.
4. The application sends two more headers with every call:

   ```
   apiconnection: <name of the connection>
   apikey: <key>
   ```

If they are missing or wrong, or the connection has expired or is off, the answer is `401` with the code `api_connection_invalid`.

> ⚠️ **Warning:** users can read a key that sits inside a mobile app or a web page. This lock tells you who is calling and lets you shut out one application; it does not replace the token.

## What an administrator's token may do
Each address of `api/v2/core` stands for a screen of the admin area:

| Task | What it needs |
| --- | --- |
| Read orders, products, customers… | Being able to open the matching screen |
| Change an order's status or delivery, add a note | Being able to **change** something on the Order screen |
| Change prices and stock | Being able to **change** something on the Products screen |
| Overwrite the stock after a count (`set`) | The `administrator` role |
| Lock and unlock a customer | Being able to **change** something on the Customers screen |

- **Each account keeps at most 50 sign-ins** through the API; with one more, the one unused the longest is signed out. Each sign-in can renew its token at most 30 times an hour.
- **A changed role counts at once**, without signing in again.
- **When an account is switched off**, its tokens stop working at once.
- **Make a separate administrator account for each piece of software**, with only the permissions it needs. To shut that software out, switch the account off.

## Glossary

| Word | Meaning |
| --- | --- |
| **Endpoint** | An address that does one job, for example `GET /api/v2/front/product/list` |
| **Header** | Information that goes with a request, for example `Accept: application/json` |
| **Token (Bearer)** | A string you get when you sign in and send with each request to prove who you are |
| **Refresh token** | A second token, used once to get a new token without the password |
| **ETag, `304`** | The version mark of the data. Send it back in `If-None-Match`; if nothing changed you get `304` and need not download again |
| **Idempotency-Key** | A key your application makes up for one write. Send the same key again and the work is still done only once |
| **Webhook** | The site tells your system by itself when something changes |

## Q&A
**Q1: I have a token. Why do I still get `403`?**

→ The token says who you are. What you may do depends on the account's permissions on the matching admin screen.

**Q2: A customer signs in to the app. Does their cart on the website come along?**

→ Yes. A customer has one cart everywhere; see [Cart and orders](./api-order.md).

**Q3: If I change a price in the admin area, does the app see it at once?**

→ Yes. By default the API lets nobody cache the public part; whoever runs the server can let a CDN keep it for some seconds with `GP247_API_PUBLIC_MAX_AGE`.

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
