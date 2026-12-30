> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./create-service-plugin.md) · [🇯🇵 日本語](./create-service-plugin_ja.md)

# Tạo dịch vụ ngoài: giao hàng và thanh toán

## Giới thiệu
Dịch vụ ngoài là một web server của bạn mà S-Cart Rust gọi tới để hỏi phí giao hàng hoặc mở trang thanh toán. Trang này dành cho lập trình viên, dùng ngôn ngữ nào cũng
được. Đọc xong, bạn chạy được dịch vụ mẫu, hiểu cách hai bên ký để nhận ra nhau, và biết S-Cart làm gì khi dịch vụ hỏng.

## Nhìn nhanh

```mermaid
sequenceDiagram
    participant K as Khách
    participant S as S-Cart
    participant D as Dịch vụ
    K->>S: Tới bước giao hàng
    S->>D: Hỏi phí (có chữ ký)
    D-->>S: Phí (có chữ ký)
    S-->>K: Hiện phí để chọn
    D->>S: Webhook: đơn đang giao
    S-->>D: 202 đã nhận
```

- **Hai bên giữ chung một khoá bí mật.** Mọi yêu cầu và mọi câu trả lời đều được ký bằng khoá đó.
- **Dịch vụ hỏng không làm hỏng cửa hàng**: phương thức đó tạm ẩn, các phương thức khác vẫn dùng được.
- **Dịch vụ mẫu chạy được ngay**: [examples/shipping-service](../examples/shipping-service/), viết bằng Node.js, không cần thư viện nào.

