> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./api-quickstart.md) · [🇯🇵 日本語](./api-quickstart_ja.md)

# Bắt đầu nhanh với REST API

## Giới thiệu
Trang này đưa bạn từ một site S-Cart Rust vừa cài tới **ba lần gọi API thành công**: xem sản phẩm, đăng nhập khách và xem đơn của khách, đăng nhập quản trị và xem đơn của cửa hàng. Dành cho lập trình viên làm app di động, website khác hoặc phần mềm ERP, và chủ site muốn mở API cho đối tác. Không cần biết bên trong S-Cart: chỉ cần chép từng lệnh.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Xem sản phẩm<br/>không cần đăng nhập"] --> B["Đăng nhập khách<br/>xem đơn của mình"]
    B --> C["Bật API quản trị<br/>đăng nhập, xem đơn"]
    C --> D["Nạp openapi.json<br/>vào Postman"]
```

- **Mỗi yêu cầu là một địa chỉ** dạng `https://<tên-miền>/api/v2/...`; câu trả lời là JSON.
- **Đăng nhập để lấy token**, rồi gửi token ở header `Authorization: Bearer <token>`.
- **API cho khách mua bật sẵn. API quản trị tắt sẵn**: chủ site bật khi cần.

## Chuẩn bị
1. **Một site S-Cart Rust đang chạy.** Tên miền mẫu ở đây là `shop.example.com`, hãy thay bằng tên miền của bạn.
2. **Một tài khoản khách** đã đăng ký trên cửa hàng, và **một tài khoản quản trị**.
3. **Lệnh `curl`.** macOS, Linux và Windows 10 trở lên có sẵn. Trên Windows, hãy chạy trong Git Bash hoặc WSL vì cách đặt dấu nháy của Command Prompt khác.

> 💡 **Mẹo:** mỗi dòng `-H "…"` là một **header** (thông tin đi kèm), `-d '…'` là **nội dung** gửi lên, dấu `\` cuối dòng chỉ để xuống dòng cho dễ đọc.

## Bước 1: Xem sản phẩm, không cần đăng nhập
1. Chạy lệnh sau:

   ```bash
   curl "https://shop.example.com/api/v2/front/product/list" \
     -H "Accept: application/json"
   ```

2. Nếu thành công, bạn thấy JSON bắt đầu bằng `{"data":[`: danh sách sản phẩm, kèm `meta` (trang hiện tại, tổng số) và `links` (địa chỉ trang sau).
3. Xem site đang chạy phiên bản nào và có những ngôn ngữ nào:

   ```bash
   curl "https://shop.example.com/api/v2/front/meta" \
     -H "Accept: application/json"
   ```

## Bước 2: Đăng nhập khách và xem đơn của khách
1. Gửi email và mật khẩu của tài khoản khách:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/front/login" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"email": "khach@example.com", "password": "mat-khau-cua-khach"}'
   ```

2. Trong câu trả lời có `"access_token": "…"`. Đó là **token**, dùng được 7 ngày. Chép giá trị này.
3. Xem đơn, thay `<token>` bằng giá trị vừa chép:

   ```bash
   curl "https://shop.example.com/api/v2/front/member/order/list" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <token>"
   ```

4. Bạn thấy các đơn của **chính khách này**. Khách chưa mua gì thì `data` là danh sách rỗng.

## Bước 3: Đăng nhập quản trị và xem đơn của cửa hàng
API quản trị tắt ở site mới, vì nó là thêm một nơi đăng nhập bằng mật khẩu quản trị. Chỉ bật khi có ứng dụng cần đến.

1. Trên trang quản trị, mở **Quản lý API**, bật **API quản trị (core)**.
2. Đăng nhập bằng **tên đăng nhập**, không phải email:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/core/login" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"username": "admin", "password": "mat-khau-quan-tri"}'
   ```

3. Chép `access_token`, rồi xem đơn của cửa hàng:

   ```bash
   curl "https://shop.example.com/api/v2/core/order/list" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <token-quan-tri>"
   ```

4. Xong việc thì đăng xuất để token hết hiệu lực ngay:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/core/logout" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer <token-quan-tri>"
   ```

> ℹ️ **Thông tin:** nhận `403` với `"code": "forbidden"` nghĩa là tài khoản không mở được màn **Đơn hàng**. API không cho xem nhiều hơn màn hình.

## Bước 4: Nạp toàn bộ API vào Postman
File [openapi.json](./openapi.json) mô tả mọi địa chỉ, tham số và câu trả lời. Nạp nó vào công cụ để bấm thử thay vì gõ lệnh.

1. Tải file [openapi.json](./openapi.json) về máy.
2. Mở **Postman** hoặc **Insomnia** cài trên máy, chọn **Import**, chọn file vừa tải.
3. Đặt biến `domain` thành tên miền của bạn.
4. Với địa chỉ cần đăng nhập, chọn kiểu xác thực **Bearer Token** và dán token.

> ⚠️ **Lưu ý:** chỉ dán token vào công cụ cài trên máy. Không dán vào một trang web nào, nhất là token quản trị.

Muốn đọc thay vì bấm thử: [Tra cứu API: cửa hàng](./api-reference-front_vi.md) và [Tra cứu API: quản trị](./api-reference-admin_vi.md).

## Điều kiện & ràng buộc
- **Token của khách và của quản trị khác nhau.** Token khách không gọi được `api/v2/core`, và ngược lại, để lộ một bên không mở được bên kia.
- **Token có hạn.** Mặc định 7 ngày; chỉ 60 phút nếu đăng nhập kèm `"with_refresh": true`, khi đó có thêm refresh token để xin token mới.
- **Đổi mật khẩu thì mọi token cũ hết hiệu lực**, để người lấy được mật khẩu cũ không còn vào được.
- **Đăng nhập sai nhiều lần bị chặn tạm thời** (`429`), để chống dò mật khẩu.

## Hỏi & Đáp (Q&A)
**Câu 1: Có phải trả phí hay đăng ký gì để dùng API không?**

→ Không. API nằm sẵn trong S-Cart Rust.

**Câu 2: Gọi API từ trình duyệt bị lỗi CORS?**

→ Xem [Xử lý sự cố](./api-troubleshooting_vi.md#tra-theo-triệu-chứng).

**Câu 3: Làm app bán hàng thì đọc tiếp trang nào?**

→ [Giỏ hàng và đặt đơn qua API](./api-order_vi.md). Nối phần mềm kho hay kế toán thì đọc [Đồng bộ với ERP](./api-sync_vi.md).

**Câu 4: Muốn chỉ ứng dụng của tôi gọi được API?**

→ Bật **Bảo mật bằng API connection**, xem [Khái niệm cần biết](./api-concepts_vi.md#khoá-riêng-cho-ứng-dụng-api-connection).

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
