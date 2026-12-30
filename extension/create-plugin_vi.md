> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./create-plugin.md) · [🇯🇵 日本語](./create-plugin_ja.md)

# Tạo plugin khai báo

## Giới thiệu
Plugin khai báo là một gói chỉ gồm dữ liệu: HTML, CSS, ảnh, chữ theo ngôn ngữ và một file mô tả. Trang này dành cho người biết HTML và CSS. Đọc xong, bạn làm
được một plugin hiện thông báo trên trang bán hàng, có màn cấu hình riêng, từ thư mục trống tới lúc khách nhìn thấy.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Viết<br/>gp247.json"] --> B["Viết khối<br/>và chữ"] --> C["Ký, nén"] --> D["Tải lên,<br/>duyệt quyền"] --> E["Đặt khối"]
```

- **Bản hoàn chỉnh** của plugin trong trang này: [examples/notice-plugin](../examples/notice-plugin/).
- **Không cần khởi động lại gì.** Cài xong là chạy; tắt hay gỡ thì khối biến mất sau khoảng một giây.
- **Khối bị lỗi thì chỉ khối đó không hiện**, trang vẫn mở bình thường.

## Trong trang này
- [Gói gồm những gì](#gói-gồm-những-gì) — cây thư mục và file được phép
- [Bước 1](#bước-1--viết-gp247json) tới [Bước 5](#bước-5--đặt-khối-lên-trang) — làm plugin mẫu
- [Bước 6](#bước-6--thêm-màn-cấu-hình-và-ảnh) — thêm màn cấu hình và ảnh, ra bản mới
- [Dữ liệu và hàm dùng trong khối](#dữ-liệu-và-hàm-dùng-trong-khối)
- [Điều kiện & ràng buộc](#điều-kiện--ràng-buộc-hiểu-trước-khi-thao-tác)

## Gói gồm những gì

```text
notice-plugin/
├── gp247.json                                  mô tả plugin (bắt buộc)
├── views/
│   ├── blocks/shop_notice.html                 khối, chủ site tự đặt vị trí
│   └── hooks/shop_product_detail_bottom.html   tự hiện dưới mỗi sản phẩm
├── lang/
│   ├── en.json                                 chữ tiếng Anh
│   ├── ja.json                                 chữ tiếng Nhật
│   └── vi.json                                 chữ tiếng Việt
└── public/
    └── img/bell.svg                            ảnh, CSS, font (thêm ở Bước 6)
```

Lệnh ký tạo thêm `checksums.json` và `signature`. File nằm ngoài các chỗ này, kể cả `README.md`, làm gói bị từ chối.

## Bước 1 — Viết `gp247.json`

Tạo `notice-plugin/gp247.json`:

```json
{
    "manifestVersion": 1,
    "platforms": ["rust"],
    "tier": "declarative",
    "configGroup": "Plugins",
    "configKey": "ShopNotice",
    "configCode": "ShopNotice",
    "name": "Shop notice",
    "version": "1.0.0",
    "auth": "Your name",
    "link": "https://example.com",
    "storeScope": "store",
    "permissions": ["storefront.blocks", "lang"]
}
```

| Khoá | Nghĩa |
|---|---|
| `manifestVersion`, `platforms`, `tier`, `configGroup` | Chép nguyên như trên |
| `configKey` | Mã của plugin, không đổi được về sau. Xem [cách đặt tên](./extension-introduction_vi.md#đặt-tên-cho-tiện-ích) |
| `configCode` | Nhóm của plugin. Không thuộc nhóm nào thì ghi giống `configKey` |
| `name`, `auth`, `link` | Tên, tác giả, trang web: để hiển thị |
| `version` | Chỉ gồm số: `1.0` hoặc `1.0.0`. Mỗi bản mới phải lớn hơn bản trước |
| `storeScope` | `store`: bật, tắt riêng cho từng cửa hàng. `global`: một công tắc cho cả site |
| `permissions` | Những gì plugin dùng tới. Chủ site đọc danh sách này rồi mới duyệt |

Khoá không bắt buộc:

| Khoá | Nghĩa |
|---|---|
| `requireCore` | Dòng S-Cart mà plugin chạy được, ví dụ `["1.x"]` hoặc `["1.0", "1.1"]`. Site khác dòng thì không cài được. Bỏ trống là không giới hạn |
| `requireGp247Extensions` | Mã các tiện ích phải có trước |
| `minUpdateFrom` | Bản cũ nhất được cập nhật thẳng lên bản này |

Các quyền của plugin khai báo:

| Quyền | Cần khi |
|---|---|
| `storefront.blocks` | Có file trong `views/` |
| `lang` | Có file trong `lang/` |
| `admin.menu`, `admin.config` | Có mục menu, có form cấu hình |
| `storefront.scripts` | Có JavaScript: file `.js` trong `public/`, thẻ `<script>`, `<iframe>`, thuộc tính như `onclick` |
| `storefront.external_origins` | Khối có địa chỉ ngoài, kể cả một link. Viết dạng `{"storefront.external_origins": ["https://cdn.example.com"]}` |

Dùng mà không khai thì gói bị từ chối (`permission_undeclared`). Chỉ khai địa chỉ `https://`.

