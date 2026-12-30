> 🌐 **言語:** [🇻🇳 Tiếng Việt](./install-extension_vi.md) · [🇬🇧 English](./install-extension.md) · 🇯🇵 日本語（現在）

# 拡張機能のインストール・更新・削除

## はじめに
このページは、S-Cart Rust のサイトを管理する方向けです。テーマやプラグインのインストール、新しいバージョンへの更新、前のバージョンへの復帰、削除を説明します。最後に、パッケージが拒否されたときのエラー一覧があります。

## ひと目でわかる

```mermaid
stateDiagram-v2
    [*] --> Waiting: インストール
    Waiting --> Running: 承認
    Running --> Off: 無効にする
    Off --> Running: 有効にする
    Off --> [*]: 削除
    Waiting: 承認待ち
    Running: 動作中
    Off: 無効
```

- **すべて管理画面でできます。** **拡張機能**（`/gp247_admin/extension`）の画面か、`gp247:ext-…` コマンドを使います。どちらも同じ結果です。
- **ショップは開いたままです。** インストール、更新、削除の間も営業できます。
- **拒否されたパッケージは何も残しません。** 動作中のバージョンもそのままです。

以下のコマンドは Docker 用で、`deploy/docker` で実行します。Docker を使わない場合は `/opt/s-cart/current` に移動し、`docker compose exec web s-cart` を
`sudo -u s-cart ./s-cart` に置き換えてください。

## インストール

**管理画面で行う場合**

