> 🌐 **言語:** [🇻🇳 Tiếng Việt](./create-template_vi.md) · [🇬🇧 English](./create-template.md) · 🇯🇵 日本語（現在）

# ストアフロントのテーマを作る

## はじめに
テーマ（テンプレート）は、ショップの見た目を決めます。このページは HTML と CSS がわかる方向けです。読み終えると、小さなテーマを作ってサイトに入れ、管理画面で色を変え、
ページを一つずつ置き換えられるようになります。

## ひと目でわかる

```mermaid
flowchart LR
    A["お客様が<br/>ページを開く"] --> B["テーマに<br/>そのページが<br/>ある？"]
    B -->|"はい"| C["テーマの<br/>ページ"]
    B -->|"いいえ"| D["標準の<br/>ページ"]
```

- **26 ページすべてを作る必要はありません。** 作っていないページには S-Cart 標準のページが使われ、あなたの枠（`layout.html`）の中に表示されます。
- **このページの完成版**: [examples/simple-template](../examples/simple-template/)。
- **テーマはデータだけです**：HTML、CSS、画像、ブラウザーで動く JavaScript。サーバーで動くコードは含みません。

## パッケージの中身

```text
simple-template/
├── gp247.json               テーマの説明（必須）
├── views/
│   ├── layout.html          全ページ共通の枠
│   └── screen/home.html     トップページ
└── public/
    └── css/simple.css       CSS、画像、フォント、JavaScript
```

## ステップ 1 — `gp247.json` を書く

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

| `jinja` のキー | 意味 |
|---|---|
| `dataMap` | S-Cart がページに渡すデータのバージョン。現在は `"1"` |
| `screens` | このパッケージにあるページ。`.html` は付けない |
| `blocks` | `views/blocks/` にあるブロック（ある場合） |
| `options` | ショップオーナーが変えられる項目：`text`、`color`、`boolean`、`number`、`select`（`choices` を付ける） |