## Bước 2 — Viết khối và chữ

1. Tạo `views/blocks/shop_notice.html`. Tên file là tên khối: chữ thường, số và `_`.

   ```html
   {#- A layout block. The shop owner places it: Layout blocks > type "view" > shop_notice. -#}
   <style>
   .shop-notice { margin: 0; padding: .75rem 1rem; background: #fef3c7; color: #78350f; text-align: center; }
   .shop-notice a { color: inherit; font-weight: 600; }
   </style>
   <p class="shop-notice">
     {{ t('ext.ShopNotice.message', store=store.name) }}
     {%- if store.phone %} <a href="tel:{{ store.phone }}">{{ store.phone }}</a>{% endif %}
   </p>
   ```

2. Tạo `views/hooks/shop_product_detail_bottom.html`. Tên file là tên **điểm gắn**, phải viết đúng:

   ```html
   {#- Shows below every product, without being placed. `product` is the product of the page. -#}
   <p class="shop-notice-product">{{ t('ext.ShopNotice.ask', product=product.name) }}</p>
   ```

   Các trang có sẵn dùng hai điểm gắn:

   | Điểm gắn | Hiện ở đâu | Biến có thêm |
   |---|---|---|
   | `shop_product_detail_bottom` | Dưới mỗi sản phẩm | `product` |
   | `shop_order_detail_bottom` | Dưới chi tiết đơn hàng, trong tài khoản của khách | `order`, ví dụ `order.id` |

3. Tạo `lang/en.json`, rồi `lang/vi.json`, `lang/ja.json` với cùng các khoá. Mọi khoá phải bắt đầu bằng `ext.<configKey>.`; khoá khác bị bỏ qua. Chỗ thay đổi viết là `:tên`:

   ```json
   {
       "ext.ShopNotice.message": "Welcome to :store. Questions? Call us.",
       "ext.ShopNotice.ask": "Want to know more about :product? We are happy to help."
   }
   ```

   Luôn có `en.json`: ngôn ngữ nào thiếu chữ thì dùng tiếng Anh. Chữ tiếng Việt và tiếng Nhật có trong [gói mẫu](../examples/notice-plugin/lang/).

## Bước 3 — Ký và nén

Làm theo [Tạo khoá và ký gói](./sign-package_vi.md). Lần đầu phải tạo khoá và khai khoá đó là tin cậy trên site.

## Bước 4 — Cài và duyệt quyền

1. Trong trang quản trị, mở **Tiện ích mở rộng** (`/gp247_admin/extension`), chọn file `.zip` ở ô **Tải gói lên**, bấm **Gửi file**.
2. Ở dòng của plugin, bấm **Xem xét**. Trang này liệt kê các quyền plugin xin.
3. Bấm **Duyệt và kích hoạt**. Lần đầu duyệt thì plugin được bật luôn.

![Trang xem xét ShopNotice 1.0.0: hai quyền plugin xin là thêm văn bản và thêm khối vào trang cửa hàng, dưới là nút Duyệt và kích hoạt, Từ chối](./images/create-plugin-review_vi.png)

Mở một trang sản phẩm: dòng chữ "Want to know more about…" đã hiện ở dưới.

## Bước 5 — Đặt khối lên trang

Khối trong `views/blocks` chưa hiện cho tới khi bạn chọn chỗ:

