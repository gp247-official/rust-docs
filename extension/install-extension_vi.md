> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./install-extension.md) · [🇯🇵 日本語](./install-extension_ja.md)

# Cài, cập nhật và gỡ tiện ích

## Giới thiệu
Trang này dành cho người quản lý site S-Cart Rust: cài giao diện và plugin, lên bản mới, quay lại bản cũ, gỡ bỏ. Cuối trang có bảng tra lỗi khi gói bị từ chối.

## Nhìn nhanh

```mermaid
stateDiagram-v2
    [*] --> ChoDuyet: Cài
    ChoDuyet --> DangChay: Duyệt
    DangChay --> DaTat: Tắt
    DaTat --> DangChay: Bật
    DaTat --> [*]: Gỡ
    ChoDuyet: Chờ duyệt
    DangChay: Đang chạy
    DaTat: Đã tắt
```

- **Có thể làm hết trong trang quản trị**, ở **Tiện ích mở rộng** (`/gp247_admin/extension`), hoặc bằng lệnh `gp247:ext-…`. Hai cách như nhau.
- **Cửa hàng vẫn mở** trong lúc cài, cập nhật, gỡ.
- **Gói bị từ chối thì không để lại gì**, bản đang chạy giữ nguyên.

Các lệnh dưới đây viết cho Docker, chạy trong `deploy/docker`. Cài không dùng Docker thì vào `/opt/s-cart/current` và thay `docker compose exec web s-cart` bằng
`sudo -u s-cart ./s-cart`.

## Cài

**Trong trang quản trị**

