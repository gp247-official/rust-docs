> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./api-sync.md) · [🇯🇵 日本語](./api-sync_ja.md)

# Đồng bộ với ERP, phần mềm kho, CRM

## Giới thiệu
Trang này hướng dẫn nối S-Cart Rust với phần mềm kế toán, kho hay chăm sóc khách hàng: lấy những gì đã thay đổi mà không tải lại toàn bộ, nhận tin ngay khi có đơn mới, rồi ghi trạng thái đơn, giá và tồn kho ngược về site. Dành cho người làm tích hợp, đã đăng nhập được API quản trị theo [Bắt đầu nhanh](./api-quickstart_vi.md).

## Nhìn nhanh

```mermaid
flowchart LR
    S["S-Cart"] -->|"updated_since<br/>nhật ký sự kiện<br/>webhook"| E["ERP"]
    E -->|"trạng thái đơn<br/>giá, tồn kho"| S
```

| Cách đọc | Dùng khi | Ưu điểm |
| --- | --- | --- |
| **`updated_since`** | Đồng bộ lần đầu, đối soát định kỳ | Không cần bật gì, không bỏ sót thay đổi |
| **Nhật ký sự kiện** | Theo dõi liên tục | Biết từng thay đổi theo thứ tự, kể cả bản ghi đã xoá |
| **Webhook** | Cần biết ngay | S-Cart tự báo cho ERP |

## Chuẩn bị
1. Ở màn **Quản lý API**, bật **API quản trị (core)** và **Nhật ký sự kiện cho đồng bộ (ERP)**.
2. Tạo **một tài khoản quản trị riêng cho ERP**, chỉ cấp quyền trên màn Đơn hàng, Sản phẩm, Khách hàng mà nó cần.
3. Đăng nhập kèm `"with_refresh": true` để ERP tự xin token mới, không phải giữ mật khẩu trong mỗi lần gọi.

> ⚠️ **Lưu ý:** bật nhật ký **trước** lần đồng bộ đầu tiên. Thay đổi xảy ra lúc nhật ký tắt không bao giờ có trong đó.

## Lấy phần đã thay đổi (`updated_since`)
Có ở các danh sách `product`, `category`, `brand`, `supplier`, `customer`, `order`, `banner`, `page` của `api/v2/core`.

```bash
curl -G "https://shop.example.com/api/v2/core/product/list" \
  --data-urlencode "updated_since=2026-12-31T08:00:00Z" \
  --data-urlencode "page[size]=100" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

1. Ghi các bản ghi nhận được, gộp theo `id`.
2. `meta.has_more` là `true` thì gọi tiếp địa chỉ ở `links.next`.
3. Hết trang thì lưu `meta.sync_until` để dùng cho lần sau.
4. Lần sau gửi `updated_since` bằng `sync_until` **trừ 5 giây**, rồi gộp trùng theo `id`.

- Thời gian không ghi múi giờ thì hiểu là UTC.
- Bản ghi vừa đổi vài giây trước sẽ có ở lần đọc sau, để không sót thay đổi đang ghi dở.
- Bản ghi **đã xoá** không có ở đây. Muốn biết thì đọc nhật ký sự kiện.

## Đọc nhật ký sự kiện (`events`)

```bash
curl -G "https://shop.example.com/api/v2/core/events" \
  --data-urlencode "after=1520" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

1. Lần đầu không gửi `after`: bắt đầu từ sự kiện cũ nhất còn giữ.
2. Xử lý **hết trang** rồi mới lưu `meta.next_after`.
3. Lần sau gửi `after` bằng giá trị đã lưu. Lưu cả khi trang rỗng.
4. Bỏ qua sự kiện do chính ERP tạo ra: `source` là `api` và `actor.id` là tài khoản của ERP.

| Loại sự kiện | Khi nào | Màn cần mở được |
| --- | --- | --- |
| `order.created` | Có đơn mới | Đơn hàng |
| `order.status_changed` | Đổi trạng thái đơn hoặc trạng thái giao hàng | Đơn hàng |
| `order.payment_status_changed` | Tiền vào, hoàn tiền | Đơn hàng |
| `stock.changed` | Tồn kho đổi | Sản phẩm |
| `product.updated`, `product.deleted` | Sửa, xoá sản phẩm | Sản phẩm |
| `customer.created`, `customer.updated` | Khách mới, khách đổi thông tin | Khách hàng |

Sự kiện không chứa tên, địa chỉ hay email. Cần đủ thông tin thì đọc lại bản ghi bằng địa chỉ chi tiết.

> ℹ️ **Thông tin:** nhật ký giữ 30 ngày. ERP dừng lâu hơn thế sẽ nhận `410 cursor_expired`: lấy phần thiếu bằng `updated_since`, rồi đọc lại nhật ký không kèm `after`.

## Nhận tin ngay bằng webhook
Chỉ quản trị viên có vai trò `administrator` thấy khối này, ở màn **Quản lý API**.

1. Bấm **Thêm webhook**, nhập địa chỉ nhận (bắt buộc `https`, ở internet công khai) và chọn loại sự kiện.
2. **Chép khoá ký ngay**, khoá chỉ hiện một lần.
3. ERP nhận `POST` với nội dung giống một phần tử của nhật ký sự kiện, kèm ba header:

   | Header | Là gì |
   | --- | --- |
   | `X-GP247-Event-Id` | Mã sự kiện, dùng để bỏ tin trùng |
   | `X-GP247-Event-Type` | Loại sự kiện |
   | `X-GP247-Signature` | `t=<giờ unix>,v1=<chữ ký>` |

