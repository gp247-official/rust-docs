> 🌐 **言語:** [🇻🇳 Tiếng Việt](./README_vi.md) · [🇬🇧 English](./README.md) · 🇯🇵 日本語（現在）

# S-Cart Rust ドキュメント（rust-docs）

## はじめに
S-Cart Rust は、GP247 と Laravel for Rust で構築された無料のオープンソース EC ソフトウェアです。このページは、ショップオーナーと開発者向けドキュメントの**目次**です。

## ドキュメント一覧

### 拡張

| ドキュメント | 概要 | 最終更新 |
| --- | --- | --- |
| [拡張機能を自作する](./extension/extension-introduction_ja.md) | まずはここから：4 種類の拡張機能、用途別の選び方、それぞれの制限 | 2026-12-30 |
| [鍵の作成とパッケージの署名](./extension/sign-package_ja.md) | 鍵を作り、信頼済みに登録し、署名して圧縮する。鍵の紛失・漏えい時の対応 | 2026-12-30 |
| [宣言型プラグインを作る](./extension/create-plugin_ja.md) | お知らせ、ブロック、画像、設定画面。空のフォルダーからお客様に見えるまで | 2026-12-30 |
| [ストアフロントのテーマを作る](./extension/create-template_ja.md) | レイアウト、トップページ、CSS、色の設定。作らないページは標準のページを使用 | 2026-12-30 |
| [外部サービスを作る](./extension/create-service-plugin_ja.md) | 配送会社や決済サービスとの連携：署名、Webhook、すぐに動くサンプル | 2026-12-30 |
| [Rust でプラグインを書く](./extension/create-rust-plugin_ja.md) | S-Cart にコードを追加してビルドし、更新後も変更を保つ | 2026-12-29 |
| [拡張機能のインストール・更新・削除](./extension/install-extension_ja.md) | インストール、権限の承認、前のバージョンへの復帰。拒否されたときのエラー一覧 | 2026-12-30 |

### ほかのソフトとの連携

| ドキュメント | 概要 | 最終更新 |
| --- | --- | --- |
| [API：クイックスタート](./api/api-quickstart_ja.md) | 最初の 3 つの呼び出し：商品、顧客の注文、ショップの注文 | 2027-01-01 |
| [API：基本の考え方](./api/api-concepts_ja.md) | 2 つのグループ、スイッチ、アプリごとの鍵、トークンの権限 | 2027-01-01 |
| [API：カートと注文](./api/api-order_ja.md) | 買い物アプリを作る：カート、配送、支払い、二重にならない注文 | 2027-01-01 |
| [API：ERP との同期](./api/api-sync_ja.md) | 変更の取得、Webhook の受信、注文ステータス・価格・在庫の書き込み | 2027-01-01 |
| [API：トラブルシューティング](./api/api-troubleshooting_ja.md) | 症状とエラーコードから調べる | 2027-01-01 |
| [API リファレンス：ストアフロント](./api/api-reference-front_ja.md) | 買い物客向けの全アドレスと例 | 2027-01-01 |
| [API リファレンス：管理](./api/api-reference-admin_ja.md) | 管理ソフト向けの全アドレスと例 | 2027-01-01 |
| [AI エージェントにショップの仕事を任せる（MCP）](./mcp/mcp-quickstart_ja.md) | MCP をオンにし、トークンを作り、Claude、Cursor、VS Code をつなぐ | 2027-01-01 |
| [MCP のツール](./mcp/mcp-tools_ja.md) | エージェントが見られるもの・変えられるもの、内容を見てから同意する手順 | 2027-01-01 |

### サンプルパッケージ

| サンプル | 学べること |
| --- | --- |
| [notice-plugin](./examples/notice-plugin/) | 宣言型プラグイン |
| [simple-template](./examples/simple-template/) | テーマ |
| [shipping-service](./examples/shipping-service/) | 外部サービス（Node.js） |

---

<sub>📅 **最終更新:** 2027-01-01 · ✍️ **作成者 (Author):** GP247</sub>
