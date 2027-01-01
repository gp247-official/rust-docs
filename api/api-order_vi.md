> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./api-order.md) · [🇯🇵 日本語](./api-order_ja.md)

# Giỏ hàng và đặt đơn qua API

## Giới thiệu
Trang này hướng dẫn làm app bán hàng hoặc website riêng đặt được đơn vào S-Cart Rust: cho hàng vào giỏ, chọn giao hàng và thanh toán, đặt đơn, rồi theo dõi tiền đã về chưa. Dành cho lập trình viên đã gọi được API theo [Bắt đầu nhanh](./api-quickstart_vi.md). Giá, thuế, phí giao và tồn kho do máy chủ tính, giống hệt khi khách mua trên website.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Thêm vào giỏ"] --> B["Địa chỉ"]
    B --> C["Giao hàng"]
    C --> D["Thanh toán"]
    D --> E["Xem tổng tiền"]
    E --> F["Đặt đơn"]
    F --> G["Theo dõi<br/>thanh toán"]
```

- **Đặt đơn qua API tắt sẵn.** Chủ site bật **Đặt đơn qua API (app / headless)** ở màn **Quản lý API**.
- **Khách đã đăng nhập gửi token.** Khách vãng lai gửi `X-Cart-Token`, nhận được ở lần thêm hàng đầu tiên.
- **Mỗi lần đặt đơn có một `Idempotency-Key`**: mạng chập chờn, app gửi lại, vẫn chỉ có một đơn.

## Giỏ của ai
- **Khách đã đăng nhập** có **một giỏ ở mọi nơi**: thêm trên app thì thấy trên website, và ngược lại.
- **Khách vãng lai** dùng được khi cửa hàng cho mua không cần tài khoản. Lần thêm hàng đầu tiên trả về header `X-Cart-Token`; app giữ lại và gửi kèm ở các lần sau.
- **Khách vãng lai đăng nhập hoặc đăng ký**: gửi kèm `X-Cart-Token` ở lệnh `login` hay `register`, giỏ cũ được gộp vào tài khoản.

## Bước 1: Cho hàng vào giỏ
1. Thêm sản phẩm. Sản phẩm có thuộc tính (màu, cỡ…) thì phải chọn đủ mọi nhóm ở `options`:

   ```bash
   curl -i -X POST "https://shop.example.com/api/v2/front/cart/items" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -d '{"product_id": "<id-sản-phẩm>", "qty": 2}'
   ```

2. Câu trả lời `201` là cả giỏ. Khách vãng lai chép giá trị header `x-cart-token`.
3. Xem lại giỏ. Khách đã đăng nhập thì thay dòng `X-Cart-Token` bằng `Authorization: Bearer <token>`:

   ```bash
   curl "https://shop.example.com/api/v2/front/cart" \
     -H "Accept: application/json" \
     -H "X-Cart-Token: <cart-token>"
   ```

Đổi số lượng bằng `PATCH cart/items/{rowId}`, bỏ một dòng bằng `DELETE cart/items/{rowId}`; `rowId` nằm trong từng dòng của giỏ.

## Bước 2: Địa chỉ, giao hàng, thanh toán
Gọi theo đúng thứ tự, vì phí giao phụ thuộc địa chỉ:

| Thứ tự | Gọi | Gửi gì |
| --- | --- | --- |
| 1 | `PUT checkout/address` | Tên, điện thoại, địa chỉ; hoặc `address_id` trong sổ địa chỉ của khách |
| 2 | `GET checkout/shipping-methods` | Không. Nhận các lựa chọn kèm giá |
| 3 | `PUT checkout/shipping-method` | `rate_id` của lựa chọn. Bỏ qua khi `required` là `false` |
| 4 | `GET checkout/payment-methods` | Không. Nhận các cách thanh toán app dùng được |
| 5 | `PUT checkout/payment-method` | `key` của cách đã chọn |
| 6 | `GET checkout/totals` | Không. Nhận các dòng tiền để cho khách xem |

> ⚠️ **Lưu ý:** đổi địa chỉ thì lựa chọn giao hàng cũ bị bỏ, phải chọn lại.

## Bước 3: Đặt đơn
1. Tạo một khoá mới cho lần đặt này (ví dụ một UUID) và **lưu lại trước khi gửi**.
2. Gửi lệnh đặt:

   ```bash
   curl -X POST "https://shop.example.com/api/v2/front/checkout/place" \
     -H "Accept: application/json" \
     -H "Content-Type: application/json" \
     -H "X-Cart-Token: <cart-token>" \
     -H "Idempotency-Key: 7d3c2f0e-5b1a-4a52-9c0e-1f2a3b4c5d6e" \
     -d '{}'
   ```

3. Đọc câu trả lời:
   - **`201`**: đã có đơn. `order.id` là mã đơn.
   - **`200`**: khoá này đã đặt đơn từ trước; đây là đúng đơn đó.
   - **`409` `price_changed`**: giá đã đổi kể từ lúc khách xem tổng. Cho khách xem tổng mới rồi gửi lại.
   - **`422`**: còn thiếu hoặc không đặt được; `code` nói rõ, xem [Xử lý sự cố](./api-troubleshooting_vi.md).
4. Khách vãng lai nhận thêm `access_token`: app giữ lại để xem và huỷ đơn này.

## Bước 4: Thanh toán trực tuyến
Khi `payment.type` là `hosted`, khách phải trả tiền ở trang của cổng thanh toán.

```mermaid
sequenceDiagram
    participant A as App
    participant S as S-Cart
    participant G as Cổng thanh toán
    A->>S: place (return_url)
    S-->>A: payment.url
    A->>G: mở payment.url trong trình duyệt
    G-->>S: báo kết quả
    G-->>A: quay về return_url
    A->>S: GET orders/{id}/payment
    S-->>A: đã trả / chưa trả
