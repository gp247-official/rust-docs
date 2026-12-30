> 🌐 **Language:** [🇻🇳 Tiếng Việt](./extension-introduction_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./extension-introduction_ja.md)

# Make your own extension for S-Cart Rust

## Introduction
This page is for shop owners and developers who want to add their own features or their own look to S-Cart Rust. After reading it you know which kind of extension
to make, what that kind can and cannot do, and which page to read next.

## At a glance

| You want to | Kind | You need to know | How it is installed |
|---|---|---|---|
| Change how the shop looks | [Theme](./create-template.md) | HTML, CSS | Upload a `.zip` file in the admin area |
| Add a notice, a content block, a line below each product | [Declarative plugin](./create-plugin.md) | HTML, CSS | Upload a `.zip` file in the admin area |
| Connect a carrier or a payment gateway | [External service](./create-service-plugin.md) | Any language that can run a web server | Enter the address of the service in the admin area |
| Go deeper: your own tables, pages, background jobs | [Plugin written in Rust](./create-rust-plugin.md) | Rust | Build S-Cart again |

- **The first three need no rebuild of S-Cart** — install, turn off and remove them while the shop is open.
- **Themes and declarative plugins must be signed** — a site only accepts packages signed with a key you trust. See [Sign a package](./sign-package.md).
- **No kind loads unknown code into S-Cart** — a `.zip` file holds data only; a package with code that runs on the server is refused.

## What each kind can and cannot do

| | Theme | Declarative plugin | External service | Rust plugin |
|---|---|---|---|---|
| Show content in the shop | Yes, every page | Yes, in blocks | No | Yes |
| Bring its own CSS and images | Yes | Yes | No | Yes |
| Have a settings screen in the admin area | Yes, the options of the theme | Yes, and its blocks can show what was saved | No | Yes |
| Work out delivery fees, take payments | No | No | Yes | Yes |
| Read and write the database | No | No | No | Yes |
| What an error affects | The pages of that theme | Only that block disappears | That method is hidden for a while | Possibly the whole shop |

External services currently work for two jobs: **delivery** and **payment**. A service that offers anything else, such as a captcha, is refused when you register it.

## Where to start

```mermaid
flowchart LR
    A["Pick a kind"] --> B["Copy a<br/>sample"] --> C["Edit and<br/>sign"] --> D["Install on<br/>a test site"] --> E["Install on<br/>the real site"]
```

1. Set up a test site on your computer. Do not try things for the first time on a shop that is selling.
2. Copy a sample package and change it step by step:
   - [notice-plugin](../examples/notice-plugin/) — a notice at the top of the page, a line below each product, and a settings screen.
   - [simple-template](../examples/simple-template/) — the smallest theme that works.
   - [shipping-service](../examples/shipping-service/) — a service that quotes delivery by weight.
3. Read the page of the kind you picked, then [Install, update and remove](./install-extension.md).

## Naming your extension

Every extension has a key of its own, written in `configKey`. Choose it with care because it **cannot be changed later**: a new key makes a different extension.

- **It starts with a letter**, followed by letters, digits, `_` or `-`; 2 to 32 characters.
- **It is not taken** by an extension that comes with S-Cart (`CashPayment`, `ShippingStandard`, `AddressVN`, `GoogleCaptcha`, `ProductRating`, `GP247Front`) or by another one on
  the site.
- **It does not start with the key of another extension plus `_`** — when `Shop` exists, `Shop_notice` is refused, because the settings of the two would get mixed up.

## Q&A

**Q1: I cannot program. What can I make?**

→ If you know HTML and CSS, you can make themes and declarative plugins. If all you need is one line of notice, you do not need a plugin: open **Layout block** in the admin area
and add a block of type `html`.

**Q2: Do plugins of the PHP edition of S-Cart work here?**

→ No. A PHP plugin is PHP code, so it cannot run here, and a package without `rust` in `platforms` is refused. The business rules are the same, so you can write it again as one of
the four kinds above.

**Q3: I want a plugin with a settings screen whose values show in the shop. Which kind?**

→ A declarative plugin is enough: see [Add a settings screen and an image](./create-plugin.md#step-6--add-a-settings-screen-and-an-image). If you only want to change a colour or a
sentence in your own theme, use the options of the theme.

**Q4: Does somebody have to approve the extension I made?**

→ No, not when you use it on your own site. You create the key, you sign, and you trust that key yourself.

---

<sub>📅 **Last updated:** 2026-12-30 · ✍️ **Author:** GP247</sub>