1. Mở **Khối bố cục** (`/gp247_admin/layout_block`).
2. Trong **Tạo bố cục**: đặt tên, chọn loại `view`, vị trí `top`, để dấu ở **Tất cả trang**, chọn nội dung `shop_notice`.
3. Bấm **Thêm mới**, rồi mở trang chủ.

![Form Tạo bố cục đã điền: tên Thông báo cửa hàng, loại view, vị trí top, đánh dấu Tất cả trang, nội dung shop_notice, nút Thêm mới ở cuối](./images/create-plugin-block_vi.png)

> ⚠️ **Lưu ý:** khối đặt cho **giao diện đang dùng**. Đổi sang giao diện khác thì phải đặt lại. Phần gắn dưới sản phẩm (`views/hooks`) thì không bị.

## Bước 6 — Thêm màn cấu hình và ảnh

Tới đây plugin đã chạy. Bước này ra bản `1.1.0`: chủ site tự sửa câu thông báo và chọn màu trong trang quản trị, không cần viết mã.

1. Trong `gp247.json`, đổi `version` thành `1.1.0`, thêm hai quyền và phần `admin`:

   ```json
   "permissions": ["storefront.blocks", "lang", "admin.menu", "admin.config"],
   "admin": {
       "menu": [
           { "key": "settings", "label": "ext.ShopNotice.menu", "parent": "extension", "order": 90 }
       ],
       "config": {
           "sections": [
               {
                   "id": "main",
                   "title": "ext.ShopNotice.menu",
                   "fields": [
                       { "key": "message", "label": "ext.ShopNotice.field_message", "type": "text", "default": "" },
                       {
                           "key": "tone",
                           "label": "ext.ShopNotice.field_tone",
                           "type": "select",
                           "default": "calm",
                           "options": [
                               { "value": "calm", "label": "ext.ShopNotice.tone_calm" },
                               { "value": "urgent", "label": "ext.ShopNotice.tone_urgent" }
                           ]
                       }
                   ]
               }
           ]
       }
   }
   ```

2. Thêm chữ cho năm nhãn mới vào các file trong `lang/`. Chép từ [gói mẫu](../examples/notice-plugin/lang/).
3. Đặt một ảnh vào `public/img/bell.svg`.
4. Trong `views/blocks/shop_notice.html`, thay cả thẻ `<p>` để khối dùng cấu hình và ảnh:

   ```html
   <p class="shop-notice shop-notice-{{ plugin.config.tone }}">
     <img src="{{ asset('img/bell.svg') }}" alt="" width="20" height="20">
     {{ plugin.config.message or t('ext.ShopNotice.message', store=store.name) }}
     {%- if store.phone %} <a href="tel:{{ store.phone }}">{{ store.phone }}</a>{% endif %}
   </p>
   ```

   CSS cho hai màu `shop-notice-calm` và `shop-notice-urgent` có trong [gói mẫu](../examples/notice-plugin/views/blocks/shop_notice.html).

5. Ký lại rồi tải lên. Quyền đã đổi nên bản mới chờ bạn duyệt; trong lúc chờ, bản `1.0.0` vẫn chạy.
6. Mở mục **Thông báo của cửa hàng** trong menu của trang quản trị, nhập một câu, bấm **Lưu lại**, rồi xem lại trang chủ.

![Màn cấu hình Thông báo của cửa hàng: ô nội dung thông báo, ô chọn màu và nút Lưu lại](./images/create-plugin-settings_vi.png)

![Trang chủ cửa hàng, dưới banner là dòng thông báo nền vàng có hình chuông, câu vừa nhập và số điện thoại](./images/create-plugin-result_vi.png)

**Các kiểu trường**

| `type` | Khối nhận được |
|---|---|
| `text`, `textarea` | Chữ. Mã HTML trong đó in ra thành chữ thường |
| `number` | Số nguyên |
| `bool` | Đúng hoặc sai: `{% if plugin.config.on %}…{% endif %}` |
| `select` | Một trong các `value` của `options` |
| `secret` | Không nhận được gì. Giá trị được mã hoá và không bao giờ ra trang bán hàng |

- **Chưa lưu thì khối dùng `default`.**
- **Mỗi cửa hàng có giá trị riêng.** Trường dùng chung cho cả site thì thêm `"scope": "global"`.
- **Giá trị đưa vào link hoặc CSS thì dùng `select`**, đừng dùng `text`: chống chèn mã HTML không làm một link lạ thành an toàn.

