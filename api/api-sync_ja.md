> 🌐 **言語:** [🇻🇳 Tiếng Việt](./api-sync_vi.md) · [🇬🇧 English](./api-sync.md) · 🇯🇵 日本語（現在）

# ERP、倉庫ソフト、CRM との同期

## はじめに
S-Cart Rust を会計、倉庫、顧客管理のソフトとつなぐ方法を説明します。全件をダウンロードせずに変更分だけを取得し、新しい注文をすぐに知り、注文ステータス、価格、在庫をサイトに書き戻します。[クイックスタート](./api-quickstart_ja.md)のとおりに管理APIへログインできる、連携の開発者向けです。

## ひと目でわかる

```mermaid
flowchart LR
    S["S-Cart"] -->|"updated_since<br/>イベントログ<br/>Webhook"| E["ERP"]
    E -->|"注文ステータス<br/>価格、在庫"| S
```

| 読み取り方 | 使う場面 | 利点 |
| --- | --- | --- |
| **`updated_since`** | 最初の同期、定期的な照合 | 設定不要で、変更を見落としません |
| **イベントログ** | 常に変更を追いかける | 削除も含め、すべての変更が順番にわかります |
| **Webhook** | すぐに知りたい | S-Cart から ERP に知らせます |

## 準備
1. **API管理**の画面で、「**管理API (core)**」と「**同期用イベントログ（ERP）**」をオンにします。
2. **ERP 専用の管理者アカウント**を作り、注文、商品、顧客の画面のうち必要な権限だけを与えます。
3. `"with_refresh": true` を付けてログインします。ERP が自分でトークンを更新できるので、呼び出しのたびにパスワードを使う必要がありません。

> ⚠️ **注意:** イベントログは、最初の同期の**前に**オンにしてください。オフの間の変更は、後から記録されることはありません。

## 変更分を取得する（`updated_since`）
`api/v2/core` の `product`、`category`、`brand`、`supplier`、`customer`、`order`、`banner`、`page` の一覧で使えます。

```bash
curl -G "https://shop.example.com/api/v2/core/product/list" \
  --data-urlencode "updated_since=2026-12-31T08:00:00Z" \
  --data-urlencode "page[size]=100" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

1. 受け取ったレコードを、`id` で照合して保存します。
2. `meta.has_more` が `true` なら、`links.next` のアドレスを呼び出します。
3. 最後のページまで読んだら、次回のために `meta.sync_until` を保存します。
4. 次回は、`sync_until` から **5 秒引いた**時刻を `updated_since` に指定し、重複は `id` でまとめます。

- タイムゾーンのない時刻は UTC として扱います。
- 数秒以内に変更されたレコードは、次回の読み取りで返します。保存中の変更を見落とさないためです。
- **削除された**レコードはここには出ません。イベントログで確認してください。

## イベントログを読む（`events`）

```bash
curl -G "https://shop.example.com/api/v2/core/events" \
  --data-urlencode "after=1520" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

1. 初回は `after` を付けません。残っている最も古いイベントから始まります。
2. **ページ全体**を処理してから、`meta.next_after` を保存します。
3. 次回は、保存した値を `after` に指定します。ページが空でも保存してください。
4. ERP 自身が起こしたイベントは飛ばします。`source` が `api` で、`actor.id` が ERP のアカウントのものです。

| イベントの種類 | いつ | 開ける必要がある画面 |
| --- | --- | --- |
| `order.created` | 新しい注文 | 注文 |
| `order.status_changed` | 注文ステータスまたは配送ステータスの変更 | 注文 |
| `order.payment_status_changed` | 入金、返金 | 注文 |
| `stock.changed` | 在庫の変更 | 商品 |
| `product.updated`、`product.deleted` | 商品の変更、削除 | 商品 |
| `customer.created`、`customer.updated` | 新しい顧客、顧客情報の変更 | 顧客 |

イベントには、名前、住所、メールアドレスは含まれません。詳しい情報が必要なときは、詳細のアドレスでレコードを読んでください。

> ℹ️ **情報:** ログは 30 日間残ります。それより長く止まっていた ERP には `410 cursor_expired` が返ります。足りない分を `updated_since` で取得し、`after` なしでログを読み直してください。

## Webhook ですぐに知る
**API管理**の画面のこの部分は、`administrator` ロールを持つ管理者にだけ表示されます。

1. **Webhookを追加**を押し、受信するアドレス（`https` で、インターネットに公開されているもの）を入力し、イベントの種類を選びます。
2. **署名の鍵はすぐにコピーしてください。** 表示は一度だけです。
3. ERP は `POST` を受け取ります。内容はイベントログの 1 件と同じで、3 つのヘッダーが付きます。

   | ヘッダー | 内容 |
   | --- | --- |
   | `X-GP247-Event-Id` | イベントの番号。重複を捨てるために使います |
   | `X-GP247-Event-Type` | イベントの種類 |
   | `X-GP247-Signature` | `t=<unix 時刻>,v1=<署名>` |

