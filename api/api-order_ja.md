> 🌐 **言語:** [🇻🇳 Tiếng Việt](./api-order_vi.md) · [🇬🇧 English](./api-order.md) · 🇯🇵 日本語（現在）

# API でのカートと注文

## はじめに
買い物アプリや独自の Web サイトから、S-Cart Rust に注文を入れる方法を説明します。カートに商品を入れ、配送と支払いを選び、注文を確定し、入金を確認するまでです。[クイックスタート](./api-quickstart_ja.md)のとおりに API を呼び出せる開発者向けです。価格、税、送料、在庫はサーバーが計算し、顧客が Web サイトで買うときとまったく同じ結果になります。

## ひと目でわかる

```mermaid
flowchart LR
    A["カートに入れる"] --> B["住所"]
    B --> C["配送"]
    C --> D["支払い"]
    D --> E["合計を見る"]
    E --> F["注文を確定"]
    F --> G["入金を<br/>確認"]
```

- **API 経由の注文は、最初はオフです。** サイトオーナーが **API管理**の画面で「**API経由の注文（アプリ / ヘッドレス）**」をオンにします。
- **ログイン済みの顧客はトークンを送ります。** ゲストは、最初に商品を入れたときに受け取る `X-Cart-Token` を送ります。
- **注文ごとに `Idempotency-Key` を付けます。** 通信が途切れてアプリが送り直しても、注文は 1 件だけです。

## 誰のカートか
- **ログイン済みの顧客**のカートは、**どこでも 1 つ**です。アプリで入れた商品は Web サイトにも表示され、逆も同じです。
- **ゲスト**は、ショップがアカウントなしの購入を許可していれば利用できます。最初に商品を入れると、応答に `X-Cart-Token` ヘッダーが付きます。アプリはこれを保存し、以後の呼び出しで送ります。
- **ゲストがログインまたは登録するとき**は、`login` や `register` に `X-Cart-Token` を付けて送ると、それまでのカートがアカウントに統合されます。

## ステップ 1：カートに商品を入れる
1. 商品を追加します。属性（色、サイズなど）がある商品は、`options` ですべてのグループから選びます。

   ```bash
   curl -i -X POST "https://shop.example.com/api/v2/front/cart/items" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"product_id": "<product-id>", "qty": 2}'
   ```

2. 応答の `201` はカート全体です。ゲストは `x-cart-token` ヘッダーの値をコピーします。
3. カートをもう一度見ます。ログイン済みの顧客は、`X-Cart-Token` の行の代わりに `Authorization: Bearer <token>` を送ります。

   ```bash
   curl "https://shop.example.com/api/v2/front/cart" \
     -H "Accept: application/json" \
     -H "X-Cart-Token: <cart-token>"
   ```

数量の変更は `PATCH cart/items/{rowId}`、行の削除は `DELETE cart/items/{rowId}` です。`rowId` はカートの各行にあります。

## ステップ 2：住所、配送、支払い
送料は住所で決まるため、次の順に呼び出してください。

| 順番 | 呼び出し | 送るもの |
| --- | --- | --- |
| 1 | `PUT checkout/address` | 名前、電話番号、住所。または顧客の住所録の `address_id` |
| 2 | `GET checkout/shipping-methods` | なし。配送方法と料金が返ります |
| 3 | `PUT checkout/shipping-method` | 選んだ方法の `rate_id`。`required` が `false` なら不要です |
| 4 | `GET checkout/payment-methods` | なし。アプリで使える支払い方法が返ります |
| 5 | `PUT checkout/payment-method` | 選んだ方法の `key` |
| 6 | `GET checkout/totals` | なし。顧客に見せる金額の行が返ります |

> ⚠️ **注意:** 住所を変えると、選んでいた配送方法は取り消されます。選び直してください。

## ステップ 3：注文を確定する
1. この注文のために新しい鍵（UUID など）を作り、**送る前に保存します**。
2. 注文を送ります。

   ```bash
   curl -X POST "https://shop.example.com/api/v2/front/checkout/place" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -H "X-Cart-Token: <cart-token>" \
     -H "Idempotency-Key: 7d3c2f0e-5b1a-4a52-9c0e-1f2a3b4c5d6e" \
     -d '{}'
   ```