**File trong `public/`** lấy địa chỉ bằng `asset`, đường dẫn tính từ `public/`. Tắt plugin thì các file đó cũng không tải được nữa. Có file `.js` thì phải khai quyền
`storefront.scripts`.

## Dữ liệu và hàm dùng trong khối

File trong `views/` viết bằng cú pháp Jinja: `{{ … }}` in giá trị, `{% … %}` là điều kiện và vòng lặp. Mọi giá trị in ra đều được chống chèn mã HTML.

| Biến | Có gì |
|---|---|
| `store` | `name`, `title`, `description`, `logo_url`, `email`, `phone`, `address`, `locale` |
| `customer`, `is_logged_in` | Khách đang đăng nhập: `name`, `email` |
| `currency`, `languages`, `currencies` | Tiền tệ đang hiện, danh sách để chuyển đổi |
| `links`, `pages`, `banners` | Menu, trang nội dung, banner |
| `categories_tree`, `cart_summary` | Cây danh mục; giỏ hàng: `count`, `total` |
| `plugin` | `key`, `version` và `config.<tên trường>` của chính plugin này |

| Hàm | Ví dụ |
|---|---|
| `t(khoá, tên=giá trị)` | `{{ t('ext.ShopNotice.message', store=store.name) }}` |
| `asset(đường dẫn)` | `{{ asset('img/bell.svg') }}`: file trong `public/` của plugin |
| `route(tên, …)` | `{{ route('front.home') }}`, `{{ route('cart') }}` |
| `\|money` | `{{ product.price_final\|money }}` |

In một giá trị không tồn tại là lỗi, và khối sẽ không hiện. Không chắc có thì kiểm trước: `{% if customer is defined %}…{% endif %}`.
Tên trường trong `plugin.config` gõ sai cũng vậy.

## Điều kiện & ràng buộc (hiểu trước khi thao tác)

- **Gói không quá 25 MB khi nén, 20 MB khi giải nén, 2 MB mỗi file, 2000 file.** File HTML và file ngôn ngữ tối đa 256 KB. Giới hạn này giữ cho một gói hỏng không
  chiếm hết đĩa và bộ nhớ.
- **Tên file chỉ gồm chữ không dấu, số, `_`, `-`, `.`** và không bắt đầu bằng dấu chấm.
- **Khối không gọi được mạng, không đọc được file, không chạy lâu.** Khối chạy trong một tiến trình riêng, có giới hạn thời gian và bộ nhớ.
- **Khối không có danh sách sản phẩm tuỳ ý**: chỉ có các biến ở bảng trên và biến của điểm gắn. Cần nhiều hơn thì làm [plugin viết bằng Rust](./create-rust-plugin_vi.md).
- **Hai khối trùng tên**: khối của giao diện thắng, rồi tới khối có sẵn của S-Cart, sau cùng là khối của plugin. Hãy đặt tên có tiền tố riêng.

## Hỏi & Đáp (Q&A)

**Câu 1: Tôi đã cài và bật mà không thấy khối.**

→ Kiểm lần lượt: đã đặt khối ở **Khối bố cục** chưa; khối có đúng giao diện đang dùng không; khối có lỗi không. Lỗi được ghi trong nhật ký máy chủ:
`docker compose logs --since 10m web`, tìm mã của plugin.

**Câu 2: Trang quản trị hiện `ext.ShopNotice.menu` thay vì chữ.**

→ Thiếu khoá đó trong `lang/en.json`, hoặc khoá không bắt đầu bằng `ext.<configKey>.`.

**Câu 3: Chủ site sửa chữ của plugin được không?**

→ Hiện trang quản trị chưa có màn sửa chữ. Hãy sửa file trong `lang/` rồi ra bản mới. Chữ mà chủ site cần đổi thường xuyên thì làm thành một trường trong
màn cấu hình, như ở Bước 6.

**Câu 4: Sửa một chữ có phải ký lại không?**

→ Có. Tăng `version`, ký lại rồi tải lên. Quyền không đổi thì bản mới chạy ngay, không phải duyệt.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-30 · ✍️ **Tác giả (Author):** GP247</sub>