4. **内容を信用する前に、署名を確認します。** 署名は `<t>.<受け取ったままの内容>` の HMAC-SHA256 で、`t` のずれは 5 分以内でなければなりません。Node.js の例です。

   ```js
   import { createHmac, timingSafeEqual } from 'node:crypto';

   export function isFromShop(header, rawBody, secret) {
       const parts = Object.fromEntries((header ?? '').split(',').map((part) => part.split('=')));
       if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false;
       const expected = Buffer.from(createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex'));
       const received = Buffer.from(parts.v1 ?? '');
       return expected.length === received.length && timingSafeEqual(expected, received);
   }
   ```

5. すばやく `2xx` を返します。先に保存し、処理は後で行ってください。

送信に失敗すると、S-Cart は 1 分、5 分、30 分、2 時間、12 時間後に再送します。50 回続けて失敗すると、Webhook は自動でオフになります。同じ通知が二度届いたり、順番が前後したりすることがあるので、取りこぼしを補うために**イベントログも定期的に読んでください**。

## サイトに書き戻す

| 作業 | 呼び出し | 送る内容 |
| --- | --- | --- |
| 注文ステータスの変更 | `POST order/{id}/status` | `{"status": 2}` |
| 配送、追跡番号 | `POST order/{id}/shipping` | `{"shipping_status": 2, "tracking_number": "VN123"}` |
| 内部メモ | `POST order/{id}/notes` | `{"content": "…"}` |
| 価格、原価、販売のオンとオフ | `PATCH product/{id}` | `{"price": 199000, "status": 1}` |
| 入庫、出庫 | `POST product/{id}/stock` | `{"delta": 20}` または `{"delta": -3}` |
| 複数の商品を一度に | `POST stock/batch` | `{"items": [{"sku": "A", "delta": 5}]}`、最大 100 行 |
| 顧客のロック、解除 | `PATCH customer/{id}` | `{"status": 0}` |

API でのステータス変更は、注文の画面での操作と同じ結果になります。取り消せば商品は在庫に戻り、履歴には誰が変更したかが残ります。

### 二重に書き込まずに送り直す
書き込み**ごとに**、新しい値の `Idempotency-Key` ヘッダーを送ります。通信が切れたら、同じ鍵で同じリクエストをもう一度送ってください。

```bash
curl -X POST "https://shop.example.com/api/v2/core/stock/batch" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -H "Idempotency-Key: goods-receipt-000123" \
  -d '{"items": [{"sku": "TSHIRT-01", "delta": 20}, {"sku": "TSHIRT-02", "delta": -3}]}'
```

- すでに処理済みなら、`Idempotent-Replayed: true` ヘッダー付きで前回の応答が返り、在庫は変わりません。
- 鍵は 24 時間記憶されます。在庫の呼び出しでは鍵が**必須**です。ほかの呼び出しでも付けることをおすすめします。

> 💡 **ヒント:** 日々の入出庫には `delta`（差分）を使ってください。同時に入った注文の分が失われません。`set`（在庫の上書き）は棚卸しの後だけに使い、`administrator` ロールが必要です。

## 条件と制約（操作の前に確認）
- **API での出庫で、在庫が 0 を下回ることはありません。** 在庫を超えた販売を許可しているショップでも同じです。数字のずれに早く気付くためです。
- **セット商品には独自の在庫がありません。** 構成する商品から計算されます。商品グループには在庫も価格もありません。
- **支払いステータスは書き込めません。** 受け取った金額から決まります。
- **価格は、実施中の特別価格より高くなければなりません。**
- **未知の項目は、黙って無視せずに拒否します。** 書き込めないものを送っていると、ERP が気付けるようにするためです。
- **書き込みは、アカウントごとに 1 分間 300 回までです。** `stock/batch` は 1 回と数えます。

## よくある質問（Q&A）
**Q1: まずどの方法から始めればよいですか？**

→ ほとんどのショップでは、5 分ごとの `updated_since` で十分です。新しい注文をすぐに知りたい場合は Webhook を追加してください。

**Q2: `stock/batch` の 1 行が失敗したら、ほかの行は処理されますか？**

→ はい。行ごとの結果が `results` に入ります。ただし、リスト自体の書き方が間違っている場合（項目の不足、型の違い）は、どの行も処理されません。

**Q3: 新しく作った商品はログに出ますか？**

→ 「商品の作成」というイベントはありません。新しい商品は、`updated_since` を付けた `product/list` で取得できます。

**Q4: Webhook が送られてきません。**

→ イベントログがオンになっているか確認し、Webhook の**最近の送信**でエラーを見てください。バックグラウンドの処理が動いていないときは、**システムアラート**の画面に表示されます。

---

<sub>📅 **最終更新:** 2027-01-01 · ✍️ **作成者 (Author):** GP247</sub>
