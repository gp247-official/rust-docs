> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./README.md) · [🇯🇵 日本語](./README_ja.md)

# Tài liệu S-Cart Rust (rust-docs)

## Giới thiệu
S-Cart Rust là phần mềm bán hàng trực tuyến mã nguồn mở, miễn phí, xây dựng trên GP247 và Laravel for Rust. Trang này là **mục lục** của bộ tài liệu, dành cho chủ cửa hàng và
lập trình viên.

## Danh sách tài liệu

### Mở rộng

| Tài liệu | Mô tả ngắn | Cập nhật lần cuối |
| --- | --- | --- |
| [Tự làm tiện ích](./extension/extension-introduction_vi.md) | Bắt đầu từ đây: bốn loại tiện ích, loại nào cho việc nào, giới hạn của từng loại | 2026-12-30 |
| [Tạo khoá và ký gói](./extension/sign-package_vi.md) | Tạo khoá, khai khoá tin cậy, ký và nén gói; khi mất hoặc lộ khoá | 2026-12-30 |
| [Tạo plugin khai báo](./extension/create-plugin_vi.md) | Thông báo, khối nội dung, ảnh, màn cấu hình; từ thư mục trống tới lúc khách nhìn thấy | 2026-12-30 |
| [Tạo giao diện cửa hàng](./extension/create-template_vi.md) | Khung, trang chủ, CSS, tuỳ chọn màu; trang nào không làm thì dùng trang có sẵn | 2026-12-30 |
| [Tạo dịch vụ ngoài](./extension/create-service-plugin_vi.md) | Nối hãng giao hàng, cổng thanh toán: chữ ký, webhook, dịch vụ mẫu chạy được ngay | 2026-12-30 |
| [Viết plugin bằng Rust](./extension/create-rust-plugin_vi.md) | Thêm mã vào S-Cart, build, giữ thay đổi khi cập nhật | 2026-12-29 |
| [Cài, cập nhật và gỡ tiện ích](./extension/install-extension_vi.md) | Cài, duyệt quyền, quay lại bản trước; bảng tra lỗi khi gói bị từ chối | 2026-12-30 |

### Kết nối phần mềm khác

| Tài liệu | Mô tả ngắn | Cập nhật lần cuối |
| --- | --- | --- |
| [API: bắt đầu nhanh](./api/api-quickstart_vi.md) | Ba lần gọi API đầu tiên: xem sản phẩm, đơn của khách, đơn của cửa hàng | 2027-01-01 |
| [API: khái niệm cần biết](./api/api-concepts_vi.md) | Hai nhóm API, công tắc, khoá riêng cho ứng dụng, quyền của token | 2027-01-01 |
| [API: giỏ hàng và đặt đơn](./api/api-order_vi.md) | Làm app bán hàng: giỏ, giao hàng, thanh toán, đặt đơn một lần duy nhất | 2027-01-01 |
| [API: đồng bộ với ERP](./api/api-sync_vi.md) | Lấy thay đổi, nhận webhook, ghi trạng thái đơn, giá và tồn kho | 2027-01-01 |
| [API: xử lý sự cố](./api/api-troubleshooting_vi.md) | Tra theo triệu chứng và theo mã lỗi | 2027-01-01 |
| [Tra cứu API: cửa hàng](./api/api-reference-front_vi.md) | Mọi địa chỉ dành cho khách mua, kèm ví dụ | 2027-01-01 |
| [Tra cứu API: quản trị](./api/api-reference-admin_vi.md) | Mọi địa chỉ dành cho phần mềm quản lý, kèm ví dụ | 2027-01-01 |
| [Cho AI agent làm việc với cửa hàng (MCP)](./mcp/mcp-quickstart_vi.md) | Bật MCP, tạo token, nối Claude, Cursor, VS Code | 2027-01-01 |
| [Công cụ MCP](./mcp/mcp-tools_vi.md) | Agent xem và sửa được gì, xem trước rồi mới đồng ý | 2027-01-01 |

### Gói mẫu

| Mẫu | Dùng để học |
| --- | --- |
| [notice-plugin](./examples/notice-plugin/) | Plugin khai báo |
| [simple-template](./examples/simple-template/) | Giao diện |
| [shipping-service](./examples/shipping-service/) | Dịch vụ ngoài, Node.js |

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
