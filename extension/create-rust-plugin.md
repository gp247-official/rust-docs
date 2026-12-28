> 🌐 **Language:** [🇻🇳 Tiếng Việt](./create-rust-plugin_vi.md) · 🇬🇧 English (current) · [🇯🇵 日本語](./create-rust-plugin_ja.md)

# Write a plugin in Rust

## Introduction
A plugin written in Rust is compiled together with S-Cart Rust, so it can do everything S-Cart can: its own tables, pages, background jobs, payment methods. In return, you build S-Cart yourself at every
update. This page is for people who know Rust; after reading it you can add a payment method and keep it through updates.

## At a glance

```mermaid
flowchart LR
    A["Write a crate<br/>in extensions/"] --> B["Connect it<br/>to the app"] --> C["Update<br/>Cargo.lock"] --> D["Build<br/>the image"] --> E["Turn it on<br/>in the admin"]
```

- **Think first.** If you only need content blocks, make a [declarative plugin](./create-plugin.md); if you only need to connect a carrier or a payment gateway, make an
  [external service](./create-service-plugin.md). Neither needs a build.
- **The plugin runs with all the rights of S-Cart.** A faulty one can break the whole shop. Do not add code from people you do not trust.
- **No signature is needed.** The code is inside the S-Cart you build.
- **S-Cart Rust is still a beta**: the types and functions below may change between two versions, and then you adjust your plugin.

## Step 1 — Write the crate

This example adds the method "Pay at the store": the customer orders online, then collects and pays at the shop. In the S-Cart source folder, create
`extensions/pay-at-store/` with three files.

`extensions/pay-at-store/Cargo.toml`:

```toml
[package]
name = "pay-at-store"
version = "1.0.0"
edition = "2024"
publish = false

[dependencies]
laravel-rust.workspace = true
gp247-core.workspace = true
gp247-shop.workspace = true
tracing.workspace = true
```

`extensions/pay-at-store/gp247.json`:

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "bundled",
    "configGroup": "Plugins",
    "configKey": "PayAtStore",
    "configCode": "Payment",
    "name": "Pay at the store",
    "version": "1.0.0",
    "auth": "Your name",
    "storeScope": "store",
    "capabilities": [{ "name": "payment", "version": 1 }]
}
```

`extensions/pay-at-store/src/lib.rs`:

```rust
//! Pay at the store: the customer pays when they collect the order.

use std::sync::Arc;

use gp247_core::plugin_manager::application::bundled::{BundledPlugin, declare_bundled};
use gp247_core::plugin_manager::application::capabilities::{ProviderOwner, RegisteredProvider, register_provider};
use gp247_core::plugin_manager::domain::tier::ExtensionGroup;
use gp247_shop::payment::{CheckoutInfo, PaymentCapability, PaymentFuture, PaymentGateway};
use laravel::config::{Config, Env};
use laravel::foundation::ServiceProvider;

/// The same as `configKey` in `gp247.json`.
const KEY: &str = "PayAtStore";

struct PayAtStore;

impl PaymentGateway for PayAtStore {
    fn key(&self) -> &str {
        KEY
    }

    /// A translation key, or the text itself.
    fn label_key(&self) -> &str {
        "Pay at the store"
    }

    /// The order is complete once it is placed; the money comes later.
    fn settles_offline(&self) -> bool {
        true
    }

    fn checkout_info<'a>(&'a self, _store: &'a str) -> PaymentFuture<'a, CheckoutInfo> {
        Box::pin(async {
            CheckoutInfo {
                note: "We keep your order for three days.".to_string(),
                image_url: String::new(),
            }
        })
    }
}

pub struct PayAtStoreServiceProvider;

