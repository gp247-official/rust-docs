> 🌐 **言語:** [🇻🇳 Tiếng Việt](./create-service-plugin_vi.md) · [🇬🇧 English](./create-service-plugin.md) · 🇯🇵 日本語（現在）

# 外部サービスを作る：配送と決済

## はじめに
外部サービスは、S-Cart Rust が送料を問い合わせたり、支払いページを開いたりするために呼び出す、あなたの Web サーバーです。このページは開発者向けで、言語は問いません。
読み終えると、サンプルサービスを動かし、双方が署名で相手を確かめる仕組みと、サービスが故障したときの S-Cart の動きがわかります。

## ひと目でわかる

```mermaid
sequenceDiagram
    participant K as お客様
    participant S as S-Cart
    participant D as サービス
    K->>S: 配送方法の選択へ進む
    S->>D: 送料を問い合わせ（署名付き）
    D-->>S: 送料（署名付き）
    S-->>K: 選べる送料を表示
    D->>S: Webhook：配送中
    S-->>D: 202 受信済み
```

- **双方が 1 つの秘密の鍵を共有します。** すべてのリクエストと応答に、その鍵で署名します。
- **サービスが故障しても、ショップは止まりません**：その方法が一時的に非表示になり、ほかの方法はそのまま使えます。
- **サンプルサービスはすぐに動きます**：[examples/shipping-service](../examples/shipping-service/)。Node.js で書かれ、ライブラリは不要です。