```

1. Người quản trị máy chủ khai địa chỉ của app ở biến môi trường `GP247_PAYMENT_RETURN_URLS`, ngăn nhau bằng dấu phẩy. Ví dụ `https://app.example.com/paid,myshop://checkout`.
2. App gửi `return_url` nằm dưới một địa chỉ đã khai, rồi mở `payment.url` bằng trình duyệt.
3. Khi khách quay về, **hỏi lại S-Cart** đã có tiền chưa. Đừng tin riêng việc khách quay về app.

   | Ai | Gọi | Header |
   | --- | --- | --- |
   | Khách đã đăng nhập | `GET member/orders/{id}/payment` | `Authorization: Bearer <token>` |
   | Khách vãng lai | `GET orders/{id}/payment` | `X-Order-Access: <access_token>` |

4. Khách đổi ý khi chưa trả tiền: `POST` tới cùng địa chỉ với `/cancel` thay cho `/payment`. Hàng được trả lại kho.

> ℹ️ **Thông tin:** `return_url` không nằm trong danh sách đã khai thì bị bỏ qua, khách dừng ở trang kết quả của website. Nhờ vậy không ai dùng site của bạn để dẫn khách sang trang lạ.

## Điều kiện & ràng buộc
- **Chỉ các cách thanh toán app dùng được mới hiện ra.** Cách chỉ chạy trên website không có trong danh sách.
- **Cửa hàng bật captcha ở trang đặt hàng thì app cũng phải gửi captcha**, trong nội dung của `checkout/place`, để robot không đi đường vòng qua API. `GET checkout` cho biết tên trường ở `captcha.field`; là `null` thì không cần.
- **Cửa hàng đang bảo trì thì không dùng được giỏ và không đặt được đơn** (`503`); đơn đã đặt vẫn thanh toán được.
- **Chưa có mã khuyến mãi** trong API. Giá khuyến mãi của sản phẩm vẫn được tính.
- **Mỗi khách gọi giỏ và checkout tối đa 60 lần một phút**, đặt tối đa 10 đơn một phút, để một app lỗi không làm đầy cửa hàng bằng đơn rác.
- **Đơn chưa trả tiền bị tự huỷ** sau thời gian cửa hàng đặt, giống đơn trên website.
- **Huỷ được khi chưa có tiền và cửa hàng chưa xử lý đơn.**

## Hỏi & Đáp (Q&A)
**Câu 1: App bị mất mạng đúng lúc đặt đơn, làm gì?**

→ Gửi lại y nguyên với **cùng** `Idempotency-Key`. Có đơn rồi thì nhận lại đơn đó, chưa có thì đặt.

**Câu 2: Khi nào dùng khoá mới?**

→ Khi khách bấm đặt một đơn khác. Sửa địa chỉ hay cách giao rồi đặt lại cũng là một lần đặt mới.

**Câu 3: Vì sao không đặt được dù giỏ có hàng?**

→ Xem `code`. `403 api_checkout_disabled` là chủ site chưa bật đặt đơn qua API.

**Câu 4: App có tự tính tổng tiền được không?**

→ Đừng tự tính. Luôn hiện số từ `checkout/totals`; đặt đơn bị từ chối nếu số khách thấy khác số máy chủ tính.

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
