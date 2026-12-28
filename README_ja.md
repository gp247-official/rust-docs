> 🌐 **言語:** [🇻🇳 Tiếng Việt](./README_vi.md) · [🇬🇧 English](./README.md) · 🇯🇵 日本語（現在）

# S-Cart Rust ドキュメント（rust-docs）

## はじめに
S-Cart Rust は、GP247 と Laravel for Rust で構築された無料のオープンソース EC ソフトウェアです。このページは、ショップオーナーと開発者向けドキュメントの**目次**です。

## ドキュメント一覧

### 拡張

| ドキュメント | 概要 | 最終更新 |
| --- | --- | --- |
| [拡張機能を自作する](./extension/extension-introduction_ja.md) | まずはここから：4 種類の拡張機能、用途別の選び方、それぞれの制限 | 2026-12-29 |
| [鍵の作成とパッケージの署名](./extension/sign-package_ja.md) | 鍵を作り、信頼済みに登録し、署名して圧縮する。鍵の紛失・漏えい時の対応 | 2026-12-29 |
| [宣言型プラグインを作る](./extension/create-plugin_ja.md) | お知らせ、ブロック、画像、設定画面。空のフォルダーからお客様に見えるまで | 2026-12-29 |
| [ストアフロントのテーマを作る](./extension/create-template_ja.md) | レイアウト、トップページ、CSS、色の設定。作らないページは標準のページを使用 | 2026-12-29 |
| [外部サービスを作る](./extension/create-service-plugin_ja.md) | 配送会社や決済サービスとの連携：署名、Webhook、すぐに動くサンプル | 2026-12-29 |
| [Rust でプラグインを書く](./extension/create-rust-plugin_ja.md) | S-Cart にコードを追加してビルドし、更新後も変更を保つ | 2026-12-29 |
| [拡張機能のインストール・更新・削除](./extension/install-extension_ja.md) | インストール、権限の承認、前のバージョンへの復帰。拒否されたときのエラー一覧 | 2026-12-29 |

### サンプルパッケージ

| サンプル | 学べること |
| --- | --- |
| [notice-plugin](./examples/notice-plugin/) | 宣言型プラグイン |
| [simple-template](./examples/simple-template/) | テーマ |
| [shipping-service](./examples/shipping-service/) | 外部サービス（Node.js） |

---

<sub>📅 **最終更新:** 2026-12-29 · ✍️ **作成者 (Author):** GP247</sub>
