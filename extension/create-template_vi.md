> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./create-template.md) · [🇯🇵 日本語](./create-template_ja.md)

# Tạo giao diện cửa hàng

## Giới thiệu
Giao diện (template) quyết định trang bán hàng trông thế nào. Trang này dành cho người biết HTML và CSS. Đọc xong, bạn làm được một giao diện nhỏ, cài lên site, đổi
màu trong trang quản trị, rồi thay dần từng trang.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Khách mở<br/>một trang"] --> B["Giao diện<br/>của bạn có<br/>trang đó?"]
    B -->|"có"| C["Dùng trang<br/>của bạn"]
    B -->|"không"| D["Dùng trang<br/>có sẵn"]
```

- **Không phải làm đủ 26 trang.** Trang nào bạn không làm thì S-Cart dùng trang có sẵn, đặt trong khung (`layout.html`) của bạn.
- **Bản hoàn chỉnh** của giao diện trong trang này: [examples/simple-template](../examples/simple-template/).
- **Giao diện chỉ là dữ liệu**: HTML, CSS, ảnh, JavaScript chạy ở trình duyệt. Không có mã chạy trên máy chủ.

## Gói gồm những gì

```text
simple-template/
├── gp247.json               mô tả giao diện (bắt buộc)
├── views/
│   ├── layout.html          khung chung của mọi trang
│   └── screen/home.html     trang chủ
└── public/
    └── css/simple.css       CSS, ảnh, font, JavaScript
```

## Bước 1 — Viết `gp247.json`

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "template",
    "configGroup": "Templates",
    "configKey": "SimpleShop",
    "configCode": "SimpleShop",
    "name": "Simple shop",
    "version": "1.0.0",
    "auth": "Your name",
    "link": "https://example.com",
    "jinja": {
        "dataMap": "1",
        "screens": ["screen/home"],
        "options": [
            { "key": "primary_color", "type": "color", "label": "theme.primary_color", "default": "#0f766e" }
        ]
    }
}
```

| Khoá trong `jinja` | Nghĩa |
|---|---|
| `dataMap` | Phiên bản của bộ dữ liệu S-Cart đưa cho các trang. Hiện là `"1"` |
| `screens` | Các trang gói này có, viết không kèm `.html` |
| `blocks` | Các khối gói này có trong `views/blocks/`, nếu có |
| `options` | Những gì chủ site đổi được: `text`, `color`, `boolean`, `number`, `select` (kèm `choices`) |

