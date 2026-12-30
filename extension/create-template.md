> 🌐 **Language:** [🇻🇳 Tiếng Việt](./create-template_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./create-template_ja.md)

# Create a storefront theme

## Introduction
A theme (template) decides how the shop looks. This page is for people who know HTML and CSS. After reading it you can make a small theme, install it on a site, change its colour in
the admin area, and then replace the pages one by one.

## At a glance

```mermaid
flowchart LR
    A["A customer<br/>opens a page"] --> B["Does your<br/>theme have<br/>that page?"]
    B -->|"yes"| C["Your page<br/>is used"]
    B -->|"no"| D["The ready-made<br/>page is used"]
```

- **You do not have to make all 26 pages.** For a page you did not make, S-Cart uses its own, inside your layout (`layout.html`).
- **The finished theme** of this page: [examples/simple-template](../examples/simple-template/).
- **A theme is data only**: HTML, CSS, images, JavaScript that runs in the browser. No code runs on the server.

## What a package contains

```text
simple-template/
├── gp247.json               describes the theme (required)
├── views/
│   ├── layout.html          the frame shared by every page
│   └── screen/home.html     the home page
└── public/
    └── css/simple.css       CSS, images, fonts, JavaScript
```

## Step 1 — Write `gp247.json`

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "template",
    "configGroup": "Templates",
    "configKey": "SimpleShop",
    "configCode": "SimpleShop",
    "name": "Simple shop",
    "version": "1.0.0",
    "auth": "Your name",
    "link": "https://example.com",
    "jinja": {
        "dataMap": "1",
        "screens": ["screen/home"],
        "options": [
            { "key": "primary_color", "type": "color", "label": "theme.primary_color", "default": "#0f766e" }
        ]
    }
}
```

| Key in `jinja` | Meaning |
|---|---|
| `dataMap` | The version of the data S-Cart gives to the pages. Currently `"1"` |
| `screens` | The pages in this package, without `.html` |
| `blocks` | The blocks in this package's `views/blocks/`, if any |
| `options` | What the shop owner can change: `text`, `color`, `boolean`, `number`, `select` (with `choices`) |

The other keys are the same as for a [declarative plugin](./create-plugin.md#step-1--write-gp247json). A theme with JavaScript (a `.js` file or a `<script>` tag) also needs
`"permissions": ["storefront.scripts"]`.

`label` is a translation key, shown in the language of the administrator. `theme.primary_color` is ready-made. For your own words, use a key like `ext.<configKey>.<name>`, write the text
in the package's `lang/en.json`, `lang/vi.json`…, and declare the permission `lang`. Without that permission the texts are not used.

## Step 2 — Write the layout

Copy the sample's [layout.html](../examples/simple-template/views/layout.html) and change it. Parts you should keep:

| Line | Why |
|---|---|
| `{% block main %}{% endblock %}` | The content of each page goes here. Without it every page is empty |
| `{% block head %}{% endblock %}` | Some pages add their own part to `<head>` |
| `{% include "common/meta_head.html" %}` | Title, description and data for search engines |
| `{{ blocks.header }}`, `top`, `left`, `center`, `right`, `bottom`, `footer` | Places for blocks. A block placed at a position you left out does not show |
| `{% include "common/notice.html" %}` | Messages such as "added to the cart" |
| `asset('gp247-components.css')` | Basic CSS for the pages you have not made. Change colours and corners with the variables at the top of the file, such as `--gp247-color-primary`, `--gp247-radius` |

`{% include %}` takes your file first, and the ready-made one when you have none. To replace the menu, just create `views/common/menu.html` in the package.

## Step 3 — Write the home page and the CSS

`views/screen/home.html` joins the layout with `extends`, then fills the block `main`:

```html
{% extends "layout.html" %}
{% block main %}
<section class="simple-hero">
  <h1>{{ store.title }}</h1>
  {%- if store.description %}<p>{{ store.description }}</p>{% endif %}