## このページの内容
- [サービスが応答すべき内容](#サービスが応答すべき内容)
- [サンプルサービスを試す](#サンプルサービスを試す)
- [署名の方法](#署名の方法) — 自分で確かめるための数値付き
- [送料の問い合わせと正しい応答](#送料の問い合わせと正しい応答)
- [Webhook](#webhookサービスからショップへの通知) — サービスからショップへの通知
- [故障、バージョン変更、鍵の変更](#故障バージョン変更鍵の変更)

## サービスが応答すべき内容

| アドレス | 呼び出されるとき | 応答 |
|---|---|---|
| `GET /manifest` | 登録時と再読み込み時 | サービスの説明ファイル（後述） |
| `GET /health` | 1 分ごと | `{"status": "ok", "version": "1.0.0"}`。`version` はマニフェストと同じ値 |
| `POST /shipping/rates` | お客様が配送方法の選択に進んだとき | 送料の一覧 |
| `POST /payment/collect` | お客様がこのサービスでの支払いを選んだとき | 支払いページのアドレス |

すべてのアドレス、フィールド、制限時間は、2 つの OpenAPI 仕様に書かれています。本番用のサービスを書く前に読んでください。

- [配送：shipping_v1](./service-contracts/shipping_v1.openapi.yaml) — 送料、送り状の作成、ラベル印刷、追跡、取り消し
- [決済：payment_v1](./service-contracts/payment_v1.openapi.yaml) — 支払いの開始、返金

サンプルサービスのマニフェスト：

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "service",
    "configGroup": "Plugins",
    "configKey": "WeightRates",
    "configCode": "Shipping",
    "name": "Delivery by weight",
    "version": "1.0.0",
    "auth": "Your name",
    "storeScope": "store",
    "permissions": ["service.webhook"],
    "capabilities": [{ "name": "shipping", "version": 1, "features": ["webhook"] }]
}
```

- **`capabilities`** — サービスの役割：`shipping` または `payment`、`version` は `1`。それ以外を宣言すると拒否されます（`capability_unknown`）。`features` には、すでに動く機能だけを書きます。管理画面には、その機能の
  ボタンだけが表示されます。
- **`permissions`** — サービスからショップを呼び出す場合は `service.webhook` と書きます。呼び出さない場合は空のままにします。
- **`name`** — 決済では、これがチェックアウトでお客様に見える名前です。わかりやすい名前にしてください。
- **`configKey`** — [共通の名前の付け方](./extension-introduction_ja.md#拡張機能の名前の付け方)に従います。登録後は変更できません。

## サンプルサービスを試す

Docker でインストールしたテストサイトの隣で、そのサイトの内部ネットワークを使ってサービスを動かします。

1. サイトの `deploy/docker` フォルダーに移動し、共有キーを作ります。

   ```sh
   export SERVICE_SECRET=$(openssl rand -hex 32)
   ```

2. サービスを起動します。`~/rust-docs` はこのドキュメントを置いた場所に、`scart-prod` は `docker compose ls` の 1 列目に表示される名前に置き換えます。

   ```sh
   docker run --detach --name rates --network scart-prod_back \
     --env SERVICE_SECRET --env HOST=0.0.0.0 \
     --volume ~/rust-docs/examples/shipping-service:/app:ro --workdir /app \
     node:24-slim node server.mjs
   docker logs rates
   ```

   結果：`listening on 0.0.0.0:9100`。

3. ショップに登録し、承認します。

   ```sh
   printf '%s\n' "$SERVICE_SECRET" | docker compose exec -T web \
     s-cart gp247:ext-service-add http://rates:9100 --stdin --allow-private-network --force
   docker compose exec web s-cart gp247:ext-approve plugin WeightRates
   docker compose exec web s-cart gp247:ext-service-check WeightRates
   ```

   結果：`WeightRates answers.`

4. ショップを開き、商品をカートに入れて配送方法の選択まで進むと、「Standard delivery」が増えています。表示されない場合は**配送**画面
   （`/gp247_admin/config/shipping`）を開き、配送が有効になっているか確認してください。

![チェックアウトの「配送方法」。サンプルサービスの Standard delivery（3.50 USD、お届け目安 2〜4 日）が、標準の配送方法の上に表示されている](./images/create-service-plugin-checkout_ja.png)

**管理画面で登録する**こともできます。

1. **拡張機能**を開き、**外部サービスを登録**で、サービス URL と共有キーを入力します。
2. ご自身のログイン用パスワードを入力します。このサービスはショップのデータを受け取るため、サイトが再度確認します。
3. サービスがサーバーの内部ネットワークで動く場合は、該当する欄にチェックを入れます。**登録**を押します。
4. 下の一覧にサービスが表示され、承認待ちの機能と権限が示されます。よく読んでから**承認して有効化**を押します。

![サービス URL、共有キー、ご自身のパスワードを入力した「外部サービスを登録」フォーム。下に内部ネットワークのチェック欄と「登録」ボタン](./images/create-service-plugin-register_ja.png)

パスワードを何度も間違えると、しばらく待つ必要があります。試せるのは 1 分に 6 回までです。

> ⚠️ **注意:** `--allow-private-network` と `http://` は、サーバーの内部ネットワークで動くサービス専用です。それ以外の場所にあるサービスには `https://` のアドレスが必要で、このオプションは使いません。

## 署名の方法

ショップからのリクエストには、必ず 4 つのヘッダーが付きます。

| ヘッダー | 内容 |
|---|---|
| `X-GP247-Service` | サービスの `configKey`。登録時は `pending-…` なので、鍵を選ぶのには使わないでください |
| `X-GP247-Timestamp` | 送信時刻（Unix 秒） |
| `X-GP247-Nonce` | 32 文字の 16 進数。リクエストごとに異なる値 |
| `X-GP247-Signature` | `v1=` と、小文字の 16 進数の署名 |

署名は、次の 6 行を改行でつないだ文字列に対する、共有キーを使った HMAC-SHA256 です。

```text
v1
<メソッド：GET、POST など>
<パス。クエリがあれば ?query も含む>
<timestamp>
<nonce>
<本文の SHA-256（16 進数）。本文が空なら空文字列の SHA-256>
```

**リクエストを受け取ったとき**、サービスは次の順に処理します。

1. 送信時刻のずれが 300 秒を超えていれば拒否します。
2. 署名を計算し直し、一定時間で比較する関数（`timingSafeEqual`、`hash_equals` など）で比べます。
3. 過去 10 分以内に見た nonce なら拒否します。

**応答するとき**も、サービスは同じ 6 行で署名します。違いは 3 つです。

- メソッドの行は、`RESPONSE` とステータスコードです。例：`RESPONSE 200`。
- nonce には**リクエストの nonce** を使い、新しく作りません。
- `X-GP247-Timestamp`、`X-GP247-Nonce`、`X-GP247-Signature` を付けて送ります。

署名のない応答や、署名の誤った応答は破棄され、失敗 1 回と数えられます。

完全なコード：[signature.mjs](../examples/shipping-service/signature.mjs)。

**自分で確かめるための数値。** 鍵 `example-shared-key-0123456789abcdef`、nonce `0123456789abcdef0123456789abcdef` の場合：

| | リクエスト | 応答 |
|---|---|---|
| メソッド、パス | `GET`、`/health` | `RESPONSE 200`、`/health` |
| Timestamp | `1767225600` | `1767225601` |
| 本文 | 空 | `{"status":"ok","version":"1.0.0"}` |
| 署名 | `v1=cec3b34d5a0a334bbd64df0a590a08bc1bd4b5162d99036acbd2304d830506ef` | `v1=595285b5a04bf02aab89a19b4d23b5ea22ee9d26d887e47207ece89a1c118052` |

> ⚠️ **注意:** サービスの手前にあるプロキシは、パスを変えてはいけません。`https://example.com/gp247` を登録した場合、署名はショップが呼び出すとおり `/gp247/manifest` に対して計算されます。

## 送料の問い合わせと正しい応答

ショップは `POST /shipping/rates` を送ります（空のフィールドは省略しています）。

```json
{
    "store_id": "1",
    "origin": { "country": "VN" },
    "destination": { "country": "VN", "province": "", "district": "", "ward": "", "postcode": "" },
    "items": [
        {
            "name": "Tea kettle",
            "qty": 4,
            "weight_grams": 500,
            "unit_value": { "amount": "30.00", "currency": "USD" },
            "sku": "KETTLE-1"
        }
    ],
    "declared_value": { "amount": "120", "currency": "USD" },
    "cod_amount": null
}
```

サンプルサービスの応答：

```json
{
    "rates": [
        {
            "service_code": "standard",
            "title": "Standard delivery",
            "amount": { "amount": "5.00", "currency": "USD" },
            "eta_min_days": 2,
            "eta_max_days": 4
        }
    ]
}
```

- **金額は数値ではなく文字列です**：`5.00` ではなく `"5.00"`。通貨は配送会社のもので、換算はショップが行います。
- **送料の問い合わせには、お客様の氏名、電話番号、番地が含まれません。** フィールドはありますが空です。空であることを理由に拒否しないでください。送り状を作るときには、すべて入ります。
- **配達できない地域の場合**は、HTTP エラーではなく、`"rates": []` と `errors` の項目を返します。
- **数秒以内に応答してください。** 送料の問い合わせの制限時間は、再試行を含めて 4.5 秒です。超えると、お客様にはこの方法が表示されません。

## Webhook：サービスからショップへの通知

サービスは `POST <ショップのアドレス>/ext/<configKey>/webhook` を呼び出します。署名はリクエストと同じ方法で、メソッドは `POST` です。本文は最大 1 MB です。

```json
{
    "capability": "shipping",
    "event": "tracking",
    "data": {
        "events": [
            {
                "tracking_number": "TRACK1",
                "status": "in_transit",
                "provider_status": "ON_THE_WAY",
                "occurred_at": 1767225600,
                "message": "Left the warehouse"
            }
        ]
    }
}
```

サンプルサービスでテスト送信します（パソコンに Node.js 22 以降が必要です）。

```sh
node ~/rust-docs/examples/shipping-service/send-webhook.mjs https://shop.example.com TRACK1
```

| ステータス | 意味 | 対応 |
|---|---|---|
| `202` | 受信済み。処理は後で行われます | 完了 |
| `401` | 署名がないか誤っている、時刻がずれている、nonce が使用済み | 鍵と時計を確認。再送時は新しい nonce を作る |
| `404` | サービスが存在しない、未承認、または `service.webhook` が未宣言 | 登録内容を確認 |
| `400`、`422` | 本文の形式が正しくない、または `capabilities` にない処理 | 本文を修正 |
| `429` | 送信が多すぎる（標準では 1 分に 120 件まで） | 1 分待って再送 |

同じイベントを再送しても問題ありません。重複はショップが取り除きます。ショップにない送り状は無視され、その場合も `202` が返ります。

## 故障、バージョン変更、鍵の変更

**故障したとき。** 3 回続けて失敗すると、ショップは呼び出しを止め、その方法を非表示にします。`/health` の確認は 1 分ごとに続き、一度正しく応答すれば、その方法が再び表示されます。
`gp247:doctor` では `extension_services` の行に表示されます。

**新しいバージョンを出すとき。** マニフェストの `version` を上げ、サービスを再起動してから、次を実行します。

```sh
docker compose exec web s-cart gp247:ext-service-refresh WeightRates
```

権限と `capabilities` が同じなら、新しいバージョンがすぐに使われます。変わった場合は承認し直す必要があり、その間は承認済みのバージョンが動き続けます。

**鍵を変えるとき。** 先にサービスで新しい鍵を使えるようにし、その直後にショップへ伝えます。管理画面では、**拡張機能**を開き、該当するサービスの行で**キーを変更**を押し、新しい鍵とご自身のログインパスワードを入力して、**保存**を押します。コマンドでも変更できます。

```sh
printf '%s\n' "$NEW_SECRET" | docker compose exec -T web \
  s-cart gp247:ext-service-secret WeightRates --stdin --force
```

ショップは、保存する前に新しい鍵を試します。サービスがまだその鍵を使っていない場合、コマンドは `service_bad_response` を表示し、古い鍵のままになります。2 つの操作の間は、この方法が一時的に
表示されないことがあるため、お客様の少ない時間に行ってください。

**アドレスを変えるとき。** 同じ鍵のまま新しいアドレスでサービスを動かしてから、サービスの行で**アドレスを変更**を押します。ショップは、保存する前に新しいアドレスを呼び出して確かめます。同じサービスが応答しない場合は、元のアドレスのままになります。

## 条件と制約（操作の前に確認）

- **共有キーは 32〜255 文字**です。空白やアクセント付きの文字は使えません。
- **鍵をコマンドラインに直接書かないでください**：ターミナルの履歴に残ります。上の例のように `--stdin` で渡します。
- **サービスのアドレスは `https://` に限ります。** ユーザー名を含めることや、リダイレクトはできません。内部ネットワークのアドレスは、登録時またはアドレスの変更時に許可しない限りブロックされます。
- **応答は最大 1 MB です。**
- **双方のサーバーの時計を正しく合わせてください。** 5 分を超えてずれると、すべてのリクエストが拒否されます。

## よくある質問（Q&A）

**Q1: 登録時に `service_bad_response` と表示されます。**

→ サービスは応答しましたが、署名が一致しません。多くの場合、双方の鍵が違うか、応答への署名を忘れています。「自分で確かめるための数値」の表で計算を試してください。

**Q2: 登録時に `service_address_blocked` と表示されます。**

→ アドレスが `http://` か、内部ネットワークを指しています。サービスを実際に内部ネットワークで動かしている場合は、`--allow-private-network` を付けます。

**Q3: サービスを複数のサーバーで動かします。nonce はどこに保存しますか？**

→ Redis など、共有の場所に保存します。サンプルはメモリに保存しているため、プロセスが 1 つの場合にだけ正しく動きます。

**Q4: サービスにお客様の情報を保存してもよいですか？**

→ 配送や照合に必要な分だけを保存し、終わったら削除してください。サービス内のデータの責任は、サービスの運営者にあります。

---

<sub>📅 **最終更新:** 2026-12-30 · ✍️ **作成者 (Author):** GP247</sub>
