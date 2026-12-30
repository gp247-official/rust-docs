> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./extension-introduction.md) · [🇯🇵 日本語](./extension-introduction_ja.md)

# Tự làm tiện ích cho S-Cart Rust

## Giới thiệu
Trang này dành cho chủ cửa hàng và lập trình viên muốn thêm chức năng hoặc giao diện riêng cho S-Cart Rust. Đọc xong, bạn biết nên làm
loại tiện ích nào, loại đó làm được gì, không làm được gì, và đọc tiếp trang nào.

## Nhìn nhanh

| Bạn muốn | Loại | Cần biết | Cài bằng cách |
|---|---|---|---|
| Đổi giao diện cửa hàng | [Giao diện](./create-template_vi.md) | HTML, CSS | Tải file `.zip` lên trang quản trị |
| Thêm thông báo, khối nội dung, dòng chữ dưới sản phẩm | [Plugin khai báo](./create-plugin_vi.md) | HTML, CSS | Tải file `.zip` lên trang quản trị |
| Nối với hãng giao hàng hoặc cổng thanh toán | [Dịch vụ ngoài](./create-service-plugin_vi.md) | Bất kỳ ngôn ngữ nào viết được web server | Nhập địa chỉ dịch vụ trong trang quản trị |
| Làm sâu hơn: bảng dữ liệu riêng, trang riêng, việc chạy nền | [Plugin viết bằng Rust](./create-rust-plugin_vi.md) | Rust | Build lại S-Cart |

- **Ba loại đầu không cần build lại S-Cart** — cài, tắt, gỡ ngay khi cửa hàng đang mở.
- **Gói giao diện và plugin khai báo phải có chữ ký** — site chỉ nhận gói ký bằng khoá mà bạn đã khai là tin cậy. Xem [Ký gói](./sign-package_vi.md).
- **Không có loại nào nạp mã lạ vào S-Cart** — file `.zip` chỉ chứa dữ liệu; gói có mã chạy trên máy chủ bị từ chối.

## Mỗi loại làm được và không làm được gì

| | Giao diện | Plugin khai báo | Dịch vụ ngoài | Plugin Rust |
|---|---|---|---|---|
| Hiện nội dung trên trang bán hàng | Có, mọi trang | Có, theo khối | Không | Có |
| Có CSS, ảnh riêng | Có | Có | Không | Có |
| Có màn cấu hình trong trang quản trị | Có, tuỳ chọn của giao diện | Có, khối hiện được giá trị đã lưu | Không | Có |
| Tính phí giao hàng, nhận thanh toán | Không | Không | Có | Có |
| Đọc, ghi database | Không | Không | Không | Có |
| Lỗi thì ảnh hưởng tới đâu | Trang của giao diện đó | Chỉ khối đó biến mất | Phương thức đó tạm ẩn | Có thể cả cửa hàng |

Dịch vụ ngoài hiện dùng được cho hai việc: **giao hàng** và **thanh toán**. Dịch vụ khai việc khác, ví dụ captcha, bị từ chối lúc đăng ký.

## Nên bắt đầu từ đâu

```mermaid
flowchart LR
    A["Chọn loại"] --> B["Chép gói mẫu"] --> C["Sửa và ký"] --> D["Cài lên<br/>site thử"] --> E["Cài lên<br/>site thật"]
```

1. Dựng một site thử trên máy bạn. Đừng thử lần đầu trên cửa hàng đang bán.
2. Chép một gói mẫu rồi sửa dần:
   - [notice-plugin](../examples/notice-plugin/) — thông báo ở đầu trang, một dòng dưới sản phẩm và màn cấu hình.
   - [simple-template](../examples/simple-template/) — giao diện nhỏ nhất dùng được.
   - [shipping-service](../examples/shipping-service/) — dịch vụ báo phí giao hàng theo cân nặng.
3. Đọc trang của loại bạn chọn, rồi [Cài, cập nhật và gỡ](./install-extension_vi.md).

## Đặt tên cho tiện ích

Mỗi tiện ích có một mã riêng, ghi ở `configKey`. Hãy chọn kỹ vì **không đổi được về sau**: đổi mã là thành một tiện ích khác.

- **Chữ cái đứng đầu**, sau đó là chữ, số, `_` hoặc `-`; dài từ 2 tới 32 ký tự.
- **Không trùng** với tiện ích có sẵn (`CashPayment`, `ShippingStandard`, `AddressVN`, `GoogleCaptcha`, `ProductRating`, `GP247Front`) hoặc tiện ích
  khác trên site.
- **Không bắt đầu bằng mã của tiện ích khác kèm `_`** — có `Shop` rồi thì `Shop_notice` bị từ chối, vì cấu hình của hai bên sẽ lẫn vào nhau.

## Hỏi & Đáp (Q&A)

**Câu 1: Tôi không biết lập trình thì làm được gì?**

→ Nếu biết HTML và CSS, bạn làm được giao diện và plugin khai báo. Chỉ cần một dòng thông báo thì không phải làm plugin: vào **Khối bố cục** trong
trang quản trị, thêm khối loại `html`.

**Câu 2: Plugin của S-Cart bản PHP có dùng được không?**

→ Không. Plugin PHP là mã PHP nên không chạy ở đây, và gói không khai `rust` trong `platforms` bị từ chối. Nghiệp vụ thì chung, nên bạn có thể
viết lại theo một trong bốn loại trên.

**Câu 3: Tôi muốn plugin có màn cấu hình và hiện giá trị đó ra trang bán hàng. Làm loại nào?**

→ Plugin khai báo là đủ: xem [Thêm màn cấu hình và ảnh](./create-plugin_vi.md#bước-6--thêm-màn-cấu-hình-và-ảnh). Nếu chỉ cần đổi màu hoặc một câu chữ trong giao diện của bạn thì dùng tuỳ
chọn của giao diện.

**Câu 4: Tiện ích tôi làm có phải gửi cho ai duyệt không?**

→ Không, khi bạn dùng cho site của mình. Bạn tự tạo khoá, tự ký và tự khai khoá đó là tin cậy.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-30 · ✍️ **Tác giả (Author):** GP247</sub>
