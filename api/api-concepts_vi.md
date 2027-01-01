> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./api-concepts.md) · [🇯🇵 日本語](./api-concepts_ja.md)

# Khái niệm cần biết khi dùng REST API

## Giới thiệu
Trang này giải thích bằng lời thường những thứ làm cùng một lệnh gọi lại ra kết quả khác nhau: hai nhóm API, công tắc, khoá riêng cho ứng dụng, quyền của tài khoản quản trị. Dành cho lập trình viên tích hợp và chủ site mở API cho đối tác. Đọc xong, bạn hiểu vì sao nhận `401`, `403`, `404` hay danh sách rỗng mà không cần đọc mã nguồn.

## Nhìn nhanh
Một yêu cầu đi qua ba lớp kiểm tra trước khi có dữ liệu:

```mermaid
flowchart LR
    A["Yêu cầu"] --> B["1. Nhóm API bật?<br/>không: 404"]
    B --> C["2. Khoá ứng dụng<br/>sai: 401"]
    C --> D["3. Token và quyền<br/>sai: 401 / 403"]
    D --> E["Dữ liệu"]
```

- **Chủ site quyết định nhóm nào mở** ở màn **Quản lý API**.
- **Quyền của token bằng đúng quyền của tài khoản** trên trang quản trị, không hơn.
- **Việc ghi cần quyền sửa**, việc đọc chỉ cần quyền mở màn.

## Hai nhóm API

| Nhóm | Địa chỉ | Dành cho | Ai đăng nhập | Ở site mới |
| --- | --- | --- | --- | --- |
| **API công khai & khách hàng (front)** | `api/v2/front` | App bán hàng, website khác | Khách mua, hoặc không cần đăng nhập | Bật |
| **API quản trị (core)** | `api/v2/core` | ERP, phần mềm kho, app cho nhân viên | Tài khoản quản trị | Tắt |

Riêng việc **đặt đơn** ở nhóm front có công tắc riêng và cũng tắt ở site mới, xem [Giỏ hàng và đặt đơn](./api-order_vi.md).

## Công tắc ở màn Quản lý API
Thay đổi có hiệu lực ngay ở lần gọi sau, không cần khởi động lại.

| Công tắc | Tác dụng | Ở site mới |
| --- | --- | --- |
| **REST API (tất cả nhóm)** | Tắt thì mọi địa chỉ API đóng, kể cả MCP | Bật |
| **API công khai & khách hàng (front)** | `api/v2/front` | Bật |
| **Đặt đơn qua API (app / headless)** | Cho app đặt đơn | Tắt |
| **API quản trị (core)** | `api/v2/core` | Tắt |
| **Nhật ký sự kiện cho đồng bộ (ERP)** | Ghi lại thay đổi để ERP đọc | Tắt |

![Khối công tắc ở màn Quản lý API: REST API và API công khai đang bật, API quản trị và nhật ký sự kiện có ô bật riêng](./images/api-concepts-switches_vi.png)

Nhóm đang tắt trả `404` với mã `api_disabled`.

> ℹ️ **Thông tin:** người quản trị máy chủ có thể bỏ hẳn API khỏi máy chủ bằng biến môi trường `GP247_API_MODE=0`. Khi đó công tắc trên màn quản trị không bật lại được.

## Khoá riêng cho ứng dụng (API connection)
Đây là lớp khoá thứ hai, đứng trước cả phần công khai: chỉ ứng dụng có khoá mới gọi được API. Lớp này tắt sẵn.

1. Ở màn **Quản lý API**, tạo một kết nối cho mỗi ứng dụng: đặt tên, để trống ô khoá để hệ thống tạo giúp.
2. **Chép khoá ngay**: khoá chỉ hiện một lần, hệ thống chỉ giữ bản băm.
3. Bật **Bảo mật bằng API connection**.
4. Ứng dụng gửi thêm hai header ở mọi lần gọi:

   ```
   apiconnection: <tên kết nối>
   apikey: <khoá>
   ```

Thiếu, sai, hết hạn hoặc kết nối đang tắt thì nhận `401` với mã `api_connection_invalid`.

> ⚠️ **Lưu ý:** khoá nằm trong app di động hay trang web thì người dùng có thể đọc được. Lớp này giúp biết ai đang gọi và chặn một ứng dụng khi cần, không thay cho token.

## Quyền của token quản trị
Mỗi địa chỉ của `api/v2/core` ứng với một màn quản trị:

| Việc | Cần |
| --- | --- |
| Đọc đơn hàng, sản phẩm, khách… | Mở được màn tương ứng |
| Đổi trạng thái đơn, giao hàng, ghi chú | **Sửa** được trên màn Đơn hàng |
| Đổi giá, tồn kho | **Sửa** được trên màn Sản phẩm |
| Đặt lại số tồn sau kiểm kê (`set`) | Vai trò `administrator` |
| Khoá, mở khoá khách | **Sửa** được trên màn Khách hàng |

- **Mỗi tài khoản giữ tối đa 50 lần đăng nhập** qua API; đăng nhập thêm thì lần lâu không dùng nhất bị đăng xuất. Mỗi lần đăng nhập làm mới token tối đa 30 lần một giờ.
- **Đổi vai trò có tác dụng ngay**, không cần đăng nhập lại.
- **Tài khoản bị tắt** thì token hết dùng được ngay.
- **Nên tạo một tài khoản quản trị riêng cho mỗi phần mềm**, chỉ cấp đúng quyền cần. Khi cần chặn phần mềm đó, tắt tài khoản là đủ.

## Bảng thuật ngữ

| Từ | Nghĩa |
| --- | --- |
| **Endpoint** | Một địa chỉ làm một việc, ví dụ `GET /api/v2/front/product/list` |
| **Header** | Thông tin đi kèm yêu cầu, ví dụ `Accept: application/json` |
| **Token (Bearer)** | Chuỗi nhận được khi đăng nhập, gửi lại ở mỗi yêu cầu để chứng minh bạn là ai |
| **Refresh token** | Token thứ hai, dùng một lần để xin token mới mà không cần mật khẩu |
| **ETag, `304`** | Dấu phiên bản của dữ liệu. Gửi lại dấu này ở `If-None-Match`, dữ liệu chưa đổi thì nhận `304` và không phải tải lại |
| **Idempotency-Key** | Khoá do ứng dụng tự đặt cho một lần ghi. Gửi lại cùng khoá thì việc chỉ làm một lần |
| **Webhook** | Site chủ động báo cho hệ thống của bạn khi có thay đổi |

## Hỏi & Đáp (Q&A)
**Câu 1: Vì sao có token mà vẫn nhận `403`?**

→ Token cho biết bạn là ai. Còn được làm gì thì theo quyền của tài khoản trên màn quản trị tương ứng.

**Câu 2: Khách đăng nhập trên app thì giỏ trên website có theo không?**

→ Có. Một khách có một giỏ ở mọi nơi, xem [Giỏ hàng và đặt đơn](./api-order_vi.md).

**Câu 3: Tôi đổi giá trên trang quản trị, app thấy ngay không?**

→ Có. Mặc định API không cho lưu tạm phần công khai; người quản trị máy chủ có thể cho CDN giữ vài giây bằng `GP247_API_PUBLIC_MAX_AGE`.

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
