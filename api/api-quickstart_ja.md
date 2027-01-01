> 🌐 **言語:** [🇻🇳 Tiếng Việt](./api-quickstart_vi.md) · [🇬🇧 English](./api-quickstart.md) · 🇯🇵 日本語（現在）

# REST API クイックスタート

## はじめに
このページでは、インストールしたばかりの S-Cart Rust のサイトで **3 つの API 呼び出しを成功させる**ところまで進みます。商品を見る、顧客としてログインして注文を見る、管理者としてログインしてショップの注文を見る、の 3 つです。モバイルアプリ、別の Web サイト、ERP を開発する方と、取引先に API を公開したいサイトオーナー向けです。S-Cart の内部の知識は不要で、コマンドをコピーするだけです。

## ひと目でわかる

```mermaid
flowchart LR
    A["商品を見る<br/>ログイン不要"] --> B["顧客でログイン<br/>自分の注文を見る"]
    B --> C["管理APIをオンにして<br/>ログイン、注文を見る"]
    C --> D["openapi.json を<br/>Postman に読み込む"]
```

- **リクエストはそれぞれ 1 つのアドレスです。** `https://<ドメイン>/api/v2/...` の形で、応答は JSON です。
- **ログインしてトークンを受け取ります。** その後は `Authorization: Bearer <トークン>` ヘッダーで送ります。
- **買い物客向けの API は最初からオン、管理APIはオフです。** 必要になったらサイトオーナーがオンにします。

## 準備
1. **動作中の S-Cart Rust のサイト。** ここでのドメインは例として `shop.example.com` を使います。ご自分のドメインに置き換えてください。
2. ショップに登録済みの**顧客アカウント**と、**管理者アカウント**。
3. **`curl` コマンド。** macOS、Linux、Windows 10 以降には最初から入っています。Windows では Git Bash または WSL を使ってください。コマンドプロンプトは引用符の扱いが異なります。

> 💡 **ヒント:** `-H "…"` の行は**ヘッダー**（リクエストに添える情報）、`-d '…'` は送る**内容**です。行末の `\` は、読みやすいように改行しているだけです。

## ステップ 1：ログインせずに商品を見る
1. 次のコマンドを実行します。

   ```bash
   curl "https://shop.example.com/api/v2/front/product/list" \
     -H "Accept: application/json"
   ```

2. 成功すると、`{"data":[` で始まる JSON が表示されます。商品の一覧と、`meta`（現在のページ、総数）、`links`（次のページのアドレス）です。
3. サイトのバージョンと、使える言語を確認します。

   ```bash
   curl "https://shop.example.com/api/v2/front/meta" \
     -H "Accept: application/json"
   ```

## ステップ 2：顧客としてログインし、注文を見る
1. 顧客のメールアドレスとパスワードを送ります。

   ```bash
   curl -X POST "https://shop.example.com/api/v2/front/login" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"email": "customer@example.com", "password": "customer-password"}'
   ```

2. 応答に `"access_token": "…"` があります。これが**トークン**で、7 日間使えます。この値をコピーします。
3. `<token>` をコピーした値に置き換えて、注文を見ます。

   ```bash
   curl "https://shop.example.com/api/v2/front/member/order/list" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <token>"
   ```

4. **この顧客自身の注文だけ**が表示されます。まだ購入していなければ、`data` は空のリストです。

## ステップ 3：管理者としてログインし、ショップの注文を見る
新しいサイトでは管理APIはオフです。管理者のパスワードでログインできる場所が 1 つ増えるためです。必要なアプリがあるときだけオンにしてください。

1. 管理画面で **API管理**を開き、「**管理API (core)**」をオンにします。
2. メールアドレスではなく**ユーザー名**でログインします。

   ```bash
   curl -X POST "https://shop.example.com/api/v2/core/login" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"username": "admin", "password": "admin-password"}'
   ```

3. `access_token` をコピーして、ショップの注文を見ます。

   ```bash
   curl "https://shop.example.com/api/v2/core/order/list" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <admin-token>"
   ```

4. 終わったらログアウトします。トークンはすぐに使えなくなります。

   ```bash
   curl -X POST "https://shop.example.com/api/v2/core/logout" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <admin-token>"
   ```

> ℹ️ **情報:** `403` と `"code": "forbidden"` が返った場合、そのアカウントは**注文**の画面を開けません。API で見られるのは、画面で見られるものだけです。

## ステップ 4：API 全体を Postman に読み込む
[openapi.json](./openapi.json) には、すべてのアドレス、パラメーター、応答が書かれています。ツールに読み込めば、コマンドを打たずにクリックで試せます。

1. [openapi.json](./openapi.json) をパソコンにダウンロードします。
2. パソコンにインストールした **Postman** または **Insomnia** で **Import** を選び、ダウンロードしたファイルを指定します。
3. 変数 `domain` にご自分のドメインを設定します。
4. ログインが必要なアドレスでは、認証方式に **Bearer Token** を選び、トークンを貼り付けます。

> ⚠️ **注意:** トークンは、パソコンにインストールしたツールにだけ貼り付けてください。Web ページには貼り付けないでください。管理者のトークンは特に危険です。

試すより読みたい方は、[API リファレンス：ストアフロント](./api-reference-front_ja.md)と [API リファレンス：管理](./api-reference-admin_ja.md)をご覧ください。

## 条件と制約（操作の前に確認）
- **顧客のトークンと管理者のトークンは別のものです。** 顧客のトークンで `api/v2/core` は呼び出せず、逆もできません。片方が漏れても、もう片方は開きません。
- **トークンには期限があります。** 既定では 7 日です。`"with_refresh": true` を付けてログインした場合は 60 分で、新しいトークンをもらうためのリフレッシュトークンも返ります。
- **パスワードを変えると、それまでのトークンはすべて無効になります。** 古いパスワードを知った人を締め出すためです。
- **何度もパスワードを間違えると、しばらくログインできません**（`429`）。総当たりを防ぐためです。

## よくある質問（Q&A）
**Q1: API を使うのに料金や登録は必要ですか？**

→ いいえ。API は S-Cart Rust に最初から含まれています。

**Q2: ブラウザーから呼び出すと CORS エラーになります。**

→ [トラブルシューティング](./api-troubleshooting_ja.md#症状から調べる)をご覧ください。

**Q3: 買い物アプリを作ります。次はどのページを読めばよいですか？**

→ [API でのカートと注文](./api-order_ja.md)です。倉庫や会計のソフトとつなぐ場合は[ERP との同期](./api-sync_ja.md)をお読みください。

**Q4: 自分のアプリだけが API を呼び出せるようにしたいです。**

→ **API接続によるセキュリティ**をオンにします。[基本の考え方](./api-concepts_ja.md#アプリごとの鍵api接続)をご覧ください。

---

<sub>📅 **最終更新:** 2027-01-01 · ✍️ **作成者 (Author):** GP247</sub>