ほかのキーは[宣言型プラグイン](./create-plugin_ja.md#ステップ-1--gp247json-を書く)と同じです。JavaScript（`.js` ファイルや `<script>` タグ）を含むテーマには、
`"permissions": ["storefront.scripts"]` も必要です。

`label` は翻訳キーで、管理者の言語で表示されます。`theme.primary_color` は標準で用意されています。独自の文章を使うには、キーを `ext.<configKey>.<名前>` の形にし、パッケージの
`lang/en.json`、`lang/ja.json` などに文章を書き、権限 `lang` を宣言します。この権限がないと、文章は使われません。

## ステップ 2 — 共通の枠を書く

サンプルの [layout.html](../examples/simple-template/views/layout.html) をコピーして変更します。次の部分は残してください。

| 行 | 理由 |
|---|---|
| `{% block main %}{% endblock %}` | 各ページの内容が入る場所。ないと全ページが空になります |
| `{% block head %}{% endblock %}` | 一部のページが `<head>` に独自の内容を加えます |
| `{% include "common/meta_head.html" %}` | タイトル、説明、検索エンジン向けのデータ |
| `{{ blocks.header }}`、`top`、`left`、`center`、`right`、`bottom`、`footer` | ブロックを置く場所。省いた位置のブロックは表示されません |
| `{% include "common/notice.html" %}` | 「カートに追加しました」などのメッセージ |
| `asset('gp247-components.css')` | まだ作っていないページのための基本 CSS。色や角の丸みは、`--gp247-color-primary` や `--gp247-radius` など、ファイル先頭の変数で変えられます |

`{% include %}` は、まずあなたのファイルを探し、なければ標準のファイルを使います。メニューを差し替えるには、パッケージに `views/common/menu.html` を作るだけです。

## ステップ 3 — トップページと CSS を書く

`views/screen/home.html` は `extends` で共通の枠につなぎ、`main` ブロックの中身を書きます。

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

`for` の部分は、新着商品など、S-Cart がトップページ用に用意した内容を表示します。

`public/` のファイルのアドレスは `asset` で取得します。パスは `public/` から数えます。

```html
<link rel="stylesheet" href="{{ asset('css/simple.css') }}">
```

ショップオーナーが選んだ値は `theme.options` に入っています。

```html
<style>:root { --simple-primary: {{ theme.options.primary_color }}; }</style>
```

## ステップ 4 — 署名、インストール、テーマの選択

1. [パッケージに署名](./sign-package_ja.md)し、圧縮します。
2. **拡張機能**でアップロードし、**確認**、続けて**承認して有効化**を押します。この時点では、ショップの見た目は**まだ変わりません**。
3. **テーマのカスタマイズ**（`/gp247_admin/theme`）を開き、あなたのテーマで**このストアで使用**を押します。
4. 同じ画面であなたのテーマを開き、色を変えます。
5. トップページ、商品、カート、チェックアウト、ログイン、存在しないアドレスを順に開いて確認します。

![「テーマのカスタマイズ」画面。使用中の GP247Front の隣に、「このストアで使用」ボタンの付いた Simple shop がある](./images/create-template-choose_ja.png)

![Simple shop 1.0.0 のカスタマイズ。既定値 #0f766e のメインカラー欄と「保存」ボタン](./images/create-template-options_ja.png)

![サンプルテーマのトップページ。上部に緑のバー、中央にショップ名、その下に新着商品が並ぶ](./images/create-template-result_ja.png)

> ⚠️ **注意:** レイアウトブロックはテーマごとに配置されます。切り替えた後、以前のブロックには「現在のテーマでは表示されません」と表示されます。**レイアウトブロック**で配置し直してください。

## ほかのページも置き換える

`views/` に正しい名前でファイルを作り、`screens` に追加します。S-Cart のソースコードにある標準のページをコピーして直すのが、いちばん早い方法です。

| 標準のページ | 場所 |
|---|---|
| 共通の枠、トップページ、コンテンツページ、404 ページ | `crates/front/resources/theme/base/` |
| 商品、カート、チェックアウト、アカウント | `crates/shop/resources/theme/base/` |
| S-Cart 付属のテーマ | `templates/GP247Front/` |

| ページ | `screens` での名前 | 主な変数 |
|---|---|---|
| 商品一覧 | `screen/shop_product_list` | `products`、`category`、`brand`、`filter_sort` |
| 商品詳細 | `screen/shop_product_detail` | `product`、`productRelation`、`cart_add_url` |
| 検索 | `screen/shop_search` | `products`、`search_keyword` |
| カート | `screen/shop_cart` | `cart`、`cart_urls` |
| チェックアウト、確認 | `screen/shop_checkout`、`screen/shop_checkout_confirm` | `step`、`dataTotal`、`checkout_urls` |
| 注文完了 | `screen/shop_order_success` | `orderInfo` |
| アカウント | `account/index`、`account/order_list`、`account/order_detail` など | `customer`、`orders`、`order` |
| ログイン、会員登録 | `auth/login`、`auth/register`、`auth/forgot`、`auth/shop_reset` | `auth_urls` |
| コンテンツページ、ページが見つからない | `screen/page_detail`、`screen/notfound` | `page`、`msg` |

全ページの一覧とサンプルデータは `crates/front/resources/datamap/datamap.json` にあります。共通の変数と関数は、`plugin` を除いて[プラグインのページの表](./create-plugin_ja.md#ブロックで使えるデータと関数)と
同じです。加えて `csrf_field()` が使えます。

次の 2 ページには**プラグイン用の場所**があります。自分で書く場合は、この行も入れてください。入れないと、プラグインの内容が表示されません。

| ページ | 必要な行 |
|---|---|
| `screen/shop_product_detail` | `{{ hooks.shop_product_detail_bottom }}` |
| `account/order_detail` | `{{ hooks.shop_order_detail_bottom }}` |

`POST` フォームには必ず `{{ csrf_field() }}` を入れます。ないと、お客様が送信したときに拒否されます。

> 💡 **ヒント:** カートとチェックアウトは最も複雑なページです。最後に回しましょう。標準のページを使い、CSS で調整するだけで足りることがほとんどです。

## 条件と制約（操作の前に確認）

- **存在しない変数を読むと、インストール時に拒否されます。** 変数名とファイル名が表示されるので、打ち間違いがお客様に届くことはありません。
- **パッケージのすべてのページは、インストール時にサンプルデータで試されます。** エラーになるページや、時間がかかりすぎるページがあると拒否されます。
- **`public/` に置けるファイルの種類**：`css js mjs map png jpg jpeg gif webp avif svg ico woff woff2 ttf otf json txt`。
- **サイズの上限**は宣言型プラグインと同じです：圧縮時 25 MB、展開時 20 MB、1 ファイル 2 MB。
- **店舗が使用中のテーマは、無効化も削除もできません**（`template_in_use`）。先に別のテーマを選んでください。

## よくある質問（Q&A）

**Q1: 標準テーマの色を少し変えたいだけです。パッケージを作る必要がありますか？**

→ ありません。**テーマのカスタマイズ**を開いて変更してください。

**Q2: GP247Front テーマを直接編集してもよいですか？**

→ その場での編集は避けてください。S-Cart の更新に新しい GP247Front が含まれるためです。`templates/GP247Front` フォルダーをコピーし、`configKey` と `name` を変え、自分のテーマとして署名します。

**Q3: 新しいテーマが気に入りません。元に戻すには？**

→ **テーマのカスタマイズ**で、以前のテーマの**このストアで使用**を押します。以前のテーマに配置したブロックも元どおり表示されます。

**Q4: ほかのサイトのフォントやライブラリを使えますか？**

→ 使えます。サイトの管理者にわかるように、そのアドレスを `storefront.external_origins` に宣言してください。ただし、`public/` にコピーするほうがお勧めです。ページが速く開き、ほかのサイトに左右されません。

---

<sub>📅 **最終更新:** 2026-12-30 · ✍️ **作成者 (Author):** GP247</sub>
