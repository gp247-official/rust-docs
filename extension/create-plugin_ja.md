> 🌐 **言語:** [🇻🇳 Tiếng Việt](./create-plugin_vi.md) · [🇬🇧 English](./create-plugin.md) · 🇯🇵 日本語（現在）

# 宣言型プラグインを作る

## はじめに
宣言型プラグインは、HTML、CSS、画像、言語ごとの文章、説明ファイルという、データだけでできたパッケージです。このページは HTML と CSS がわかる方向けです。
読み終えると、ショップにお知らせを表示し、独自の設定画面を持つプラグインを、空のフォルダーから作れるようになります。

## ひと目でわかる

```mermaid
flowchart LR
    A["説明ファイル<br/>を書く"] --> B["ブロックと<br/>文章を書く"] --> C["署名、圧縮"] --> D["アップロード<br/>して承認"] --> E["ブロックを<br/>配置"]
```

- **このページの完成版**: [examples/notice-plugin](../examples/notice-plugin/)。
- **再起動は不要です。** インストールすればすぐに動きます。無効化や削除をすると、約 1 秒後にブロックが消えます。
- **ブロックにエラーがあっても、消えるのはそのブロックだけ**で、ページは通常どおり開きます。

## このページの内容
- [パッケージの中身](#パッケージの中身) — フォルダー構成と、入れてよいファイル
- [ステップ 1](#ステップ-1--gp247json-を書く)〜[ステップ 5](#ステップ-5--ブロックをページに配置する) — サンプルプラグインを作る
- [ステップ 6](#ステップ-6--設定画面と画像を追加する) — 設定画面と画像を追加し、新しいバージョンを出す
- [ブロックで使えるデータと関数](#ブロックで使えるデータと関数)
- [条件と制約](#条件と制約操作の前に確認)

## パッケージの中身

```text
notice-plugin/
├── gp247.json                                  プラグインの説明（必須）
├── views/
│   ├── blocks/shop_notice.html                 ブロック。位置はサイト側で決める
│   └── hooks/shop_product_detail_bottom.html   各商品の下に自動で表示
├── lang/
│   ├── en.json                                 英語の文章
│   ├── ja.json                                 日本語の文章
│   └── vi.json                                 ベトナム語の文章
└── public/
    └── img/bell.svg                            画像、CSS、フォント（ステップ 6 で追加）
```

署名コマンドが `checksums.json` と `signature` を追加します。これ以外の場所にファイルがあると、`README.md` であってもパッケージは拒否されます。

## ステップ 1 — `gp247.json` を書く

`notice-plugin/gp247.json` を作ります。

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

| キー | 意味 |
|---|---|
| `manifestVersion`、`platforms`、`tier`、`configGroup` | 上のとおりに書き写す |
| `configKey` | プラグインのキー。後から変更できません。[名前の付け方](./extension-introduction_ja.md#拡張機能の名前の付け方)をご覧ください |
| `configCode` | プラグインのグループ。どのグループにも属さない場合は `configKey` と同じ値 |
| `name`、`auth`、`link` | 名前、作者、Web サイト（表示用） |
| `version` | 数字のみ：`1.0` または `1.0.0`。新しいバージョンは前より大きくする |
| `storeScope` | `store`：店舗ごとに有効・無効を切り替え。`global`：サイト全体で 1 つのスイッチ |
| `permissions` | プラグインが使うもの。サイトの管理者はこの一覧を読んでから承認します |

任意のキー：

| キー | 意味 |
|---|---|
| `requireCore` | 動作する S-Cart の系列。例：`["1.x"]`、`["1.0", "1.1"]`。ほかの系列のサイトにはインストールできません。省略すると制限なし |
| `requireGp247Extensions` | 先に必要な拡張機能のキー |
| `minUpdateFrom` | このバージョンへ直接更新できる最も古いバージョン |

宣言型プラグインの権限：

| 権限 | 必要な場合 |
|---|---|
| `storefront.blocks` | `views/` にファイルがある |
| `lang` | `lang/` にファイルがある |
| `admin.menu`、`admin.config` | メニュー項目、設定フォームがある |
| `storefront.scripts` | JavaScript がある：`public/` の `.js` ファイル、`<script>` や `<iframe>` タグ、`onclick` などの属性 |
| `storefront.external_origins` | ブロックに外部のアドレスがある（リンクも含む）。書き方：`{"storefront.external_origins": ["https://cdn.example.com"]}` |

宣言せずに使うと、パッケージは拒否されます（`permission_undeclared`）。宣言できるのは `https://` のアドレスだけです。

## ステップ 2 — ブロックと文章を書く

1. `views/blocks/shop_notice.html` を作ります。ファイル名がブロック名になります。使えるのは小文字の英字、数字、`_` です。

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

2. `views/hooks/shop_product_detail_bottom.html` を作ります。ファイル名は**フック**の名前なので、正確に書いてください。

   ```html
   {#- Shows below every product, without being placed. `product` is the product of the page. -#}
   <p class="shop-notice-product">{{ t('ext.ShopNotice.ask', product=product.name) }}</p>
   ```

   標準のページには 2 つのフックがあります。

   | フック | 表示される場所 | 追加の変数 |
   |---|---|---|
   | `shop_product_detail_bottom` | 各商品の下 | `product` |
   | `shop_order_detail_bottom` | お客様のアカウントの注文詳細の下 | `order`（例：`order.id`） |

3. `lang/en.json` を作り、同じキーで `lang/vi.json` と `lang/ja.json` も作ります。キーは必ず `ext.<configKey>.` で始めます。それ以外のキーは無視されます。変わる部分は `:名前` と書きます。

   ```json
   {
       "ext.ShopNotice.message": "Welcome to :store. Questions? Call us.",
       "ext.ShopNotice.ask": "Want to know more about :product? We are happy to help."
   }
   ```

   `en.json` は必ず用意してください。文章のない言語では英語が使われます。ベトナム語と日本語の文章は[サンプルパッケージ](../examples/notice-plugin/lang/)にあります。

## ステップ 3 — 署名して圧縮する

[鍵の作成とパッケージの署名](./sign-package_ja.md)の手順に従います。初回は、鍵を作り、サイトで信頼済みに登録する作業も必要です。

## ステップ 4 — インストールして承認する

1. 管理画面で**拡張機能**（`/gp247_admin/extension`）を開き、**パッケージをアップロード**の欄で `.zip` ファイルを選んで、**ファイルをインポート**を押します。
2. プラグインの行で**確認**を押します。プラグインが求める権限の一覧が表示されます。
3. **承認して有効化**を押します。初回の承認では、同時に有効になります。

![ShopNotice 1.0.0 の確認画面。プラグインが求める 2 つの権限（テキストの追加、ストアフロントのページへのブロックの追加）と、「承認して有効化」「却下」ボタン](./images/create-plugin-review_ja.png)

商品ページを開くと、下のほうに「:product について詳しく知りたい方は…」の文章（`:product` は商品名）が表示されます。

## ステップ 5 — ブロックをページに配置する

`views/blocks` のブロックは、場所を選ぶまで表示されません。

1. **レイアウトブロック**（`/gp247_admin/layout_block`）を開きます。
2. **レイアウトを追加**で、名前を付け、種類 `view`、位置 `top` を選び、**すべてのページ**のチェックはそのままにして、内容 `shop_notice` を選びます。
3. **新規追加**を押し、トップページを開きます。

![入力済みの「レイアウトを追加」フォーム。名前はお知らせ、種類は view、位置は top、「すべてのページ」にチェック、内容は shop_notice、最後に「新規追加」ボタン](./images/create-plugin-block_ja.png)

> ⚠️ **注意:** ブロックは**使用中のテーマ**に対して配置されます。別のテーマに切り替えたら、配置し直してください。商品の下の部分（`views/hooks`）は影響を受けません。

## ステップ 6 — 設定画面と画像を追加する

プラグインはすでに動いています。このステップではバージョン `1.1.0` を出し、ショップオーナーが管理画面でお知らせの文章と色を変えられるようにします。コードは不要です。

1. `gp247.json` の `version` を `1.1.0` に変え、2 つの権限と `admin` の部分を追加します。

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

2. 新しい 5 つのラベルの文章を `lang/` の各ファイルに追加します。[サンプルパッケージ](../examples/notice-plugin/lang/)からコピーしてください。
3. `public/img/bell.svg` に画像を置きます。
4. `views/blocks/shop_notice.html` の `<p>` タグ全体を次のように置き換え、設定と画像を使うようにします。

   ```html
   <p class="shop-notice shop-notice-{{ plugin.config.tone }}">
     <img src="{{ asset('img/bell.svg') }}" alt="" width="20" height="20">
     {{ plugin.config.message or t('ext.ShopNotice.message', store=store.name) }}
     {%- if store.phone %} <a href="tel:{{ store.phone }}">{{ store.phone }}</a>{% endif %}
   </p>
   ```

   2 つの色 `shop-notice-calm` と `shop-notice-urgent` の CSS は[サンプルパッケージ](../examples/notice-plugin/views/blocks/shop_notice.html)にあります。

5. もう一度署名してアップロードします。権限が変わったため、新しいバージョンは承認待ちになります。その間は `1.0.0` が動き続けます。
6. 管理画面のメニューで**ショップからのお知らせ**を開き、文章を入力して**保存**を押し、トップページを確認します。

![設定画面「ショップからのお知らせ」。お知らせの文章の入力欄、色の選択、「保存」ボタン](./images/create-plugin-settings_ja.png)

![ショップのトップページ。バナーの下に、ベルのアイコン、入力した文章、電話番号が入った黄色のお知らせが表示されている](./images/create-plugin-result_ja.png)

**フィールドの種類**

| `type` | ブロックが受け取る値 |
|---|---|
| `text`、`textarea` | 文章。入力された HTML はただの文字として表示されます |
| `number` | 整数 |
| `bool` | 真または偽：`{% if plugin.config.on %}…{% endif %}` |
| `select` | `options` の `value` のいずれか |
| `secret` | 何も受け取りません。値は暗号化され、ショップ側には決して出ません |

- **保存するまでは `default` の値が使われます。**
- **値は店舗ごとに別々です。** サイト全体で共通にするフィールドには `"scope": "global"` を加えます。
- **リンクや CSS に入れる値には、`text` ではなく `select` を使ってください。** HTML の無害化では、不審なリンクは安全になりません。

**`public/` のファイル**のアドレスは `asset` で取得します。パスは `public/` から数えます。プラグインを無効にすると、これらのファイルも読み込めなくなります。`.js` ファイルがある場合は、権限
`storefront.scripts` の宣言が必要です。

## ブロックで使えるデータと関数

`views/` のファイルは Jinja の構文で書きます。`{{ … }}` は値の出力、`{% … %}` は条件と繰り返しです。出力される値はすべて、HTML が埋め込まれないように処理されます。

| 変数 | 内容 |
|---|---|
| `store` | `name`、`title`、`description`、`logo_url`、`email`、`phone`、`address`、`locale` |
| `customer`、`is_logged_in` | ログイン中のお客様：`name`、`email` |
| `currency`、`languages`、`currencies` | 表示中の通貨、切り替え用の一覧 |
| `links`、`pages`、`banners` | メニュー、コンテンツページ、バナー |
| `categories_tree`、`cart_summary` | カテゴリーツリー、カート：`count`、`total` |
| `plugin` | このプラグイン自身の `key`、`version`、`config.<フィールド名>` |

| 関数 | 例 |
|---|---|
| `t(キー, 名前=値)` | `{{ t('ext.ShopNotice.message', store=store.name) }}` |
| `asset(パス)` | `{{ asset('img/bell.svg') }}`：プラグインの `public/` のファイル |
| `route(名前, …)` | `{{ route('front.home') }}`、`{{ route('cart') }}` |
| `\|money` | `{{ product.price_final\|money }}` |

存在しない値を出力するとエラーになり、ブロックは表示されません。あるかどうかわからないときは、先に確認します：`{% if customer is defined %}…{% endif %}`。
`plugin.config` のフィールド名を打ち間違えた場合も同じです。

## 条件と制約（操作の前に確認）

- **パッケージは圧縮時 25 MB、展開時 20 MB、1 ファイル 2 MB、2000 ファイルまで。** HTML ファイルと言語ファイルは最大 256 KB です。壊れたパッケージがディスクやメモリを使い切るのを防ぐための制限です。
- **ファイル名に使えるのは、英字、数字、`_`、`-`、`.` だけ**です。ドットで始まる名前は使えません。
- **ブロックは、通信、ファイルの読み取り、長時間の実行ができません。** 専用のプロセスで動き、時間とメモリに上限があります。
- **ブロックで任意の商品一覧は取得できません**：使えるのは、上の表の変数とフックの変数だけです。それ以上が必要なら、[Rust でプラグイン](./create-rust-plugin_ja.md)を書きます。
- **同じ名前のブロックが 2 つある場合**：テーマのブロックが優先され、次に S-Cart 標準、最後にプラグインです。固有の接頭辞を付けてください。

## よくある質問（Q&A）

**Q1: インストールして有効にしましたが、ブロックが表示されません。**

→ 次の順に確認してください。**レイアウトブロック**で配置したか、使用中のテーマに配置したか、ブロックにエラーがないか。エラーはサーバーのログに記録されます。
`docker compose logs --since 10m web` を実行し、プラグインのキーを探してください。

**Q2: 管理画面に、文章ではなく `ext.ShopNotice.menu` と表示されます。**

→ そのキーが `lang/en.json` にないか、キーが `ext.<configKey>.` で始まっていません。

**Q3: サイトの管理者がプラグインの文章を編集できますか？**

→ 管理画面には、まだそのための画面がありません。`lang/` のファイルを直し、新しいバージョンを出してください。頻繁に変える文章は、ステップ 6 のように設定画面のフィールドにすると便利です。

**Q4: 一文字直しただけでも、署名し直す必要がありますか？**

→ 必要です。`version` を上げ、署名し直してアップロードします。権限が同じなら、承認なしですぐに新しいバージョンが動きます。

---

<sub>📅 **最終更新:** 2026-12-30 · ✍️ **作成者 (Author):** GP247</sub>
