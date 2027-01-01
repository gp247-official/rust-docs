> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./create-rust-plugin.md) · [🇯🇵 日本語](./create-rust-plugin_ja.md)

# Viết plugin bằng Rust

## Giới thiệu
Plugin viết bằng Rust được biên dịch cùng S-Cart Rust, nên làm được mọi thứ mà S-Cart làm được: bảng dữ liệu riêng, trang riêng, việc chạy nền, phương thức thanh toán. Đổi
lại, bạn phải tự build S-Cart mỗi lần cập nhật. Trang này dành cho người biết Rust; đọc xong, bạn thêm được một phương thức thanh toán và giữ được nó qua các lần cập nhật.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Viết crate<br/>trong<br/>extensions/"] --> B["Nối vào<br/>ứng dụng"] --> C["Cập nhật<br/>Cargo.lock"] --> D["Build<br/>image"] --> E["Bật trong<br/>trang quản trị"]
```

- **Cân nhắc trước.** Chỉ cần khối nội dung thì làm [plugin khai báo](./create-plugin_vi.md); chỉ cần nối hãng giao hàng hoặc cổng thanh toán thì làm
  [dịch vụ ngoài](./create-service-plugin_vi.md). Hai loại đó không phải build lại.
- **Plugin chạy với toàn quyền của S-Cart.** Plugin lỗi có thể làm hỏng cả cửa hàng. Đừng thêm mã của người bạn không tin.
- **Không cần ký gói.** Mã nằm trong chính bản S-Cart bạn build.
- **S-Cart Rust còn là bản beta**: các kiểu và hàm dưới đây có thể đổi giữa hai bản, khi đó bạn phải sửa plugin cho khớp.

## Bước 1 — Viết crate

Ví dụ này thêm phương thức "Pay at the store": khách đặt hàng trên web, tới cửa hàng lấy và trả tiền. Trong thư mục mã nguồn S-Cart, tạo
`extensions/pay-at-store/` với ba file.

`extensions/pay-at-store/Cargo.toml`:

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

`extensions/pay-at-store/gp247.json`:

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

`extensions/pay-at-store/src/lib.rs`:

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

| Phần | Ý nghĩa |
|---|---|
| `declare_bundled` | Cho plugin hiện ở màn **Tiện ích mở rộng**, có nút bật và tắt |
| `register_provider` | Đăng ký phương thức. Nhờ `owner`, phương thức chỉ hiện ở cửa hàng nào bật plugin |
| `settles_offline` | `true`: đơn hoàn tất ngay khi đặt, tiền thu sau |

## Bước 2 — Nối vào ứng dụng

Sửa đúng hai chỗ có sẵn:

1. `Cargo.toml` ở thư mục gốc, cuối danh sách trong `[dependencies]`:

   ```toml
   pay-at-store = { path = "extensions/pay-at-store" }
   ```

2. `src/app.rs`, trong `with_providers`, sau các plugin đi kèm:

   ```rust
   .add(pay_at_store::PayAtStoreServiceProvider)
   ```

## Bước 3 — Cập nhật `Cargo.lock`

Image được build với `--locked`, nên `Cargo.lock` phải biết crate mới trước. Máy có Rust thì chạy trong thư mục gốc:

```sh
cargo update --workspace
```

Máy chỉ có Docker:

```sh
docker run --rm --volume "$PWD:/src" --workdir /src rust:1.100.1-slim-bookworm \
  cargo update --workspace
```

Lệnh chỉ thêm crate của bạn, không nâng thư viện khác.

## Bước 4 — Build và bật

Site đang chạy bằng Docker thì dùng đúng lệnh cập nhật thường ngày. Nó build image mới, thử, rồi mới chuyển khách sang:

```sh
cd deploy/docker
sh site.sh upgrade
```

Sau đó mở **Tiện ích mở rộng** và bấm **Kích hoạt** ở dòng "Pay at the store", hoặc:

```sh
docker compose exec web s-cart gp247:ext-enable plugin PayAtStore
```

Mở cửa hàng, đặt thử một đơn: phương thức mới có ở bước thanh toán.

Khi đang viết, chạy S-Cart trên máy bạn sẽ nhanh hơn build image. Cách chạy nằm trong `docs/development_vi.md` của mã nguồn.

## Giữ thay đổi của bạn khi cập nhật S-Cart

Để thay đổi trong một nhánh Git riêng:

```sh
git switch -c my-shop
git add extensions/pay-at-store Cargo.toml Cargo.lock src/app.rs
git commit -m "Add pay at store"
```

Khi có bản mới:

```sh
git pull --no-rebase origin main
cd deploy/docker
sh site.sh upgrade
```

- **Xung đột ở `Cargo.lock`**: lấy bản của S-Cart, làm lại Bước 3, rồi hoàn tất lần gộp.

  ```sh
  git checkout --theirs Cargo.lock
  cargo update --workspace
  git add Cargo.lock
  git commit --no-edit
  ```

- **Build báo lỗi trong plugin của bạn**: bản mới đã đổi thứ plugin dùng. Cửa hàng vẫn chạy bản cũ, nên bạn có thời gian sửa.
- **Càng ít sửa file có sẵn càng ít xung đột.** Giữ mọi thứ trong `extensions/`, chỉ thêm một dòng ở mỗi file nêu trên.

Site cài không dùng Docker thì tự đóng gói bằng `sh deploy/systemd/bundle.sh` rồi cập nhật bằng gói đó.

## Đi tiếp

Mã của các plugin đi kèm là ví dụ tốt nhất, đều nằm trong `extensions/`:

| Plugin | Xem để biết cách |
|---|---|
| `cash-payment` | Thêm màn cấu hình và mục menu cho phương thức thanh toán |
| `shipping-standard` | Tính phí giao hàng |
| `product-rating` | Tạo bảng dữ liệu, trang quản trị, nội dung dưới sản phẩm |
| `google-captcha` | Thêm chữ theo ba ngôn ngữ, gọi dịch vụ bên ngoài |

S-Cart Rust xây dựng trên GP247 và Laravel for Rust; cách viết route, model, hàng đợi xem ở [tài liệu Laravel for Rust](https://laravel.com/rust/docs).

## Hỏi & Đáp (Q&A)

**Câu 1: Tôi có thể đưa plugin này cho người khác tải lên từ trang quản trị không?**

→ Không. Họ phải thêm mã nguồn của plugin vào S-Cart và tự build như bạn.

**Câu 2: Build trên máy chủ yếu được không?**

→ Build cần khoảng 4 GB RAM. Máy yếu thì build ở máy khác, chuyển image sang, rồi chạy `sh site.sh upgrade --image <tên image>`.

**Câu 3: Bỏ plugin thế nào?**

→ Tắt trong trang quản trị trước. Rồi xoá thư mục của nó cùng hai dòng đã thêm, làm lại Bước 3 và Bước 4. Bảng dữ liệu plugin đã tạo vẫn còn trong database.

**Câu 4: Lỡ bản build có lỗi thì sao?**

→ `sh site.sh rollback` đưa khách về bản trước trong khoảng một phút.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-29 · ✍️ **Tác giả (Author):** GP247</sub>