1. Lần đầu nhận gói của một người: thêm khoá công khai của họ ở **Khoá tin cậy**; site sẽ hỏi lại mật khẩu của bạn. Xem [Ký gói](./sign-package_vi.md#khai-khoá-là-tin-cậy-trên-site).
2. Ở **Tiện ích mở rộng**, chọn file `.zip` và bấm **Gửi file**.
3. Bấm **Xem xét**, đọc các quyền, rồi **Duyệt và kích hoạt** hoặc **Từ chối**.

![Ô Tải gói lên với file notice-plugin-1.0.0.zip đã chọn và nút Gửi file](./images/install-extension-upload_vi.png)

![Danh sách tiện ích: Shop notice đang chờ duyệt có nút Xem xét và Từ chối; các dòng dưới là tiện ích đang bật với nút Tắt, Quay về phiên bản trước, Gỡ bỏ](./images/install-extension-list_vi.png)

**Bằng lệnh**, với thư mục gói (hoặc file `.zip`) nằm ở `~/my-extensions`:

```sh
docker compose run --rm --no-deps --volume ~/my-extensions/notice-plugin:/package:ro \
  web gp247:ext-install /package
docker compose exec web s-cart gp247:ext-approve plugin ShopNotice
docker compose exec web s-cart gp247:ext-list
```

Trước khi hỏi xác nhận, `gp247:ext-approve` in ra các quyền, địa chỉ ngoài, và việc mà dịch vụ ngoài sẽ làm. Với giao diện, thay `plugin` bằng `template`. Lệnh cần xác nhận mà chạy từ script thì thêm `--force`; thêm `--json` để nhận kết quả dạng máy đọc được.

**Bật hay chưa sau khi duyệt?** Lần đầu duyệt thì bật luôn cho mọi cửa hàng. Riêng giao diện, cửa hàng chỉ đổi khi bạn chọn ở **Tuỳ chỉnh giao diện**.

## Bật, tắt

```sh
docker compose exec web s-cart gp247:ext-disable plugin ShopNotice
docker compose exec web s-cart gp247:ext-enable plugin ShopNotice
```

Có hiệu lực sau khoảng một giây. Thêm `--store <mã cửa hàng>` để đổi cho một cửa hàng, khi tiện ích khai `storeScope` là `store`.

## Cập nhật

Cài bản mới như cài lần đầu. Phiên bản phải lớn hơn bản đang chạy.

| Bản mới | Chuyện gì xảy ra |
|---|---|
| Quyền không đổi | Chạy ngay |
| Quyền có đổi | Chờ bạn duyệt. Bản cũ vẫn chạy tới lúc đó |
| Ký bằng khoá khác | Bị từ chối (`signer_changed`), kể cả khi khoá đó cũng tin cậy |

Cấu hình đã lưu được giữ qua các lần cập nhật.

## Quay lại bản trước

```sh
docker compose exec web s-cart gp247:ext-rollback plugin ShopNotice
```

Trong trang quản trị là nút **Quay về phiên bản trước**. Site giữ hai bản gần nhất của mỗi tiện ích, nên quay lại được một bản.

## Gỡ

```sh
docker compose exec web s-cart gp247:ext-uninstall plugin ShopNotice
```

Lệnh xoá file của tiện ích và **giữ cấu hình** của nó: cài lại là dùng tiếp được. Giao diện đang được cửa hàng dùng thì phải chọn giao diện khác trước. Tiện ích đi kèm S-Cart chỉ
tắt được, không gỡ được.

## Tiện ích và việc cập nhật, sao lưu S-Cart

- **Cập nhật S-Cart không xoá tiện ích đã cài.** Chúng nằm trong thư mục lưu trữ, tách khỏi chương trình.
- **Bản sao lưu phải gồm cả thư mục lưu trữ** (volume `storage`), không chỉ database. Có database mà thiếu file thì tiện ích hiện "Thiếu tệp": cài lại đúng gói đó, hoặc bấm **Bỏ đăng ký**.
- **Đừng sửa file của gói trên máy chủ.** `gp247:doctor` báo ở dòng `extension_integrity`. Sửa ở máy bạn, tăng `version`, ký lại, cài lại.

## Gói bị từ chối: nguyên nhân và cách sửa

**Chữ ký và khoá**

| Mã lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| `signature_untrusted` | Gói chưa ký, hoặc khoá chưa được thêm hay đã bị thu hồi | [Ký gói](./sign-package_vi.md), hoặc thêm khoá vào **Khoá tin cậy** |
| `signature_invalid` | File `checksums.json` hoặc `signature` bị sửa | Ký lại |
| `checksum_mismatch` | File bị sửa sau khi ký | Ký lại |
| `unlisted_file`, `missing_file` | Thêm hoặc xoá file sau khi ký | Ký lại |
| `signer_changed` | Bản mới ký bằng khoá khác bản đang chạy | Ký bằng khoá cũ; mất khoá cũ thì gỡ rồi cài lại |

**Cách đóng gói**

| Mã lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| `invalid_layout` | `.zip` bọc thêm một thư mục, hoặc file HTML, file ngôn ngữ viết sai. Thông báo nói rõ file nào | Nén nội dung thư mục, không nén cả thư mục; sửa file được nêu tên |
| `unsafe_entry` | Có file ẩn như `.DS_Store`, tên có dấu hoặc dấu cách, hoặc `.zip` tạo bằng `Compress-Archive` cũ | Xoá hoặc đổi tên file, nén bằng công cụ khác |
| `file_not_allowed` | Có loại file không được phép, ví dụ `README.md`, `.php` | Xoá file đó |
| `package_too_large` | Vượt giới hạn cỡ | Giảm ảnh; mỗi file tối đa 2 MB |

**File mô tả `gp247.json`**

| Mã lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| `invalid_manifest` | Thiếu khoá hoặc sai kiểu. `version` chỉ nhận số | Sửa theo thông báo |
| `platform_unsupported` | `platforms` không có `rust`: gói dành cho bản PHP | Tìm bản dành cho Rust |
| `tier_unsupported` | Loại tiện ích dành cho S-Cart mới hơn | Cập nhật S-Cart |
| `not_compatible` | `requireCore` không gồm bản đang chạy, hoặc thiếu tiện ích phải có trước | Xem phiên bản bằng `gp247:info`; cài tiện ích còn thiếu |
| `key_reserved` | `configKey` trùng tiện ích khác hoặc cấu hình của S-Cart | Đổi `configKey` |
| `permission_undeclared` | Dùng mà không khai quyền | Thêm quyền được nêu tên |
| `permission_out_of_tier` | Khai quyền mà loại này không có | Bỏ quyền đó |

**Phiên bản và trạng thái**

| Mã lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| `already_installed` | Đã có đúng phiên bản này | Tăng `version` |
| `downgrade_refused` | Phiên bản thấp hơn bản đang chạy | Dùng lệnh quay lại |
| `template_in_use` | Giao diện đang được một cửa hàng dùng | Chọn giao diện khác trước |

Lỗi của dịch vụ ngoài (`service_…`): xem [trang dịch vụ ngoài](./create-service-plugin_vi.md#hỏi--đáp-qa).

## Hỏi & Đáp (Q&A)

**Câu 1: Tôi nên cho phép quyền nào?**

→ Đọc quyền và hỏi: gói này có lý do gì để cần nó? Để ý nhất `storefront.scripts` (chạy JavaScript trên máy khách của bạn) và các địa chỉ ngoài. Không tin người làm gói thì đừng cài.

**Câu 2: Cài plugin rồi mà trang bán hàng không đổi.**

→ Plugin có khối thì phải đặt khối ở **Khối bố cục**. Giao diện thì phải chọn ở **Tuỳ chỉnh giao diện**.

**Câu 3: Có xoá hẳn cả cấu hình của plugin được không?**

→ Chưa có lệnh cho việc này. Cấu hình còn lại không ảnh hưởng gì tới cửa hàng.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-30 · ✍️ **Tác giả (Author):** GP247</sub>