## Trong trang này
- [Dịch vụ phải trả lời những gì](#dịch-vụ-phải-trả-lời-những-gì)
- [Chạy thử dịch vụ mẫu](#chạy-thử-dịch-vụ-mẫu)
- [Cách ký](#cách-ký) — kèm số để tự kiểm
- [Yêu cầu hỏi phí và câu trả lời hợp lệ](#yêu-cầu-hỏi-phí-và-câu-trả-lời-hợp-lệ)
- [Webhook](#webhook-dịch-vụ-báo-cho-cửa-hàng) — dịch vụ báo cho cửa hàng
- [Khi dịch vụ hỏng, đổi bản, đổi khoá](#khi-dịch-vụ-hỏng-đổi-bản-đổi-khoá)

## Dịch vụ phải trả lời những gì

| Địa chỉ | Khi nào được gọi | Trả lời |
|---|---|---|
| `GET /manifest` | Lúc đăng ký và lúc làm mới | File mô tả, xem dưới |
| `GET /health` | Mỗi phút | `{"status": "ok", "version": "1.0.0"}`, `version` giống trong manifest |
| `POST /shipping/rates` | Khách tới bước giao hàng | Bảng phí |
| `POST /payment/collect` | Khách chọn thanh toán qua dịch vụ | Địa chỉ trang thanh toán |

Mô tả đầy đủ mọi địa chỉ, mọi trường và thời gian chờ nằm trong hai hợp đồng dạng OpenAPI. Đọc hợp đồng trước khi viết dịch vụ thật:

- [Giao hàng: shipping_v1](./service-contracts/shipping_v1.openapi.yaml) — báo phí, tạo vận đơn, in nhãn, theo dõi, huỷ
- [Thanh toán: payment_v1](./service-contracts/payment_v1.openapi.yaml) — mở phiên thanh toán, hoàn tiền

Manifest của dịch vụ mẫu:

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "service",
    "configGroup": "Plugins",
    "configKey": "WeightRates",
    "configCode": "Shipping",
    "name": "Delivery by weight",
    "version": "1.0.0",
    "auth": "Your name",
    "storeScope": "store",
    "permissions": ["service.webhook"],
    "capabilities": [{ "name": "shipping", "version": 1, "features": ["webhook"] }]
}
```

- **`capabilities`** — dịch vụ làm việc gì: `shipping` hoặc `payment`, `version` là `1`. Khai việc khác thì bị từ chối (`capability_unknown`). Trong `features` chỉ ghi phần đã chạy được; trang quản trị chỉ hiện nút cho những phần đó.
- **`permissions`** — ghi `service.webhook` khi dịch vụ gọi ngược về cửa hàng. Không gọi thì để danh sách trống.
- **`name`** — với thanh toán, đây là tên khách nhìn thấy ở bước thanh toán. Hãy đặt một tên khách đọc hiểu được.
- **`configKey`** — theo [cách đặt tên chung](./extension-introduction_vi.md#đặt-tên-cho-tiện-ích); không đổi được sau khi đăng ký.

## Chạy thử dịch vụ mẫu

Các bước này chạy dịch vụ cạnh một site thử cài bằng Docker, trong mạng riêng của site đó.

1. Vào thư mục `deploy/docker` của site, tạo khoá chung:

   ```sh
   export SERVICE_SECRET=$(openssl rand -hex 32)
   ```

2. Chạy dịch vụ. Thay `~/rust-docs` bằng nơi bạn để bộ tài liệu này, và `scart-prod` bằng tên hiện ở cột đầu của `docker compose ls`:

   ```sh
   docker run --detach --name rates --network scart-prod_back \
     --env SERVICE_SECRET --env HOST=0.0.0.0 \
     --volume ~/rust-docs/examples/shipping-service:/app:ro --workdir /app \
     node:24-slim node server.mjs
   docker logs rates
   ```

   Kết quả: `listening on 0.0.0.0:9100`.

3. Đăng ký với cửa hàng, rồi duyệt:

   ```sh
   printf '%s\n' "$SERVICE_SECRET" | docker compose exec -T web \
     s-cart gp247:ext-service-add http://rates:9100 --stdin --allow-private-network --force
   docker compose exec web s-cart gp247:ext-approve plugin WeightRates
   docker compose exec web s-cart gp247:ext-service-check WeightRates
   ```

   Kết quả: `WeightRates answers.`

4. Mở cửa hàng, bỏ một món vào giỏ, đi tới bước giao hàng: có thêm dòng "Standard delivery". Không thấy thì mở màn
   **Vận chuyển** (`/gp247_admin/config/shipping`), xem đã bật giao hàng chưa.

![Bước Giao hàng khi thanh toán: Standard delivery của dịch vụ mẫu, giá 3,50 USD, dự kiến 2–4 ngày, nằm trên phương thức có sẵn](./images/create-service-plugin-checkout_vi.png)

**Đăng ký trong trang quản trị** cũng được:

1. Mở **Tiện ích mở rộng**, tới mục **Đăng ký dịch vụ ngoài**, nhập địa chỉ dịch vụ và khoá chia sẻ.
2. Nhập mật khẩu đăng nhập của chính bạn. Site hỏi lại vì dịch vụ này nhận dữ liệu của cửa hàng.
3. Dịch vụ chạy trong mạng nội bộ của máy chủ thì đánh dấu ô tương ứng. Bấm **Đăng ký**.
4. Dịch vụ hiện trong danh sách bên dưới, kèm năng lực và quyền đang chờ duyệt. Đọc kỹ rồi bấm **Duyệt và kích hoạt**.

![Form Đăng ký dịch vụ ngoài đã điền địa chỉ dịch vụ, khoá chia sẻ và mật khẩu của chính bạn, dưới là ô dịch vụ chạy trong mạng nội bộ và nút Đăng ký](./images/create-service-plugin-register_vi.png)

Nhập sai mật khẩu nhiều lần thì phải chờ: mỗi phút chỉ được thử sáu lần.

> ⚠️ **Lưu ý:** `--allow-private-network` và `http://` chỉ dành cho dịch vụ chạy trong mạng riêng của máy chủ. Dịch vụ ở nơi khác phải có địa chỉ `https://` và không dùng cờ này.

## Cách ký

Mỗi yêu cầu của cửa hàng có bốn header:

| Header | Nội dung |
|---|---|
| `X-GP247-Service` | `configKey` của dịch vụ. Lúc đăng ký là `pending-…`, nên đừng dùng nó để chọn khoá |
| `X-GP247-Timestamp` | Giờ gửi, tính bằng giây Unix |
| `X-GP247-Nonce` | 32 ký tự hex, mỗi yêu cầu một giá trị |
| `X-GP247-Signature` | `v1=` kèm chữ ký dạng hex chữ thường |

Chữ ký là HMAC-SHA256, dùng khoá chung, trên sáu dòng nối nhau bằng ký tự xuống dòng:

```text
v1
<phương thức: GET, POST…>
<đường dẫn, kèm ?query nếu có>
<timestamp>
<nonce>
<SHA-256 của nội dung, dạng hex; nội dung rỗng thì là SHA-256 của chuỗi rỗng>
```

**Khi nhận yêu cầu**, dịch vụ làm lần lượt:

1. Giờ gửi lệch quá 300 giây thì từ chối.
2. Tính lại chữ ký, so bằng hàm so sánh thời gian cố định (`timingSafeEqual`, `hash_equals`…).
3. Nonce đã gặp trong 10 phút qua thì từ chối.

**Khi trả lời**, dịch vụ cũng ký, theo cùng sáu dòng, với ba khác biệt:

- Dòng phương thức là `RESPONSE` kèm mã trạng thái, ví dụ `RESPONSE 200`.
- Nonce là **nonce của yêu cầu**, không tạo mới.
- Gửi kèm `X-GP247-Timestamp`, `X-GP247-Nonce`, `X-GP247-Signature`.

Câu trả lời không ký hoặc ký sai bị bỏ, và tính là một lần hỏng.

Mã hoàn chỉnh: [signature.mjs](../examples/shipping-service/signature.mjs).

**Số để tự kiểm.** Với khoá `example-shared-key-0123456789abcdef` và nonce `0123456789abcdef0123456789abcdef`:

| | Yêu cầu | Trả lời |
|---|---|---|
| Phương thức, đường dẫn | `GET`, `/health` | `RESPONSE 200`, `/health` |
| Timestamp | `1767225600` | `1767225601` |
| Nội dung | rỗng | `{"status":"ok","version":"1.0.0"}` |
| Chữ ký | `v1=cec3b34d5a0a334bbd64df0a590a08bc1bd4b5162d99036acbd2304d830506ef` | `v1=595285b5a04bf02aab89a19b4d23b5ea22ee9d26d887e47207ece89a1c118052` |

> ⚠️ **Lưu ý:** proxy đứng trước dịch vụ không được đổi đường dẫn. Đăng ký `https://example.com/gp247` thì chữ ký tính trên `/gp247/manifest`, đúng như cửa hàng gọi.

## Yêu cầu hỏi phí và câu trả lời hợp lệ

Cửa hàng gửi `POST /shipping/rates` (đã lược các trường trống):

```json
{
    "store_id": "1",
    "origin": { "country": "VN" },
    "destination": { "country": "VN", "province": "", "district": "", "ward": "", "postcode": "" },
    "items": [
        {
            "name": "Tea kettle",
            "qty": 4,
            "weight_grams": 500,
            "unit_value": { "amount": "30.00", "currency": "USD" },
            "sku": "KETTLE-1"
        }
    ],
    "declared_value": { "amount": "120", "currency": "USD" },
    "cod_amount": null
}
```

Dịch vụ mẫu trả lời:

```json
{
    "rates": [
        {
            "service_code": "standard",
            "title": "Standard delivery",
            "amount": { "amount": "5.00", "currency": "USD" },
            "eta_min_days": 2,
            "eta_max_days": 4
        }
    ]
}
```

- **Tiền là chữ, không phải số**: `"5.00"`, không phải `5.00`. Tiền tệ là của hãng; cửa hàng tự quy đổi.
- **Không có tên, số điện thoại, địa chỉ nhà của khách** trong yêu cầu hỏi phí. Các trường đó có mặt nhưng trống; đừng từ chối vì chúng trống. Khi tạo vận đơn mới có đủ.
- **Không giao được tới nơi đó** thì trả `"rates": []` kèm một mục trong `errors`, đừng trả lỗi HTTP.
- **Phải trả lời trong vài giây.** Hỏi phí có 4,5 giây, tính cả các lần gọi lại; quá hạn thì khách không thấy phương thức này.

## Webhook: dịch vụ báo cho cửa hàng

Dịch vụ gọi `POST <địa chỉ cửa hàng>/ext/<configKey>/webhook`, ký như một yêu cầu, với phương thức `POST`. Nội dung tối đa 1 MB:

```json
{
    "capability": "shipping",
    "event": "tracking",
    "data": {
        "events": [
            {
                "tracking_number": "TRACK1",
                "status": "in_transit",
                "provider_status": "ON_THE_WAY",
                "occurred_at": 1767225600,
                "message": "Left the warehouse"
            }
        ]
    }
}
```

Gửi thử bằng dịch vụ mẫu (cần Node.js 22 trở lên trên máy):

```sh
node ~/rust-docs/examples/shipping-service/send-webhook.mjs https://shop.example.com TRACK1
```

| Mã trả về | Nghĩa | Làm gì |
|---|---|---|
| `202` | Đã nhận, cửa hàng xử lý sau | Xong |
| `401` | Thiếu hoặc sai chữ ký, giờ lệch, hoặc nonce đã dùng | Kiểm khoá và đồng hồ; gửi lại phải tạo nonce mới |
| `404` | Không có dịch vụ này, chưa duyệt, hoặc chưa khai `service.webhook` | Kiểm đăng ký |
| `400`, `422` | Nội dung không đúng dạng, hoặc việc không có trong `capabilities` | Sửa nội dung |
| `429` | Gửi quá nhiều, mặc định 120 tin mỗi phút | Chờ một phút rồi gửi lại |

Gửi lại cùng một sự kiện không sao: cửa hàng tự bỏ phần trùng. Vận đơn không có trong cửa hàng thì bị bỏ qua, và vẫn trả `202`.

## Khi dịch vụ hỏng, đổi bản, đổi khoá

**Dịch vụ hỏng.** Ba lần hỏng liên tiếp thì cửa hàng ngừng gọi và ẩn phương thức đó. Cửa hàng vẫn hỏi `/health` mỗi phút; trả lời đúng một lần là phương thức hiện lại.
`gp247:doctor` báo ở dòng `extension_services`.

**Ra bản mới.** Tăng `version` trong manifest, khởi động lại dịch vụ, rồi:

```sh
docker compose exec web s-cart gp247:ext-service-refresh WeightRates
```

Quyền và `capabilities` không đổi thì bản mới dùng ngay. Có đổi thì phải duyệt lại; trong lúc chờ, bản đã duyệt vẫn chạy.

**Đổi khoá.** Cho dịch vụ dùng khoá mới trước, rồi báo cho cửa hàng ngay sau đó. Trong trang quản trị: mở **Tiện ích mở rộng**, tới dòng của dịch vụ, bấm **Đổi khoá**,
nhập khoá mới và mật khẩu đăng nhập của chính bạn, rồi bấm **Lưu lại**. Hoặc dùng dòng lệnh:

```sh
printf '%s\n' "$NEW_SECRET" | docker compose exec -T web \
  s-cart gp247:ext-service-secret WeightRates --stdin --force
```

Cửa hàng thử khoá mới trước khi lưu. Dịch vụ chưa dùng khoá đó thì lệnh báo `service_bad_response` và giữ khoá cũ. Giữa hai bước, phương thức có thể vắng mặt trong
chốc lát, nên hãy đổi lúc vắng khách.

**Đổi địa chỉ.** Cho dịch vụ chạy ở địa chỉ mới với cùng khoá, rồi bấm **Đổi địa chỉ** ở dòng của dịch vụ. Cửa hàng gọi thử địa chỉ mới trước khi lưu; không đúng dịch vụ đó
trả lời thì địa chỉ cũ được giữ nguyên.

## Điều kiện & ràng buộc (hiểu trước khi thao tác)

- **Khoá chung dài 32 tới 255 ký tự**, không có dấu cách và chữ có dấu.
- **Không đưa khoá vào dòng lệnh**: nó sẽ nằm lại trong lịch sử của terminal. Đưa qua `--stdin` như trên.
- **Địa chỉ dịch vụ phải là `https://`**, không kèm tên đăng nhập, không chuyển hướng. Địa chỉ nội bộ bị chặn trừ khi bạn cho phép lúc đăng ký hoặc lúc đổi địa chỉ.
- **Câu trả lời tối đa 1 MB.**
- **Đồng hồ hai máy phải đúng.** Lệch quá 5 phút là mọi yêu cầu bị từ chối.

## Hỏi & Đáp (Q&A)

**Câu 1: Đăng ký báo `service_bad_response`.**

→ Dịch vụ có trả lời nhưng chữ ký không khớp. Thường là hai bên dùng khoá khác nhau, hoặc quên ký câu trả lời. Hãy tính thử theo bảng "Số để tự kiểm".

**Câu 2: Đăng ký báo `service_address_blocked`.**

→ Địa chỉ là `http://`, hoặc trỏ vào mạng nội bộ. Dịch vụ đúng là chạy trong mạng riêng thì thêm `--allow-private-network`.

**Câu 3: Dịch vụ chạy trên nhiều máy thì lưu nonce ở đâu?**

→ Ở một nơi chung như Redis. Mẫu lưu trong bộ nhớ nên chỉ đúng khi chạy một tiến trình.

**Câu 4: Dịch vụ có được lưu thông tin khách không?**

→ Chỉ giữ những gì cần để giao hàng hoặc đối soát, và xoá khi xong. Bạn chịu trách nhiệm về dữ liệu nằm trong dịch vụ của mình.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-30 · ✍️ **Tác giả (Author):** GP247</sub>