3. 応答を確認します。
   - **`201`**：注文が確定しました。`order.id` が注文番号です。
   - **`200`**：この鍵ではすでに注文済みです。返ってきたのはその注文です。
   - **`409` `price_changed`**：顧客が合計を見た後に価格が変わりました。新しい合計を見せてから、もう一度送ってください。
   - **`422`**：足りないものがあるか、注文できません。理由は `code` にあります。[トラブルシューティング](./api-troubleshooting_ja.md)をご覧ください。
4. ゲストには `access_token` も返ります。この注文の確認と取り消しに使うので、アプリに保存してください。

## ステップ 4：オンラインで支払う
`payment.type` が `hosted` の場合、顧客は決済サービスのページで支払います。

```mermaid
sequenceDiagram
    participant A as アプリ
    participant S as S-Cart
    participant G as 決済サービス
    A->>S: place (return_url)
    S-->>A: payment.url
    A->>G: payment.url をブラウザーで開く
    G-->>S: 結果を通知
    G-->>A: return_url に戻る
    A->>S: GET orders/{id}/payment
    S-->>A: 支払い済み / 未払い
```

1. サーバーの管理者が、アプリのアドレスを環境変数 `GP247_PAYMENT_RETURN_URLS` にカンマ区切りで登録します。例：`https://app.example.com/paid,myshop://checkout`
2. アプリは、登録済みアドレスの配下にある `return_url` を送り、`payment.url` をブラウザーで開きます。
3. 顧客が戻ってきたら、入金の有無を **S-Cart に問い合わせます**。アプリに戻ってきたことだけで判断しないでください。

   | 誰が | 呼び出し | ヘッダー |
   | --- | --- | --- |
   | ログイン済みの顧客 | `GET member/orders/{id}/payment` | `Authorization: Bearer <token>` |
   | ゲスト | `GET orders/{id}/payment` | `X-Order-Access: <access_token>` |

4. 支払い前に顧客がやめる場合は、同じアドレスの `/payment` を `/cancel` に変えて `POST` します。商品は在庫に戻ります。

> ℹ️ **情報:** 登録されていない `return_url` は無視され、顧客は Web サイトの結果ページで終わります。あなたのサイトを使って、顧客を見知らぬページに誘導されるのを防ぐためです。

## 条件と制約（操作の前に確認）
- **アプリで使える支払い方法だけが表示されます。** Web サイトでしか使えない方法は一覧にありません。
- **ショップが注文ページで captcha を使っている場合は、アプリも captcha を送る必要があります。** ロボットが API を抜け道にするのを防ぐためで、`checkout/place` の内容に含めます。項目名は `GET checkout` の `captcha.field` でわかります。`null` なら不要です。
- **ショップがメンテナンス中は、カートも注文も使えません**（`503`）。確定済みの注文の支払いはできます。
- **API にはまだクーポンがありません。** 商品の特別価格は反映されます。
- **カートとチェックアウトの呼び出しは、買い物客ごとに 1 分間 60 回まで、注文は 10 件までです。** 不具合のあるアプリが、ショップを不要な注文で埋めないようにするためです。
- **未払いの注文は、ショップが決めた時間の後に自動で取り消されます。** Web サイトの注文と同じです。
- **取り消せるのは、入金がなく、ショップがまだ処理を始めていない注文です。**

## よくある質問（Q&A）
**Q1: 注文を確定する瞬間に通信が切れました。どうすればよいですか？**

→ **同じ** `Idempotency-Key` で、まったく同じ内容をもう一度送ってください。注文済みならその注文が返り、まだなら確定します。

**Q2: 新しい鍵はいつ使いますか？**

→ 顧客が別の注文をするときです。住所や配送方法を変えて注文し直す場合も、新しい注文として扱います。

**Q3: カートに商品があるのに注文できません。**

→ `code` を確認してください。`403 api_checkout_disabled` は、サイトオーナーが API 経由の注文をオンにしていないという意味です。

**Q4: アプリで合計を計算してもよいですか？**

→ おすすめしません。必ず `checkout/totals` の金額を表示してください。顧客が見た金額とサーバーの計算が違うと、注文は拒否されます。

---

<sub>📅 **最終更新:** 2027-01-01 · ✍️ **作成者 (Author):** GP247</sub>