Các khoá còn lại giống [plugin khai báo](./create-plugin_vi.md#bước-1--viết-gp247json). Giao diện có JavaScript (file `.js` hoặc thẻ `<script>`) thì thêm
`"permissions": ["storefront.scripts"]`.

`label` là khoá dịch, hiện bằng ngôn ngữ của người quản trị. `theme.primary_color` là khoá có sẵn. Muốn dùng chữ của bạn thì đặt khoá dạng `ext.<configKey>.<tên>`, viết chữ trong
`lang/en.json`, `lang/vi.json`… của gói, và khai quyền `lang`. Không khai quyền đó thì chữ không được dùng.

## Bước 2 — Viết khung chung

Chép [layout.html](../examples/simple-template/views/layout.html) của gói mẫu rồi sửa. Những phần không nên bỏ:

| Dòng | Vì sao |
|---|---|
| `{% block main %}{% endblock %}` | Nội dung từng trang nằm ở đây. Thiếu thì mọi trang trống |
| `{% block head %}{% endblock %}` | Một số trang thêm phần riêng vào `<head>` |
| `{% include "common/meta_head.html" %}` | Tiêu đề, mô tả và dữ liệu cho máy tìm kiếm |
| `{{ blocks.header }}`, `top`, `left`, `center`, `right`, `bottom`, `footer` | Chỗ đặt khối. Thiếu vị trí nào thì khối đặt ở đó không hiện |
| `{% include "common/notice.html" %}` | Thông báo như "đã thêm vào giỏ" |
| `asset('gp247-components.css')` | CSS cơ bản cho những trang bạn chưa làm. Đổi màu, bo góc bằng các biến ở đầu file, như `--gp247-color-primary`, `--gp247-radius` |

`{% include %}` lấy file của bạn trước, không có thì lấy file có sẵn. Muốn thay menu, chỉ cần tạo `views/common/menu.html` trong gói.

## Bước 3 — Viết trang chủ và CSS

`views/screen/home.html` nối vào khung bằng `extends`, rồi điền vào khối `main`:

```html
{% extends "layout.html" %}
{% block main %}
<section class="simple-hero">
  <h1>{{ store.title }}</h1>
  {%- if store.description %}<p>{{ store.description }}</p>{% endif %}
</section>
{%- if block_data is defined and block_data %}
{%- for name in block_data|list|sort if name not in placed_blocks %}
{% include "blocks/" ~ name ~ ".html" ignore missing %}
{%- endfor %}
{%- endif %}
{% endblock %}
```

Đoạn `for` hiện sản phẩm mới và các phần khác mà cửa hàng có sẵn cho trang chủ.

File trong `public/` lấy địa chỉ bằng `asset`, đường dẫn tính từ `public/`:

```html
<link rel="stylesheet" href="{{ asset('css/simple.css') }}">
```

Giá trị chủ site đã chọn nằm ở `theme.options`:

```html
<style>:root { --simple-primary: {{ theme.options.primary_color }}; }</style>
```

## Bước 4 — Ký, cài, chọn giao diện

1. [Ký gói](./sign-package_vi.md) và nén.
2. Tải lên ở **Tiện ích mở rộng**, bấm **Xem xét**, rồi **Duyệt và kích hoạt**. Cửa hàng **chưa** đổi giao diện.
3. Mở **Tuỳ chỉnh giao diện** (`/gp247_admin/theme`), bấm **Dùng cho cửa hàng này** ở giao diện của bạn.
4. Cũng ở màn đó, mở giao diện của bạn để đổi màu.
5. Mở lần lượt trang chủ, một sản phẩm, giỏ hàng, thanh toán, đăng nhập và một địa chỉ không tồn tại.

![Màn Tuỳ chỉnh giao diện: GP247Front đang dùng, bên cạnh là Simple shop với nút Dùng cho cửa hàng này](./images/create-template-choose_vi.png)

![Tuỳ chỉnh Simple shop 1.0.0: ô Màu chính với giá trị mặc định #0f766e và nút Lưu lại](./images/create-template-options_vi.png)

![Trang chủ với giao diện mẫu: thanh trên màu xanh, tên cửa hàng ở giữa và hàng sản phẩm mới](./images/create-template-result_vi.png)

> ⚠️ **Lưu ý:** khối bố cục được đặt cho từng giao diện. Sau khi đổi, các khối cũ ghi "không hiển thị với giao diện hiện tại"; đặt lại ở **Khối bố cục**.

## Thay thêm trang khác

Tạo file đúng tên trong `views/`, rồi thêm vào `screens`. Cách nhanh nhất là chép trang có sẵn trong mã nguồn S-Cart và sửa:

| Trang có sẵn | Nằm ở |
|---|---|
| Khung, trang chủ, trang nội dung, trang 404 | `crates/front/resources/theme/base/` |
| Sản phẩm, giỏ hàng, thanh toán, tài khoản | `crates/shop/resources/theme/base/` |
| Giao diện đi kèm S-Cart | `templates/GP247Front/` |

| Trang | Tên trong `screens` | Biến chính |
|---|---|---|
| Danh sách sản phẩm | `screen/shop_product_list` | `products`, `category`, `brand`, `filter_sort` |
| Chi tiết sản phẩm | `screen/shop_product_detail` | `product`, `productRelation`, `cart_add_url` |
| Tìm kiếm | `screen/shop_search` | `products`, `search_keyword` |
| Giỏ hàng | `screen/shop_cart` | `cart`, `cart_urls` |
| Thanh toán, xác nhận | `screen/shop_checkout`, `screen/shop_checkout_confirm` | `step`, `dataTotal`, `checkout_urls` |
| Đặt hàng xong | `screen/shop_order_success` | `orderInfo` |
| Tài khoản | `account/index`, `account/order_list`, `account/order_detail`… | `customer`, `orders`, `order` |
| Đăng nhập, đăng ký | `auth/login`, `auth/register`, `auth/forgot`, `auth/shop_reset` | `auth_urls` |
| Trang nội dung, không tìm thấy | `screen/page_detail`, `screen/notfound` | `page`, `msg` |

Danh sách đầy đủ, kèm dữ liệu mẫu của từng trang: `crates/front/resources/datamap/datamap.json`. Các biến và hàm dùng chung giống
[bảng ở trang plugin](./create-plugin_vi.md#dữ-liệu-và-hàm-dùng-trong-khối), trừ `plugin`, cộng `csrf_field()`.

Hai trang có **chỗ cho plugin**; tự viết trang đó thì in kèm dòng này, nếu không nội dung của plugin sẽ mất:

| Trang | Dòng cần có |
|---|---|
| `screen/shop_product_detail` | `{{ hooks.shop_product_detail_bottom }}` |
| `account/order_detail` | `{{ hooks.shop_order_detail_bottom }}` |

Mọi form `POST` phải có `{{ csrf_field() }}`. Thiếu thì form bị từ chối khi khách bấm gửi.

> 💡 **Mẹo:** trang giỏ hàng và thanh toán phức tạp nhất. Hãy để lại sau cùng; dùng trang có sẵn và chỉnh bằng CSS thường là đủ.

## Điều kiện & ràng buộc (hiểu trước khi thao tác)

- **Đọc một biến không có thì gói bị từ chối lúc cài**, kèm tên biến và tên file. Nhờ vậy lỗi gõ nhầm không tới tay khách.
- **Mọi trang trong gói được dựng thử bằng dữ liệu mẫu khi cài.** Trang nào lỗi hoặc chạy quá lâu thì gói bị từ chối.
- **File trong `public/` phải thuộc các loại**: `css js mjs map png jpg jpeg gif webp avif svg ico woff woff2 ttf otf json txt`.
- **Giới hạn cỡ gói** giống plugin khai báo: 25 MB khi nén, 20 MB khi giải nén, 2 MB mỗi file.
- **Giao diện đang được một cửa hàng dùng thì không tắt, không gỡ được** (`template_in_use`). Chọn giao diện khác trước.

## Hỏi & Đáp (Q&A)

**Câu 1: Tôi chỉ muốn đổi vài màu của giao diện có sẵn, có phải làm gói không?**

→ Không. Mở **Tuỳ chỉnh giao diện** và đổi ở đó.

**Câu 2: Sửa thẳng giao diện GP247Front được không?**

→ Đừng sửa tại chỗ: bản cập nhật S-Cart mang theo GP247Front mới hơn. Chép thư mục `templates/GP247Front`, đổi `configKey` và `name`, rồi ký thành giao diện của bạn.

**Câu 3: Chưa ưng giao diện mới, quay lại thế nào?**

→ Ở **Tuỳ chỉnh giao diện**, bấm **Dùng cho cửa hàng này** ở giao diện cũ. Khối đã đặt cho giao diện cũ hiện lại như trước.

**Câu 4: Dùng font hoặc thư viện từ trang khác được không?**

→ Được. Hãy khai địa chỉ đó ở `storefront.external_origins` để chủ site biết. Nhưng nên chép file vào `public/`: trang mở nhanh hơn và không phụ thuộc nơi khác.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-30 · ✍️ **Tác giả (Author):** GP247</sub>
