> 🌐 **言語:** [🇻🇳 Tiếng Việt](./create-rust-plugin_vi.md) · [🇬🇧 English](./create-rust-plugin.md) · 🇯🇵 日本語（現在）

# Rust でプラグインを書く

## はじめに
Rust で書いたプラグインは S-Cart Rust と一緒にコンパイルされるため、S-Cart にできることは何でもできます。独自のテーブル、ページ、バックグラウンド処理、決済方法などです。その代わり、更新のたびに
自分で S-Cart をビルドする必要があります。このページは Rust がわかる方向けです。読み終えると、決済方法を一つ追加し、更新後も保てるようになります。

## ひと目でわかる

```mermaid
flowchart LR
    A["クレートを<br/>書く"] --> B["アプリに<br/>つなぐ"] --> C["Cargo.lock<br/>を更新"] --> D["イメージを<br/>ビルド"] --> E["管理画面で<br/>有効化"]
```

- **まず検討してください。** コンテンツブロックだけなら[宣言型プラグイン](./create-plugin_ja.md)、配送会社や決済サービスとの連携だけなら
  [外部サービス](./create-service-plugin_ja.md)で足ります。どちらもビルドは不要です。
- **プラグインは S-Cart のすべての権限で動きます。** 不具合があるとショップ全体が壊れることもあります。信頼できない人のコードは追加しないでください。
- **署名は不要です。** コードは、あなたがビルドする S-Cart の中に入ります。
- **S-Cart Rust はまだベータ版です**：以下の型や関数はバージョン間で変わることがあり、その場合はプラグインの修正が必要です。

## ステップ 1 — クレートを書く

この例では、決済方法「Pay at the store」（店頭払い）を追加します。お客様は Web で注文し、店頭で受け取るときに支払います。S-Cart のソースコードのフォルダーに
`extensions/pay-at-store/` を作り、次の 3 つのファイルを置きます。

`extensions/pay-at-store/Cargo.toml`：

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

`extensions/pay-at-store/gp247.json`：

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

`extensions/pay-at-store/src/lib.rs`：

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

| 部分 | 意味 |
|---|---|
| `declare_bundled` | プラグインを**拡張機能**の画面に表示し、有効・無効のボタンを付ける |
| `register_provider` | 決済方法を登録する。`owner` により、プラグインを有効にした店舗にだけ表示される |
| `settles_offline` | `true`：注文した時点で注文は完了し、代金は後で受け取る |

## ステップ 2 — アプリにつなぐ

既存のファイルを 2 か所だけ変更します。

1. ルートフォルダーの `Cargo.toml`。`[dependencies]` の一覧の最後に追加します。

   ```toml
   pay-at-store = { path = "extensions/pay-at-store" }
   ```

2. `src/app.rs` の `with_providers`。付属プラグインの後に追加します。

   ```rust
   .add(pay_at_store::PayAtStoreServiceProvider)
   ```

## ステップ 3 — `Cargo.lock` を更新する

イメージは `--locked` でビルドされるため、先に `Cargo.lock` へ新しいクレートを反映しておく必要があります。Rust がある場合は、ルートフォルダーで次を実行します。

```sh
cargo update --workspace
```

Docker だけの場合：

```sh
docker run --rm --volume "$PWD:/src" --workdir /src rust:1.100.1-slim-bookworm \
  cargo update --workspace
```

このコマンドはあなたのクレートを追加するだけで、ほかのライブラリは更新しません。

## ステップ 4 — ビルドして有効にする

Docker で動いているサイトでは、普段の更新と同じコマンドを使います。新しいイメージをビルドし、テストしてから、お客様の接続先を切り替えます。

```sh
cd deploy/docker
sh site.sh upgrade
```

その後、**拡張機能**を開き、「Pay at the store」の行で**有効にする**を押すか、次を実行します。

```sh
docker compose exec web s-cart gp247:ext-enable plugin PayAtStore
```

ショップを開いてテスト注文をすると、支払い方法の選択に新しい方法が表示されます。

開発中は、イメージをビルドするより、手元のパソコンで S-Cart を動かすほうが速く進みます。方法はソースコードの `docs/development_ja.md` にあります。

## S-Cart の更新後も変更を保つ

変更は専用の Git ブランチに置きます。

```sh
git switch -c my-shop
git add extensions/pay-at-store Cargo.toml Cargo.lock src/app.rs
git commit -m "Add pay at store"
```

新しいバージョンが出たら：

```sh
git pull --no-rebase origin main
cd deploy/docker
sh site.sh upgrade
```

- **`Cargo.lock` で競合したとき**：S-Cart 側のファイルを採用し、ステップ 3 をやり直してから、マージを完了します。

  ```sh
  git checkout --theirs Cargo.lock
  cargo update --workspace
  git add Cargo.lock
  git commit --no-edit
  ```

- **プラグインでビルドエラーが出たとき**：プラグインが使っているものが、新しいバージョンで変わっています。ショップは古いバージョンのまま動いているので、落ち着いて直せます。
- **既存のファイルの変更が少ないほど、競合も減ります。** すべてを `extensions/` に置き、上に挙げたファイルには一行ずつ追加するだけにします。

Docker を使わないサイトでは、`sh deploy/systemd/bundle.sh` で自分のパッケージを作り、それで更新します。

## さらに進む

付属プラグインのコードが最もよい見本です。すべて `extensions/` にあります。

| プラグイン | 学べること |
|---|---|
| `cash-payment` | 決済方法に設定画面とメニュー項目を付ける |
| `shipping-standard` | 送料を計算する |
| `product-rating` | テーブル、管理ページ、商品の下の内容を作る |
| `google-captcha` | 3 言語の文章を追加し、外部のサービスを呼び出す |

S-Cart Rust は GP247 と Laravel for Rust で構築されています。ルート、モデル、キューの書き方は [Laravel for Rust のドキュメント](https://laravel.com/rust/docs)をご覧ください。

## よくある質問（Q&A）

**Q1: このプラグインを渡して、相手の管理画面からアップロードしてもらえますか？**

→ できません。相手も、プラグインのソースコードを S-Cart に追加し、自分でビルドする必要があります。

**Q2: 性能の低いサーバーでもビルドできますか？**

→ ビルドには約 4 GB の RAM が必要です。足りない場合は別のマシンでビルドし、イメージを移してから `sh site.sh upgrade --image <イメージ名>` を実行します。

**Q3: プラグインを取り除くには？**

→ まず管理画面で無効にします。次に、そのフォルダーと追加した 2 行を削除し、ステップ 3 と 4 をやり直します。プラグインが作ったテーブルは、データベースに残ります。

**Q4: ビルドしたものに不具合があったら？**

→ `sh site.sh rollback` で、1 分ほどで前のバージョンに戻せます。

---

<sub>📅 **最終更新:** 2026-12-29 · ✍️ **作成者 (Author):** GP247</sub>
