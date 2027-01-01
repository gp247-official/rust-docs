> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./api-troubleshooting.md) · [🇯🇵 日本語](./api-troubleshooting_ja.md)

# Xử lý sự cố REST API

## Giới thiệu
Trang này giúp tìm nguyên nhân khi một lần gọi API không như mong đợi: tra theo **triệu chứng**, hoặc theo **mã lỗi** nằm ở `code` trong câu trả lời. Dành cho lập trình viên tích hợp và người hỗ trợ chủ site.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Câu trả lời lỗi"] --> B{"Là JSON?"}
    B -- "không" --> C["Sai địa chỉ,<br/>hoặc máy chủ trung gian"]
    B -- "có" --> D["Đọc code"]
    D --> E["Tra mục cùng tên<br/>bên dưới"]
```

- **Lỗi luôn có dạng** `{"error": 1, "msg": "…", "code": "…"}`. Lỗi dữ liệu có thêm `errors`, nêu từng trường.
- **Viết chương trình theo `code`**, đừng theo `msg`: câu chữ có thể đổi.
- **Mọi câu trả lời có header `X-Request-Id`.** Gửi kèm mã này khi nhờ hỗ trợ, người quản trị máy chủ tra được trong nhật ký.

## Tra theo triệu chứng

| Triệu chứng | Nguyên nhân thường gặp | Cách sửa |
| --- | --- | --- |
| Nhận trang **HTML** | Sai tên miền hoặc đường dẫn | Kiểm địa chỉ bắt đầu bằng `https://<tên-miền>/api/v2/` |
| `404` kèm `api_disabled` | Nhóm API đang tắt | Chủ site bật ở màn **Quản lý API** |
| `401` dù vừa đăng nhập | Thiếu chữ `Bearer ` trước token; dùng token khách cho `api/v2/core` hoặc ngược lại | Gửi `Authorization: Bearer <token>` đúng nhóm |
| `401` sau một thời gian chạy tốt | Token hết hạn, hoặc tài khoản vừa đổi mật khẩu | Gọi `refresh`, hoặc đăng nhập lại |
| Token chỉ sống 60 phút | Đăng nhập kèm `with_refresh` | Đúng thiết kế: dùng refresh token để xin token mới |
| `403` kèm `forbidden` | Tài khoản quản trị thiếu quyền trên màn tương ứng | Cấp quyền cho vai trò của tài khoản, có tác dụng ngay |
| Danh sách thiếu sản phẩm | Sản phẩm đang ẩn hoặc chưa duyệt | Kiểm trạng thái trên trang quản trị |
| Giá là `null` | Cửa hàng ẩn giá, hoặc chỉ hiện giá cho khách đăng nhập | Đăng nhập khách, hoặc đổi cấu hình cửa hàng |
| Nhận `304`, không có dữ liệu | App gửi `If-None-Match` và dữ liệu chưa đổi | Dùng bản đã lưu |
| Trình duyệt báo lỗi **CORS** | Máy chủ trung gian bỏ header CORS, hoặc app gửi kèm cookie | Gọi bằng token, không bật `credentials`; kiểm cấu hình máy chủ trung gian |
| `429` | Gọi quá nhanh | Chờ đúng số giây ở header `Retry-After` |

## Đăng nhập và quyền

### `unauthenticated`
(`401`) Thiếu token, token sai, hết hạn hoặc đã bị thu hồi. → Đăng nhập lại hoặc gọi `refresh`.

