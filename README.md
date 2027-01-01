> 🌐 **Language:** [🇻🇳 Tiếng Việt](./README_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./README_ja.md)

# S-Cart Rust documentation (rust-docs)

## Introduction
S-Cart Rust is free, open-source software for selling online, built on GP247 and Laravel for Rust. This page is the **index** of its documentation, for shop owners and
developers.

## Documents

### Extensions

| Document | In short | Last updated |
| --- | --- | --- |
| [Make your own extension](./extension/extension-introduction.md) | Start here: the four kinds of extension, which one suits which job, the limits of each | 2026-12-30 |
| [Create a key and sign a package](./extension/sign-package.md) | Create a key, trust it, sign and zip a package; what to do when a key is lost or leaked | 2026-12-30 |
| [Create a declarative plugin](./extension/create-plugin.md) | A notice, blocks, images, a settings screen; from an empty folder to what customers see | 2026-12-30 |
| [Create a storefront theme](./extension/create-template.md) | Layout, home page, CSS, colour options; pages you do not make come ready-made | 2026-12-30 |
| [Create an external service](./extension/create-service-plugin.md) | Connect a carrier or a payment gateway: signatures, webhooks, a sample service that runs right away | 2026-12-30 |
| [Write a plugin in Rust](./extension/create-rust-plugin.md) | Add code to S-Cart, build it, keep your changes through updates | 2026-12-29 |
| [Install, update and remove extensions](./extension/install-extension.md) | Install, approve permissions, go back a version; a table of errors for refused packages | 2026-12-30 |

### Connect other software

| Document | In short | Last updated |
| --- | --- | --- |
| [API: quick start](./api/api-quickstart.md) | Your first three calls: products, a customer's orders, the shop's orders | 2027-01-01 |
| [API: concepts](./api/api-concepts.md) | The two groups, the switches, a key for each application, what a token may do | 2027-01-01 |
| [API: cart and orders](./api/api-order.md) | Build a shopping app: cart, delivery, payment, each order placed only once | 2027-01-01 |
| [API: sync with an ERP](./api/api-sync.md) | Fetch changes, receive webhooks, write order statuses, prices and stock | 2027-01-01 |
| [API: troubleshooting](./api/api-troubleshooting.md) | Look up by symptom and by error code | 2027-01-01 |
| [API reference: storefront](./api/api-reference-front.md) | Every address for shoppers, with examples | 2027-01-01 |
| [API reference: admin](./api/api-reference-admin.md) | Every address for back-office software, with examples | 2027-01-01 |
| [Let an AI agent work with your shop (MCP)](./mcp/mcp-quickstart.md) | Turn MCP on, create a token, connect Claude, Cursor or VS Code | 2027-01-01 |
| [MCP tools](./mcp/mcp-tools.md) | What an agent can see and change; preview first, then agree | 2027-01-01 |

### Sample packages

| Sample | What it teaches |
| --- | --- |
| [notice-plugin](./examples/notice-plugin/) | A declarative plugin |
| [simple-template](./examples/simple-template/) | A theme |
| [shipping-service](./examples/shipping-service/) | An external service, in Node.js |

---

<sub>📅 **Last updated:** 2027-01-01 · ✍️ **Author:** GP247</sub>