4. **Kiểm chữ ký trước khi tin nội dung**: HMAC-SHA256 của chuỗi `<t>.<nội dung nguyên bản>`, và `t` không lệch quá 5 phút. Ví dụ bằng Node.js:

   ```js
   import { createHmac, timingSafeEqual } from 'node:crypto';

   export function isFromShop(header, rawBody, secret) {
       const parts = Object.fromEntries((header ?? '').split(',').map((part) => part.split('=')));
       if (Math.abs(Date.now() / 1000 - Number(parts.t)) > 300) return false;
       const expected = Buffer.from(createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex'));
       const received = Buffer.from(parts.v1 ?? '');
       return expected.length === received.length && timingSafeEqual(expected, received);
   }
   ```

5. Trả mã `2xx` thật nhanh, lưu lại rồi xử lý sau.

Gửi lỗi thì S-Cart thử lại sau 1 phút, 5 phút, 30 phút, 2 giờ, 12 giờ. Lỗi 50 lần liên tiếp thì webhook tự tắt. Tin có thể đến trùng hoặc không đúng thứ tự, nên **vẫn đọc nhật ký sự kiện định kỳ** để bù tin bị lỡ.

## Ghi ngược về site

| Việc | Gọi | Gửi |
| --- | --- | --- |
| Đổi trạng thái đơn | `POST order/{id}/status` | `{"status": 2}` |
| Giao hàng, mã vận đơn | `POST order/{id}/shipping` | `{"shipping_status": 2, "tracking_number": "VN123"}` |
| Ghi chú nội bộ | `POST order/{id}/notes` | `{"content": "…"}` |
| Giá, giá vốn, bật tắt bán | `PATCH product/{id}` | `{"price": 199000, "status": 1}` |
| Nhập, xuất kho | `POST product/{id}/stock` | `{"delta": 20}` hoặc `{"delta": -3}` |
| Nhiều sản phẩm một lần | `POST stock/batch` | `{"items": [{"sku": "A", "delta": 5}]}`, tối đa 100 dòng |
| Khoá, mở khoá khách | `PATCH customer/{id}` | `{"status": 0}` |

Đổi trạng thái qua API có đúng hậu quả như bấm trên màn đơn hàng: huỷ đơn thì trả hàng về kho, lịch sử ghi ai đã đổi.

### Gửi lại mà không ghi hai lần
Gửi header `Idempotency-Key` với một giá trị mới cho **mỗi** lệnh ghi. Mất mạng thì gửi lại đúng lệnh đó với đúng khoá đó:

```bash
curl -X POST "https://shop.example.com/api/v2/core/stock/batch" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -H "Idempotency-Key: phieu-nhap-000123" \
  -d '{"items": [{"sku": "TSHIRT-01", "delta": 20}, {"sku": "TSHIRT-02", "delta": -3}]}'
```

- Lệnh đã làm rồi thì nhận lại câu trả lời cũ kèm header `Idempotent-Replayed: true`, kho không đổi thêm.
- Khoá được nhớ 24 giờ. Lệnh tồn kho **bắt buộc** có khoá, lệnh khác thì nên có.

> 💡 **Mẹo:** dùng `delta` (chênh lệch) cho nhập xuất hằng ngày: đơn đặt cùng lúc không bị mất. Chỉ dùng `set` (đặt lại số tồn) sau khi kiểm kê, và cần vai trò `administrator`.

## Điều kiện & ràng buộc
- **Tồn kho không xuống dưới 0** khi xuất qua API, kể cả khi cửa hàng cho bán vượt tồn, để phát hiện sớm số liệu lệch.
- **Sản phẩm bộ không có tồn riêng**: tồn tính từ sản phẩm thành phần. Nhóm sản phẩm không có tồn và giá.
- **Trạng thái thanh toán không ghi được**: nó tính từ tiền đã thu.
- **Giá không được bằng hoặc thấp hơn giá khuyến mãi đang chạy** của sản phẩm.
- **Trường lạ bị từ chối**, không bỏ qua im lặng, để ERP biết mình đang gửi thứ không được ghi.
- **Tối đa 300 lần ghi một phút cho mỗi tài khoản**; một lệnh `stock/batch` tính một lần.

## Hỏi & Đáp (Q&A)
**Câu 1: Nên dùng cách nào để bắt đầu?**

→ `updated_since` chạy mỗi 5 phút là đủ cho hầu hết cửa hàng. Thêm webhook khi cần biết đơn mới ngay.

**Câu 2: Một dòng trong `stock/batch` lỗi thì các dòng khác có chạy không?**

→ Có. Mỗi dòng có kết quả riêng ở `results`. Riêng khi danh sách viết sai (thiếu trường, sai kiểu) thì không dòng nào chạy.

**Câu 3: Sản phẩm mới tạo có trong nhật ký không?**

→ Không có loại sự kiện "tạo sản phẩm". Sản phẩm mới có trong `product/list` kèm `updated_since`.

**Câu 4: Webhook không thấy gửi?**

→ Kiểm nhật ký sự kiện đã bật, rồi xem **Các lần gửi gần nhất** của webhook để biết lỗi. Màn **Cảnh báo hệ thống** báo khi tiến trình nền không chạy.

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