</section>
{%- if block_data is defined and block_data %}
{%- for name in block_data|list|sort if name not in placed_blocks %}
{% include "blocks/" ~ name ~ ".html" ignore missing %}
{%- endfor %}
{%- endif %}
{% endblock %}
```

The `for` part shows the new products and the other sections S-Cart has ready for the home page.

A file in `public/` gets its address from `asset`, with the path counted from `public/`:

```html
<link rel="stylesheet" href="{{ asset('css/simple.css') }}">
```

The values the shop owner chose are in `theme.options`:

```html
<style>:root { --simple-primary: {{ theme.options.primary_color }}; }</style>
```

## Step 4 — Sign, install, choose the theme

1. [Sign the package](./sign-package.md) and zip it.
2. Upload it in **Extensions**, press **Review**, then **Approve and activate**. The shop has **not** changed its look yet.
3. Open **Customize theme** (`/gp247_admin/theme`) and press **Use for this store** at your theme.
4. On the same screen, open your theme to change its colour.
5. Open in turn the home page, a product, the cart, the checkout, the sign-in page and an address that does not exist.

![The screen Customize theme: GP247Front is in use; next to it is Simple shop with the button Use for this store](./images/create-template-choose_en.png)

![Customizing Simple shop 1.0.0: the field Primary color with the default #0f766e, and the button Save](./images/create-template-options_en.png)

![The home page with the sample theme: a green bar at the top, the name of the shop in the middle and a row of new products](./images/create-template-result_en.png)

> ⚠️ **Note:** layout blocks are placed per theme. After the switch, the old blocks say "not shown with the current theme"; place them again in **Layout block**.

## Replace more pages

Create a file with the right name in `views/`, then add it to `screens`. The quickest way is to copy the ready-made page from the S-Cart source code and change it:

| Ready-made pages | Where they are |
|---|---|
| Layout, home page, content pages, 404 page | `crates/front/resources/theme/base/` |
| Products, cart, checkout, account | `crates/shop/resources/theme/base/` |
| The theme that comes with S-Cart | `templates/GP247Front/` |

| Page | Name in `screens` | Main variables |
|---|---|---|
| Product list | `screen/shop_product_list` | `products`, `category`, `brand`, `filter_sort` |
| Product | `screen/shop_product_detail` | `product`, `productRelation`, `cart_add_url` |
| Search | `screen/shop_search` | `products`, `search_keyword` |
| Cart | `screen/shop_cart` | `cart`, `cart_urls` |
| Checkout, confirmation | `screen/shop_checkout`, `screen/shop_checkout_confirm` | `step`, `dataTotal`, `checkout_urls` |
| Order placed | `screen/shop_order_success` | `orderInfo` |
| Account | `account/index`, `account/order_list`, `account/order_detail`… | `customer`, `orders`, `order` |
| Sign in, sign up | `auth/login`, `auth/register`, `auth/forgot`, `auth/shop_reset` | `auth_urls` |
| Content page, not found | `screen/page_detail`, `screen/notfound` | `page`, `msg` |

The full list, with sample data for each page: `crates/front/resources/datamap/datamap.json`. Shared variables and functions are those of the
[table on the plugin page](./create-plugin.md#data-and-functions-for-blocks), except `plugin`, plus `csrf_field()`.

Two pages have a **place for plugins**. When you write one of them yourself, print this line too, or the content of the plugins is lost:

| Page | Line it needs |
|---|---|
| `screen/shop_product_detail` | `{{ hooks.shop_product_detail_bottom }}` |
| `account/order_detail` | `{{ hooks.shop_order_detail_bottom }}` |

Every `POST` form must have `{{ csrf_field() }}`. Without it, the form is refused when the customer sends it.

> 💡 **Tip:** the cart and the checkout are the most complex pages. Leave them for last; using the ready-made ones and adjusting them with CSS is usually enough.

## Conditions & Rules (know before you act)

- **Reading a variable that does not exist gets the package refused at installation**, with the names of the variable and the file. So a typo never reaches your customers.
- **Every page in the package is tried with sample data during installation.** A page that fails or runs too long gets the package refused.
- **Files in `public/` must be of these types**: `css js mjs map png jpg jpeg gif webp avif svg ico woff woff2 ttf otf json txt`.
- **The size limits** are those of a declarative plugin: 25 MB zipped, 20 MB unzipped, 2 MB per file.
- **A theme that a store is using cannot be turned off or removed** (`template_in_use`). Choose another theme first.

## Q&A

**Q1: I only want to change a few colours of the ready-made theme. Do I need a package?**

→ No. Open **Customize theme** and change them there.

**Q2: Can I edit the GP247Front theme directly?**

→ Do not edit it in place: an update of S-Cart brings a newer GP247Front. Copy the folder `templates/GP247Front`, change `configKey` and `name`, then sign it as your own theme.

**Q3: I do not like the new theme. How do I go back?**

→ In **Customize theme**, press **Use for this store** at the old theme. The blocks placed for it show again as before.

**Q4: Can I use a font or a library from another website?**

→ Yes. Declare its address in `storefront.external_origins` so that the site owner knows. Copying the file into `public/` is better: pages open faster and do not depend on another site.

---

<sub>📅 **Last updated:** 2026-12-30 · ✍️ **Author:** GP247</sub>