1. ある作者のパッケージを初めて受け取ったら、**信頼済みの鍵**にその人の公開鍵を追加します。このとき、パスワードを再度確認されます。[署名のページ](./sign-package_ja.md#サイトで鍵を信頼済みに登録する)をご覧ください。
2. **拡張機能**で `.zip` ファイルを選び、**ファイルをインポート**を押します。
3. **確認**を押して権限を読み、**承認して有効化**または**却下**を選びます。

![notice-plugin-1.0.0.zip を選んだ「パッケージをアップロード」と「ファイルをインポート」ボタン](./images/install-extension-upload_ja.png)

![拡張機能の一覧。承認待ちの Shop notice に「確認」「却下」ボタン。その下は動作中の拡張機能で、「無効にする」「前のバージョンに戻す」「削除」ボタンがある](./images/install-extension-list_ja.png)

**コマンドで行う場合**（パッケージのフォルダーまたは `.zip` ファイルが `~/my-extensions` にあるとき）

```sh
docker compose run --rm --no-deps --volume ~/my-extensions/notice-plugin:/package:ro \
  web gp247:ext-install /package
docker compose exec web s-cart gp247:ext-approve plugin ShopNotice
docker compose exec web s-cart gp247:ext-list
```

`gp247:ext-approve` は、確認を求める前に、権限、外部のアドレス、外部サービスの役割を表示します。テーマの場合は `plugin` を `template` に置き換えます。確認を求めるコマンドをスクリプトから実行するときは `--force` を、
プログラムで読み取れる形式で出力するには `--json` を付けます。

**承認後は有効になりますか？** 初回の承認では、すべての店舗で同時に有効になります。ただしテーマの場合、**テーマのカスタマイズ**で選ぶまで、店舗の見た目は変わりません。

## 有効・無効の切り替え

```sh
docker compose exec web s-cart gp247:ext-disable plugin ShopNotice
docker compose exec web s-cart gp247:ext-enable plugin ShopNotice
```

約 1 秒で反映されます。拡張機能が `storeScope` を `store` と宣言している場合は、`--store <店舗 ID>` を付けると 1 店舗だけを切り替えられます。

## 更新

新しいバージョンも、初回と同じ方法でインストールします。バージョン番号は、動作中のものより大きくなければなりません。

| 新しいバージョン | 動作 |
|---|---|
| 権限が同じ | すぐに動く |
| 権限が変わった | 承認を待つ。それまでは古いバージョンが動く |
| 別の鍵で署名されている | 拒否される（`signer_changed`）。その鍵が信頼済みでも同じ |

保存済みの設定は、更新後も残ります。

## 前のバージョンに戻す

```sh
docker compose exec web s-cart gp247:ext-rollback plugin ShopNotice
```

管理画面では**前のバージョンに戻す**ボタンです。サイトは拡張機能ごとに直近 2 つのバージョンを保管しているため、1 つ前まで戻せます。

## 削除

```sh
docker compose exec web s-cart gp247:ext-uninstall plugin ShopNotice
```

拡張機能のファイルは削除されますが、**設定は残ります**。もう一度インストールすれば、続けて使えます。店舗が使用中のテーマは、先に別のテーマを選んでください。S-Cart に付属する拡張機能は、無効にすることはできますが、削除はできません。

## S-Cart の更新・バックアップと拡張機能

- **S-Cart を更新しても、インストール済みの拡張機能は消えません。** プログラムとは別の保存フォルダーにあります。
- **バックアップには、データベースだけでなく保存フォルダー（`storage` ボリューム）も含めてください。** データベースだけでファイルがないと「ファイルがありません」と表示されます。同じパッケージをインストールし直すか、
  **登録を削除**を押してください。
- **サーバー上でパッケージのファイルを編集しないでください。** `gp247:doctor` の `extension_integrity` の行に表示されます。手元で編集し、`version` を上げ、署名し直してからインストールします。

## パッケージが拒否されたとき：原因と対処

**署名と鍵**

| エラーコード | 原因 | 対処 |
|---|---|---|
| `signature_untrusted` | 署名がない、鍵が未登録、または失効済み | [署名する](./sign-package_ja.md)か、**信頼済みの鍵**に鍵を追加する |
| `signature_invalid` | `checksums.json` または `signature` が変更された | 署名し直す |
| `checksum_mismatch` | 署名後にファイルが変更された | 署名し直す |
| `unlisted_file`、`missing_file` | 署名後にファイルが追加または削除された | 署名し直す |
| `signer_changed` | 動作中のバージョンとは別の鍵で署名されている | 元の鍵で署名する。紛失した場合は、削除してからインストールし直す |

**パッケージの作り方**

| エラーコード | 原因 | 対処 |
|---|---|---|
| `invalid_layout` | `.zip` の中でフォルダーが一段多い、または HTML・言語ファイルの書き方が誤っている。メッセージにファイル名が表示される | フォルダーではなく中身を圧縮する。示されたファイルを直す |
| `unsafe_entry` | `.DS_Store` などの隠しファイルがある、名前に空白や全角文字がある、または古い `Compress-Archive` で作った `.zip` | ファイルを削除または改名し、別のツールで圧縮する |
| `file_not_allowed` | `README.md` や `.php` など、許可されていない種類のファイルがある | そのファイルを削除する |
| `package_too_large` | サイズの上限を超えている | 画像を小さくする。1 ファイルは最大 2 MB |

**説明ファイル `gp247.json`**

| エラーコード | 原因 | 対処 |
|---|---|---|
| `invalid_manifest` | キーがない、または型が違う。`version` に使えるのは数字だけ | メッセージに従って直す |
| `platform_unsupported` | `platforms` に `rust` がない（PHP 版用のパッケージ） | Rust 版用を探す |
| `tier_unsupported` | より新しい S-Cart 用の種類 | S-Cart を更新する |
| `not_compatible` | `requireCore` に動作中のバージョンが含まれない、または必要な拡張機能がない | `gp247:info` でバージョンを確認し、足りない拡張機能を入れる |
| `key_reserved` | `configKey` がほかの拡張機能や S-Cart の設定と重複している | `configKey` を変える |
| `permission_undeclared` | 権限を宣言せずに使っている | 示された権限を追加する |
| `permission_out_of_tier` | この種類では使えない権限を宣言している | その権限を外す |

**バージョンと状態**

| エラーコード | 原因 | 対処 |
|---|---|---|
| `already_installed` | 同じバージョンがすでにある | `version` を上げる |
| `downgrade_refused` | 動作中のものより低いバージョン | 前のバージョンに戻すコマンドを使う |
| `template_in_use` | 店舗がこのテーマを使用中 | 先に別のテーマを選ぶ |

外部サービスのエラー（`service_…`）は[外部サービスのページ](./create-service-plugin_ja.md#よくある質問qa)をご覧ください。

## よくある質問（Q&A）

**Q1: どの権限なら許可してよいですか？**

→ 権限を読み、「このパッケージにそれが必要な理由があるか」を考えてください。特に注意したいのは、`storefront.scripts`（お客様の端末で JavaScript を実行）と外部のアドレスです。作者を信頼できなければ、インストールしないでください。

**Q2: プラグインを入れましたが、ショップの表示が変わりません。**

→ ブロックのあるプラグインは、**レイアウトブロック**で配置が必要です。テーマは**テーマのカスタマイズ**で選びます。

**Q3: プラグインの設定も完全に削除できますか？**

→ そのためのコマンドは、まだありません。残った設定がショップに影響することはありません。

---

<sub>📅 **最終更新:** 2026-12-30 · ✍️ **作成者 (Author):** GP247</sub>