impl ServiceProvider for PayAtStoreServiceProvider {
    fn config(&self, config: &mut Config, _env: &Env) {
        declare_bundled(config, BundledPlugin::from_manifest(include_str!("../gp247.json")));
        let provider = RegisteredProvider::<PaymentCapability> {
            id: KEY.to_string(),
            owner: ProviderOwner::Extension {
                group: ExtensionGroup::Plugins,
                key: KEY.to_string(),
            },
            spec_version: 1,
            order: 10,
            provider: Arc::new(PayAtStore),
        };
        if let Err(error) = register_provider(config, provider) {
            tracing::error!(%error, "PayAtStore is not offered");
        }
    }
}
```

| Part | Meaning |
|---|---|
| `declare_bundled` | Lists the plugin on the **Extensions** screen, with a button to turn it on and off |
| `register_provider` | Registers the method. Because of `owner`, it only shows in the stores that turned the plugin on |
| `settles_offline` | `true`: the order is complete once placed, the money comes later |

## Step 2 — Connect it to the app

Change exactly two existing places:

1. `Cargo.toml` in the root folder, at the end of the list in `[dependencies]`:

   ```toml
   pay-at-store = { path = "extensions/pay-at-store" }
   ```

2. `src/app.rs`, in `with_providers`, after the plugins that come with S-Cart:

   ```rust
   .add(pay_at_store::PayAtStoreServiceProvider)
   ```

## Step 3 — Update `Cargo.lock`

The image is built with `--locked`, so `Cargo.lock` must know the new crate first. If you have Rust, run this in the root folder:

```sh
cargo update --workspace
```

If you only have Docker:

```sh
docker run --rm --volume "$PWD:/src" --workdir /src rust:1.100.1-slim-bookworm \
  cargo update --workspace
```

The command only adds your crate; it does not upgrade other libraries.

## Step 4 — Build and turn on

For a site that runs with Docker, use the ordinary update command. It builds a new image, tests it, and only then sends customers to it:

```sh
cd deploy/docker
sh site.sh upgrade
```

Then open **Extensions** and press **Enable** on the row "Pay at the store", or:

```sh
docker compose exec web s-cart gp247:ext-enable plugin PayAtStore
```

Open the shop and place a test order: the new method is there at the payment step.

While you are writing, running S-Cart on your own computer is faster than building an image. `docs/development.en.md` in the source code explains how.

## Keep your changes when S-Cart is updated

Keep them in a Git branch of their own:

```sh
git switch -c my-shop
git add extensions/pay-at-store Cargo.toml Cargo.lock src/app.rs
git commit -m "Add pay at store"
```

When a new version comes out:

```sh
git pull --no-rebase origin main
cd deploy/docker
sh site.sh upgrade
```

- **A conflict in `Cargo.lock`**: take the file of S-Cart, repeat Step 3, then finish the merge.

  ```sh
  git checkout --theirs Cargo.lock
  cargo update --workspace
  git add Cargo.lock
  git commit --no-edit
  ```

- **The build reports an error in your plugin**: the new version changed something the plugin uses. The shop still runs the old version, so you have time to fix it.
- **The fewer existing files you change, the fewer conflicts you get.** Keep everything in `extensions/` and add only one line to each file named above.

For a site installed without Docker, make the bundle yourself with `sh deploy/systemd/bundle.sh` and update with it.

## Going further

The plugins that come with S-Cart are the best examples. They are all in `extensions/`:

| Plugin | Read it to learn how to |
|---|---|
| `cash-payment` | Add a settings screen and a menu item for a payment method |
| `shipping-standard` | Work out delivery fees |
| `product-rating` | Create tables, admin pages, content below a product |
| `google-captcha` | Add texts in three languages, call an outside service |

S-Cart Rust is built on GP247 and Laravel for Rust; for routes, models and queues see the [Laravel for Rust documentation](https://laravel.com/rust/docs).

## Q&A

**Q1: Can I give this plugin to somebody to upload in their admin area?**

→ No. They have to add the source code of the plugin to S-Cart and build it, as you did.

**Q2: Can I build on a small server?**

→ The build needs about 4 GB of RAM. On a smaller machine, build elsewhere, bring the image over, then run `sh site.sh upgrade --image <image name>`.

**Q3: How do I remove the plugin?**

→ Turn it off in the admin area first. Then delete its folder and the two lines you added, and repeat Steps 3 and 4. The tables it created stay in the database.

**Q4: What if my build has a fault?**

→ `sh site.sh rollback` sends customers back to the previous version within about a minute.

---

<sub>📅 **Last updated:** 2026-12-29 · ✍️ **Author:** GP247</sub>