### `api_connection_invalid`
(`401`) Site chỉ nhận ứng dụng có khoá, mà header `apiconnection` / `apikey` thiếu hoặc sai. → Lấy cặp khoá từ chủ site, xem [Khoá riêng cho ứng dụng](./api-concepts_vi.md#khoá-riêng-cho-ứng-dụng-api-connection).

### `forbidden`
(`403`) Đã đăng nhập nhưng không có quyền. Ở `stock/batch`, mã này ở một dòng nghĩa là dùng `set` mà không có vai trò `administrator`. → Cấp quyền, hoặc dùng `delta`.

### `password_change_required`
(`403`) Quản trị viên phải đặt mật khẩu mới trước. → Đăng nhập trang quản trị bằng trình duyệt, đặt mật khẩu mới, rồi đăng nhập API lại.

### `login_required`
(`401`) Cửa hàng không cho khách vãng lai mua hàng. → Cho khách đăng nhập trước.

### `email_not_verified`
(`403`) Cửa hàng yêu cầu xác nhận email. Trước khi xác nhận, khách chỉ xem được hồ sơ, không sửa hồ sơ, sổ địa chỉ, xem đơn hay đặt đơn. → Khách bấm link trong thư; app gọi `POST member/email/verify` để gửi lại thư.

### `refresh_token_invalid`
(`401`) Refresh token sai, hết hạn hoặc đã đăng xuất. → Đăng nhập lại bằng mật khẩu.

### `refresh_token_reused`
(`401`) Refresh token đã dùng lại được gửi lần nữa. Đây là dấu hiệu bị lộ nên cả phiên bị đăng xuất. → Đăng nhập lại; sau mỗi lần `refresh`, lưu token mới trước khi làm việc khác.

### `refresh_in_progress`
(`409`) App gửi hai lệnh `refresh` gần như cùng lúc. → Dùng token nhận được từ lệnh kia.

## Lỗi chung

### `api_disabled`
(`404`) Chủ site đang tắt nhóm API này. → Bật ở màn **Quản lý API**.

### `not_found`
(`404`) Bản ghi không có, hoặc không phải của bạn. → Kiểm `id`.

### `validation_failed`
(`422`) Dữ liệu gửi lên sai. → Đọc `errors`, sửa đúng trường được nêu. Trường lạ cũng bị báo ở đây.

### `too_many_attempts`
(`429`) Gọi quá nhanh, hoặc đăng nhập sai nhiều lần. → Chờ theo `Retry-After`. Làm mới token quá 30 lần trong một giờ cũng báo mã này: chờ sang giờ sau, và giữ token đang dùng thay vì xin mới ở mỗi lần gọi.

### `method_not_allowed`
(`405`) Sai phương thức, ví dụ `GET` cho địa chỉ chỉ nhận `POST`. → Xem trang tra cứu.

### `http_error`
(mã khác) Lỗi HTTP không thuộc các mã ở đây. → Đọc `msg`; gửi `X-Request-Id` khi nhờ hỗ trợ.

### `server_error`
(`500`) Lỗi bên trong site. → Gửi `X-Request-Id` cho người quản trị máy chủ.

## Giỏ hàng và đặt đơn

### `api_checkout_disabled`
(`403`) Chủ site chưa cho đặt đơn qua API. → Bật **Đặt đơn qua API (app / headless)** ở màn **Quản lý API**.

### `store_maintenance`
(`503`) Chủ site đang đóng cửa hàng để bảo trì: không đăng nhập mới, không dùng giỏ, không đặt đơn được. → Báo khách quay lại sau. Đơn đã đặt vẫn xem và thanh toán được.

### `cart_empty`
(`422`) Giỏ không có gì để đặt. → Thêm hàng. Vừa đặt xong một đơn thì giỏ trống là đúng.

### `cart_conflict`
(`409`) Giỏ vừa đổi ở nơi khác, ví dụ khách đang mở website. → Đọc lại giỏ rồi thử lại.

### `cart_line_limit`
(`422`) Giỏ đã đủ số dòng tối đa. → Bỏ bớt dòng, hoặc đặt đơn trước.

### `product_not_for_sale`
(`422`) Sản phẩm không bán được: đang ẩn, hết hàng, hoặc là nhóm sản phẩm. → Bỏ khỏi giỏ.

### `product_unavailable`
(`422`) Một sản phẩm trong giỏ không còn bán. → Đọc lại giỏ, bỏ dòng có `purchasable` là `false`.

### `insufficient_stock`
(`422`) Kho không đủ số lượng. → Giảm số lượng.

### `invalid_quantity`
(`422`) Số lượng không hợp lệ, ví dụ số lẻ ở cửa hàng đếm số nguyên. → Sửa số lượng. Mã này cũng có ở một dòng của `stock/batch`.

### `minimum_not_met`
(`422`) Dưới số lượng mua tối thiểu; `minimums` cho biết mức của từng sản phẩm. → Tăng số lượng.

### `address_required`
(`422`) Chưa có địa chỉ. → Gọi `PUT checkout/address` trước.

### `shipping_method_required`
(`422`) Chưa chọn cách giao, hoặc lựa chọn cũ bị bỏ vì đổi địa chỉ. → Lấy lại danh sách và chọn.

### `shipping_unquotable`
(`422`) Không báo được giá giao cho địa chỉ này. → Chọn cách giao khác, hoặc sửa địa chỉ.

### `payment_method_required`
(`422`) Chưa chọn cách thanh toán. → Gọi `PUT checkout/payment-method`.

### `method_unavailable`
(`422`) Cách giao hoặc thanh toán đã chọn không còn dùng được. → Lấy lại danh sách và chọn lại.

### `price_changed`
(`409`) Giá đã đổi kể từ lúc khách xem tổng. → Cho khách xem tổng mới trong câu trả lời, rồi đặt lại.

### `order_not_cancellable`
(`409`) Đơn đã có tiền, đã được xử lý, hoặc không đặt qua app. → Khách liên hệ cửa hàng.

## Ghi dữ liệu và đồng bộ

### `idempotency_key_required`
(`400`) Thiếu header `Idempotency-Key`, hoặc khoá không phải 8 đến 255 ký tự in được. → Gửi một UUID.

### `idempotency_key_reused`
(`409`) Khoá này đã dùng cho một lệnh **khác**. → Tạo khoá mới cho mỗi lệnh; chỉ gửi lại khoá cũ cùng đúng nội dung cũ.

### `idempotency_in_progress`
(`409`) Lệnh đầu tiên với khoá này còn đang chạy. → Chờ một giây rồi gửi lại y nguyên.

### `stock_would_be_negative`
(`422`) Xuất nhiều hơn số đang có. → Kiểm lại số liệu hai bên; kho không đổi gì.

### `stock_managed_by_components`
(`422`) Đây là sản phẩm bộ. → Đổi tồn của từng sản phẩm thành phần.

### `group_has_no_stock`
(`422`) Đây là nhóm sản phẩm, chỉ liệt kê sản phẩm khác. → Đổi tồn của từng sản phẩm trong nhóm.

### `tracking_taken`
(`409`) Mã vận đơn đã gắn với đơn khác. → Kiểm lại mã.

### `admin.order.reopen_blocked_stock`
(`409`) Mở lại đơn đã huỷ nhưng kho không còn đủ hàng. → Nhập thêm hàng trước.

### `admin.shipment.order_locked`
(`409`) Đơn đã đóng nên không ghi mã vận đơn được. → Mở lại đơn nếu cần.

### `admin.shipment.active_exists`
(`409`) Đơn đang giao bằng một hãng đã nối với site. → Huỷ vận đơn của hãng trước.

### `event_log_disabled`
(`409`) Nhật ký sự kiện đang tắt. → Bật **Nhật ký sự kiện cho đồng bộ (ERP)** ở màn **Quản lý API**.

### `cursor_expired`
(`410`) Sự kiện sau vị trí bạn gửi đã bị dọn. → Lấy phần thiếu bằng `updated_since`, rồi đọc lại nhật ký không kèm `after`, xem [Đồng bộ với ERP](./api-sync_vi.md#đọc-nhật-ký-sự-kiện-events).

## Hỏi & Đáp (Q&A)
**Câu 1: Gặp mã không có ở trang này?**

→ Một tiện ích cài thêm có thể có mã riêng. Đọc `msg` và hỏi người làm tiện ích đó.

**Câu 2: Có nên tự gọi lại khi lỗi không?**

→ Với `429`, `409 idempotency_in_progress` và lỗi mạng thì có, sau khi chờ. Các lỗi `4xx` khác thì gọi lại cũng ra kết quả cũ.

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
