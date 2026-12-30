> 🌐 **Language:** [🇻🇳 Tiếng Việt](./create-plugin_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./create-plugin_ja.md)

# Create a declarative plugin

## Introduction
A declarative plugin is a package made of data only: HTML, CSS, images, texts in several languages and a file that describes it. This page is for people who know HTML and CSS.
After reading it you can make a plugin that shows a notice in the shop and has its own settings screen, from an empty folder to what customers see.

## At a glance

```mermaid
flowchart LR
    A["Write<br/>gp247.json"] --> B["Write blocks<br/>and texts"] --> C["Sign, zip"] --> D["Upload,<br/>approve"] --> E["Place<br/>the block"]
```

- **The finished plugin** of this page: [examples/notice-plugin](../examples/notice-plugin/).
- **Nothing to restart.** It runs once installed; turn it off or remove it and the block disappears after about a second.
- **When a block has an error, only that block is missing**; the page still opens.

## On this page
- [What a package contains](#what-a-package-contains) — the folders and the files allowed
- [Step 1](#step-1--write-gp247json) to [Step 5](#step-5--place-the-block-on-a-page) — make the sample plugin
- [Step 6](#step-6--add-a-settings-screen-and-an-image) — add a settings screen and an image, release a new version
- [Data and functions for blocks](#data-and-functions-for-blocks)
- [Conditions & Rules](#conditions--rules-know-before-you-act)

## What a package contains

```text
notice-plugin/
├── gp247.json                                  describes the plugin (required)
├── views/
│   ├── blocks/shop_notice.html                 a block, placed by the shop owner
│   └── hooks/shop_product_detail_bottom.html   shows by itself below each product
├── lang/
│   ├── en.json                                 English texts
│   ├── ja.json                                 Japanese texts
│   └── vi.json                                 Vietnamese texts
└── public/
    └── img/bell.svg                            images, CSS, fonts (added in Step 6)
```

The signing command adds `checksums.json` and `signature`. A file anywhere else, even `README.md`, makes the site refuse the package.

## Step 1 — Write `gp247.json`

Create `notice-plugin/gp247.json`:

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "declarative",
    "configGroup": "Plugins",
    "configKey": "ShopNotice",
    "configCode": "ShopNotice",
    "name": "Shop notice",
    "version": "1.0.0",
    "auth": "Your name",
    "link": "https://example.com",
    "storeScope": "store",
    "permissions": ["storefront.blocks", "lang"]
}
```

| Key | Meaning |
|---|---|
| `manifestVersion`, `platforms`, `tier`, `configGroup` | Copy them as they are |
| `configKey` | The key of the plugin; it cannot be changed later. See [how to choose it](./extension-introduction.md#naming-your-extension) |
| `configCode` | The group of the plugin. When it belongs to none, write the same as `configKey` |
| `name`, `auth`, `link` | Name, author and website, for display |
| `version` | Digits only: `1.0` or `1.0.0`. Every new version must be higher than the last |
| `storeScope` | `store`: turned on and off per store. `global`: one switch for the whole site |
| `permissions` | What the plugin uses. The site owner reads this list before approving |

Optional keys:

| Key | Meaning |
|---|---|
| `requireCore` | The S-Cart lines the plugin runs on, such as `["1.x"]` or `["1.0", "1.1"]`. A site on another line cannot install it. Leave it out for no limit |
| `requireGp247Extensions` | Keys of the extensions that must be there first |
| `minUpdateFrom` | The oldest version that can be updated straight to this one |

Permissions of a declarative plugin:

| Permission | Needed when |
|---|---|
| `storefront.blocks` | There are files in `views/` |
| `lang` | There are files in `lang/` |
| `admin.menu`, `admin.config` | There is a menu item, a settings form |
| `storefront.scripts` | There is JavaScript: a `.js` file in `public/`, a `<script>` or `<iframe>` tag, an attribute such as `onclick` |
| `storefront.external_origins` | A block has an outside address, even in a link. Write it as `{"storefront.external_origins": ["https://cdn.example.com"]}` |

Using something without declaring it gets the package refused (`permission_undeclared`). Only `https://` addresses can be declared.

## Step 2 — Write the block and the texts

1. Create `views/blocks/shop_notice.html`. The file name is the name of the block: lower-case letters, digits and `_`.

   ```html
   {#- A layout block. The shop owner places it: Layout blocks > type "view" > shop_notice. -#}
   <style>
   .shop-notice { margin: 0; padding: .75rem 1rem; background: #fef3c7; color: #78350f; text-align: center; }
   .shop-notice a { color: inherit; font-weight: 600; }
   </style>
   <p class="shop-notice">
     {{ t('ext.ShopNotice.message', store=store.name) }}
     {%- if store.phone %} <a href="tel:{{ store.phone }}">{{ store.phone }}</a>{% endif %}
   </p>
   ```

2. Create `views/hooks/shop_product_detail_bottom.html`. The file name is the name of a **hook** and must be exact:

   ```html
   {#- Shows below every product, without being placed. `product` is the product of the page. -#}
   <p class="shop-notice-product">{{ t('ext.ShopNotice.ask', product=product.name) }}</p>
   ```

   The pages that come with S-Cart use two hooks:

   | Hook | Where it shows | Extra variable |
   |---|---|---|
   | `shop_product_detail_bottom` | Below each product | `product` |
   | `shop_order_detail_bottom` | Below an order, in the customer's account | `order`, for example `order.id` |

3. Create `lang/en.json`, then `lang/vi.json` and `lang/ja.json` with the same keys. Every key must start with `ext.<configKey>.`; other keys are ignored. Write the part that changes
   as `:name`:

   ```json
   {
       "ext.ShopNotice.message": "Welcome to :store. Questions? Call us.",
       "ext.ShopNotice.ask": "Want to know more about :product? We are happy to help."
   }
   ```

   Always have `en.json`: a language without a text falls back to English. The Vietnamese and Japanese texts are in the [sample package](../examples/notice-plugin/lang/).

## Step 3 — Sign and zip

Follow [Create a key and sign a package](./sign-package.md). The first time, you also create a key and trust it on the site.

## Step 4 — Install and approve

1. In the admin area, open **Extensions** (`/gp247_admin/extension`), choose the `.zip` file under **Upload package**, and press **Import file**.
2. On the row of the plugin, press **Review**. This page lists the permissions the plugin asks for.
3. Press **Approve and activate**. The first approval also turns the plugin on.

![The page Review ShopNotice 1.0.0: the plugin asks to add texts and to add blocks to storefront pages; below are the buttons Approve and activate, and Reject](./images/create-plugin-review_en.png)

Open a product: the line "Want to know more about…" now shows at the bottom.

## Step 5 — Place the block on a page

A block in `views/blocks` does not show until you choose a place for it:

1. Open **Layout block** (`/gp247_admin/layout_block`).
2. Under **Add layout**: give it a name, choose type `view` and position `top`, leave **All Page** ticked, choose text `shop_notice`.
3. Press **Add new**, then open the home page.

![The form Add layout filled in: name Shop notice, type view, position top, All Page ticked, text shop_notice, and the button Add new at the end](./images/create-plugin-block_en.png)

> ⚠️ **Note:** a block is placed for the **theme in use**. After switching to another theme you place it again. The part below products (`views/hooks`) is not affected.

## Step 6 — Add a settings screen and an image

The plugin already works. This step releases version `1.1.0`: the shop owner edits the notice and picks a colour in the admin area, without any code.

1. In `gp247.json`, change `version` to `1.1.0`, then add two permissions and the `admin` part:

   ```json
   "permissions": ["storefront.blocks", "lang", "admin.menu", "admin.config"],
   "admin": {
       "menu": [
           { "key": "settings", "label": "ext.ShopNotice.menu", "parent": "extension", "order": 90 }
       ],
       "config": {
           "sections": [
               {
                   "id": "main",
                   "title": "ext.ShopNotice.menu",
                   "fields": [
                       { "key": "message", "label": "ext.ShopNotice.field_message", "type": "text", "default": "" },
                       {
                           "key": "tone",
                           "label": "ext.ShopNotice.field_tone",
                           "type": "select",
                           "default": "calm",
                           "options": [
                               { "value": "calm", "label": "ext.ShopNotice.tone_calm" },
                               { "value": "urgent", "label": "ext.ShopNotice.tone_urgent" }
                           ]
                       }
                   ]
               }
           ]
       }
   }
   ```

2. Add the texts of the five new labels to the files in `lang/`. Copy them from the [sample package](../examples/notice-plugin/lang/).
3. Put an image at `public/img/bell.svg`.
4. In `views/blocks/shop_notice.html`, replace the whole `<p>` tag so that the block uses the settings and the image:

   ```html
   <p class="shop-notice shop-notice-{{ plugin.config.tone }}">
     <img src="{{ asset('img/bell.svg') }}" alt="" width="20" height="20">
     {{ plugin.config.message or t('ext.ShopNotice.message', store=store.name) }}
     {%- if store.phone %} <a href="tel:{{ store.phone }}">{{ store.phone }}</a>{% endif %}
   </p>
   ```

   The CSS of the two colours, `shop-notice-calm` and `shop-notice-urgent`, is in the [sample package](../examples/notice-plugin/views/blocks/shop_notice.html).

5. Sign again and upload. The permissions changed, so the new version waits for your approval; meanwhile `1.0.0` keeps running.
6. Open **Shop notice** in the menu of the admin area, type a sentence, press **Save**, and look at the home page again.

![The settings screen Shop notice: a field for the text, a choice of colour and the button Save](./images/create-plugin-settings_en.png)

![The home page of the shop: below the banners is a yellow notice with a bell, the sentence just typed and the phone number](./images/create-plugin-result_en.png)

**Kinds of fields**

| `type` | What the block gets |
|---|---|
| `text`, `textarea` | Text. HTML typed in it is printed as plain text |
| `number` | A whole number |
| `bool` | True or false: `{% if plugin.config.on %}…{% endif %}` |
| `select` | One of the `value`s in `options` |
| `secret` | Nothing. The value is encrypted and never reaches the shop |

- **Until something is saved, the block uses `default`.**
- **Each store has its own value.** For a field shared by the whole site, add `"scope": "global"`.
- **Use `select` for a value that goes into a link or into CSS**, not `text`: protection against HTML does not make a strange link safe.

**Files in `public/`** get their address from `asset`, with the path counted from `public/`. When the plugin is turned off, those files can no longer be loaded either. A `.js` file needs the
permission `storefront.scripts`.

## Data and functions for blocks

Files in `views/` use Jinja syntax: `{{ … }}` prints a value, `{% … %}` is for conditions and loops. Every value is printed safe against HTML injection.

| Variable | What it holds |
|---|---|
| `store` | `name`, `title`, `description`, `logo_url`, `email`, `phone`, `address`, `locale` |
| `customer`, `is_logged_in` | The signed-in customer: `name`, `email` |
| `currency`, `languages`, `currencies` | The currency shown, the lists to switch |
| `links`, `pages`, `banners` | Menus, content pages, banners |
| `categories_tree`, `cart_summary` | The category tree; the cart: `count`, `total` |
| `plugin` | `key`, `version` and `config.<field name>` of this very plugin |

| Function | Example |
|---|---|
| `t(key, name=value)` | `{{ t('ext.ShopNotice.message', store=store.name) }}` |
| `asset(path)` | `{{ asset('img/bell.svg') }}`: a file in the plugin's `public/` |
| `route(name, …)` | `{{ route('front.home') }}`, `{{ route('cart') }}` |
| `\|money` | `{{ product.price_final\|money }}` |

Printing a value that does not exist is an error, and the block will not show. When you are not sure, check first: `{% if customer is defined %}…{% endif %}`.
The same goes for a mistyped field name in `plugin.config`.

## Conditions & Rules (know before you act)

- **A package is at most 25 MB zipped, 20 MB unzipped, 2 MB per file, 2000 files.** An HTML or language file is at most 256 KB. These limits keep a broken package from filling the disk and
  the memory.
- **File names use only unaccented letters, digits, `_`, `-`, `.`** and do not start with a dot.
- **A block cannot use the network, read files or run for long.** It runs in a process of its own, with limited time and memory.
- **A block has no free list of products**: only the variables in the table above and the one of its hook. If you need more, write a [plugin in Rust](./create-rust-plugin.md).
- **Two blocks with the same name**: the one of the theme wins, then the one that comes with S-Cart, and the plugin comes last. Give your blocks a prefix of their own.

## Q&A

**Q1: I installed the plugin and turned it on, but I see no block.**

→ Check in this order: is the block placed in **Layout block**; is it placed for the theme in use; does it have an error. Errors are written in the server log:
`docker compose logs --since 10m web`, look for the key of the plugin.

**Q2: The admin area shows `ext.ShopNotice.menu` instead of words.**

→ That key is missing in `lang/en.json`, or the key does not start with `ext.<configKey>.`.

**Q3: Can the site owner edit the texts of a plugin?**

→ The admin area has no screen for that yet. Edit the files in `lang/` and release a new version. A text the site owner changes often is better as a field of the settings screen, as in Step 6.

**Q4: Do I have to sign again after changing one word?**

→ Yes. Raise `version`, sign again and upload. When the permissions are the same, the new version runs right away without approval.

---

<sub>📅 **Last updated:** 2026-12-30 · ✍️ **Author:** GP247</sub>
