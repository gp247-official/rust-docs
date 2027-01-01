> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./api-reference-front.md) · [🇯🇵 日本語](./api-reference-front_ja.md)

# Tra cứu API v2 — Cửa hàng (Front)

## Giới thiệu
Mọi endpoint dưới `api/v2/front` — cửa hàng, tài khoản khách hàng, giỏ hàng và đặt hàng — kèm ai được gọi, tham số, ví dụ gọi và kết quả trả về.

Mới dùng API? Bắt đầu với [Bắt đầu nhanh](./api-quickstart_vi.md). Từng mã lỗi được giải thích ở [Xử lý sự cố](./api-troubleshooting_vi.md).

> ℹ️ Trang này được sinh từ openapi.json bằng tools/openapi-to-markdown.mjs, không sửa tay.

## Mục lục

- [Front · Thông tin site](#front--thông-tin-site) — Site có những gì: phiên bản API, gói đã cài, ngôn ngữ và cửa hàng.
- [Front · Danh mục sản phẩm](#front--danh-mục-sản-phẩm) — Sản phẩm, danh mục và thương hiệu mà cửa hàng của tên miền đang gọi hiển thị.
- [Front · Nội dung](#front--nội-dung) — Banner và trang nội dung của cửa hàng.
- [Front · Đăng nhập & phiên](#front--đăng-nhập--phiên) — Khách đăng nhập, làm mới token và danh sách các thiết bị đang đăng nhập.
- [Front · Tài khoản khách hàng](#front--tài-khoản-khách-hàng) — Đăng ký, lấy lại mật khẩu, hồ sơ, sổ địa chỉ và xác minh email của khách hàng đang đăng nhập.
- [Front · Giỏ hàng](#front--giỏ-hàng) — Giỏ hàng của khách đã đăng nhập hoặc của khách vãng lai (cart token).
- [Front · Đặt hàng](#front--đặt-hàng) — Chọn địa chỉ, giao hàng và thanh toán, xem tổng tiền và đặt đơn.
- [Front · Đơn hàng](#front--đơn-hàng) — Đơn hàng của khách hàng (hoặc của khách vãng lai có token truy cập đơn): danh sách, chi tiết, thanh toán và huỷ đơn.
- [Đối tượng dữ liệu](#đối-tượng-dữ-liệu)

## Front · Thông tin site

Site có những gì: phiên bản API, gói đã cài, ngôn ngữ và cửa hàng.

### Mô tả API — `GET /api/v2/front/meta`

Trả về phiên bản API, các gói GP247 đã cài (chỉ tên), các ngôn ngữ đang bật, ngôn ngữ mặc định và cửa hàng phục vụ tên miền đang gọi. Công khai.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/meta" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [Meta](#meta)

```json
{
  "data": {
    "api_version": "2",
    "packages": [
      "gp247/core",
      "gp247/front",
      "gp247/shop"
    ],
    "languages": [
      "en",
      "vi"
    ],
    "locale": "en",
    "store_id": "1"
  }
}
```

## Front · Danh mục sản phẩm

Sản phẩm, danh mục và thương hiệu mà cửa hàng của tên miền đang gọi hiển thị.

### Lấy một thương hiệu — `GET /api/v2/front/brand/detail/{id}`

Trả về một thương hiệu đang bật. Công khai; thương hiệu đã tắt trả 404.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/brand/detail/123" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [Brand](#brand)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "name": "Acme",
    "alias": "acme",
    "image": "/data/brand/acme.png",
    "url": "https://acme.example.com",
    "sort": 0,
    "status": 1,
    "store_id": "1",
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00"
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Danh sách thương hiệu — `GET /api/v2/front/brand/list`

Trả về các thương hiệu đang bật, theo từng trang. Sắp xếp theo sort hoặc name, tìm theo tên. Công khai.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `page[number]` | query | `integer` | Trang cần đọc, bắt đầu từ 1. |
| `page[size]` | query | `integer` | Số dòng mỗi trang (mặc định 20, tối đa 100). |
| `filter` | query | `object` | filter[&lt;tên&gt;]=giá trị: tên dùng được nằm trong mô tả của từng địa chỉ; tên lạ hoặc giá trị sai kiểu thì 422 |
| `sort` | query | `string` | &lt;name&gt; tăng dần, -&lt;name&gt; giảm dần; tên không có = 422 |
| `q` | query | `string` | Từ khoá tìm kiếm |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/brand/list" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: danh sách [Brand](#brand) — kèm `meta` (phân trang) và `links`.

```json
{
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 135,
    "last_page": 7,
    "next_after": "MjAyNi0xMC0zMSAwODowMDowMHw5ZjBj",
    "has_more": true,
    "sync_until": "2026-10-31T08:00:00+00:00"
  },
  "links": {
    "first": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=1&page%5Bsize%5D=20",
    "last": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=7&page%5Bsize%5D=20",
    "prev": null,
    "next": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=2&page%5Bsize%5D=20"
  },
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "name": "Acme",
      "alias": "acme",
      "image": "/data/brand/acme.png",
      "url": "https://acme.example.com",
      "sort": 0,
      "status": 1,
      "store_id": "1",
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00"
    }
  ]
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Lấy một danh mục — `GET /api/v2/front/category/detail/{id}`

Trả về một danh mục đang hiển thị trên cửa hàng. Công khai.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/category/detail/123" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [Category](#category)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "alias": "t-shirts",
    "name": "T-shirts",
    "keyword": "t-shirt",
    "description": "All our T-shirts.",
    "image": "/data/category/tshirts.jpg",
    "parent": null,
    "top": 1,
    "sort": 0,
    "status": 1,
    "store_id": "1",
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00"
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Danh sách danh mục — `GET /api/v2/front/category/list`

Trả về các danh mục cửa hàng hiển thị, theo từng trang, bằng ngôn ngữ chọn qua ?lang=. Lọc theo danh mục cha hoặc top, sắp xếp theo sort hoặc created_at, tìm theo tên. Công khai.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `page[number]` | query | `integer` | Trang cần đọc, bắt đầu từ 1. |
| `page[size]` | query | `integer` | Số dòng mỗi trang (mặc định 20, tối đa 100). |
| `filter` | query | `object` | filter[&lt;tên&gt;]=giá trị: tên dùng được nằm trong mô tả của từng địa chỉ; tên lạ hoặc giá trị sai kiểu thì 422 |
| `sort` | query | `string` | &lt;name&gt; tăng dần, -&lt;name&gt; giảm dần; tên không có = 422 |
| `q` | query | `string` | Từ khoá tìm kiếm |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/category/list" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: danh sách [Category](#category) — kèm `meta` (phân trang) và `links`.

```json
{
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 135,
    "last_page": 7,
    "next_after": "MjAyNi0xMC0zMSAwODowMDowMHw5ZjBj",
    "has_more": true,
    "sync_until": "2026-10-31T08:00:00+00:00"
  },
  "links": {
    "first": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=1&page%5Bsize%5D=20",
    "last": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=7&page%5Bsize%5D=20",
    "prev": null,
    "next": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=2&page%5Bsize%5D=20"
  },
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "alias": "t-shirts",
      "name": "T-shirts",
      "keyword": "t-shirt",
      "description": "All our T-shirts.",
      "image": "/data/category/tshirts.jpg",
      "parent": null,
      "top": 1,
      "sort": 0,
      "status": 1,
      "store_id": "1",
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00"
    }
  ]
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Lấy một sản phẩm — `GET /api/v2/front/product/detail/{id}`

Trả về một sản phẩm đang bán trên cửa hàng kèm nội dung HTML, ảnh phụ, lựa chọn thuộc tính và tình trạng còn hàng. Công khai; sản phẩm bị ẩn trả 404.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |
| `include` | query | `string` | Bản ghi liên quan muốn kèm theo, cách nhau bằng dấu phẩy (một cấp, tối đa 3): images, brand (chỉ thương hiệu đang bật), categories (chỉ danh mục đang hiện). Giá trị khác thì 422. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/product/detail/123" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [Product](#product)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "sku": "TSHIRT-RED-M",
    "alias": "red-t-shirt",
    "name": "Red T-shirt",
    "keyword": "t-shirt, red",
    "description": "Soft cotton T-shirt.",
    "content": "<p>Soft cotton T-shirt.</p>",
    "image": "/data/product/tshirt.jpg",
    "images": [
      "/data/product/tshirt-2.jpg"
    ],
    "price": 200000,
    "price_final": 180000,
    "tax_id": "auto",
    "kind": 0,
    "product_type": "physical",
    "brand_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "category_ids": [
      "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f"
    ],
    "minimum": 1,
    "weight": 0.3,
    "weight_class": "kg",
    "length": 30,
    "width": 20,
    "height": 2,
    "length_class": "cm",
    "date_available": "2026-11-01",
    "store_id": "1",
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00",
    "image_sizes": {
      "original": "https://shop.example.com/data/product/tshirt.jpg",
      "thumb": "https://shop.example.com/data/product/thumb/tshirt.jpg"
    },
    "stock_status": "in_stock",
    "attributes": [
      {
        "group_id": "1",
        "name": "Color",
        "required": true,
        "options": [
          {
            "value": "Red",
            "add_price": 0
          }
        ]
      }
    ],
    "cost": 120000,
    "stock": 15,
    "sold": 42,
    "status": 1,
    "approve": 1,
    "supplier_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "view": 310
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Danh sách sản phẩm — `GET /api/v2/front/product/list`

Trả về sản phẩm cửa hàng của tên miền đang gọi đang bán, theo trang, kèm giá bán thật (price_final), lựa chọn thuộc tính và tình trạng kho (không bao giờ có số tồn). Giá là null khi cửa hàng ẩn giá. Lọc: category_id, brand_id, kind, product_type, price_min, price_max; sắp theo price, created_at, sort hoặc sku; tìm theo SKU hoặc tên; fields[product] và include=images,brand,categories. Công khai, lưu tạm được. Cửa hàng ẩn giá thì price_min, price_max và sort=price trả 422.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `page[number]` | query | `integer` | Trang cần đọc, bắt đầu từ 1. |
| `page[size]` | query | `integer` | Số dòng mỗi trang (mặc định 20, tối đa 100). |
| `filter` | query | `object` | filter[&lt;tên&gt;]=giá trị: tên dùng được nằm trong mô tả của từng địa chỉ; tên lạ hoặc giá trị sai kiểu thì 422 |
| `sort` | query | `string` | &lt;name&gt; tăng dần, -&lt;name&gt; giảm dần; tên không có = 422 |
| `q` | query | `string` | Từ khoá tìm kiếm |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |
| `include` | query | `string` | Bản ghi liên quan muốn kèm theo, cách nhau bằng dấu phẩy (một cấp, tối đa 3): images, brand (chỉ thương hiệu đang bật), categories (chỉ danh mục đang hiện). Giá trị khác thì 422. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/product/list" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: danh sách [Product](#product) — kèm `meta` (phân trang) và `links`.

```json
{
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 135,
    "last_page": 7,
    "next_after": "MjAyNi0xMC0zMSAwODowMDowMHw5ZjBj",
    "has_more": true,
    "sync_until": "2026-10-31T08:00:00+00:00"
  },
  "links": {
    "first": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=1&page%5Bsize%5D=20",
    "last": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=7&page%5Bsize%5D=20",
    "prev": null,
    "next": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=2&page%5Bsize%5D=20"
  },
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "sku": "TSHIRT-RED-M",
      "alias": "red-t-shirt",
      "name": "Red T-shirt",
      "keyword": "t-shirt, red",
      "description": "Soft cotton T-shirt.",
      "content": "<p>Soft cotton T-shirt.</p>",
      "image": "/data/product/tshirt.jpg",
      "images": [
        "/data/product/tshirt-2.jpg"
      ],
      "price": 200000,
      "price_final": 180000,
      "tax_id": "auto",
      "kind": 0,
      "product_type": "physical",
      "brand_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "category_ids": [
        "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f"
      ],
      "minimum": 1,
      "weight": 0.3,
      "weight_class": "kg",
      "length": 30,
      "width": 20,
      "height": 2,
      "length_class": "cm",
      "date_available": "2026-11-01",
      "store_id": "1",
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00",
      "image_sizes": {
        "original": "https://shop.example.com/data/product/tshirt.jpg",
        "thumb": "https://shop.example.com/data/product/thumb/tshirt.jpg"
      },
      "stock_status": "in_stock",
      "attributes": [
        {
          "group_id": "1",
          "name": "Color",
          "required": true,
          "options": [
            {
              "value": "Red",
              "add_price": 0
            }
          ]
        }
      ],
      "cost": 120000,
      "stock": 15,
      "sold": 42,
      "status": 1,
      "approve": 1,
      "supplier_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "view": 310
    }
  ]
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

## Front · Nội dung

Banner và trang nội dung của cửa hàng.

### Lấy một banner — `GET /api/v2/front/banner/detail/{id}`

Trả về một banner đang hiển thị trên cửa hàng của tên miền đang gọi. Công khai; banner bị ẩn trả 404.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/banner/detail/123" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [Banner](#banner)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "name": "Autumn sale",
    "image": "/data/banner/autumn.jpg",
    "url": "https://shop.example.com/sale",
    "target": "_self",
    "html": null,
    "type": "banner",
    "sort": 0,
    "status": 1,
    "store_id": "1",
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00",
    "click": 57
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found)

### Danh sách banner — `GET /api/v2/front/banner/list`

Trả về các banner mà cửa hàng của tên miền đang gọi hiển thị, theo từng trang. Công khai. Lọc theo type, sắp xếp theo sort hoặc created_at, tìm theo tên.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `page[number]` | query | `integer` | Trang cần đọc, bắt đầu từ 1. |
| `page[size]` | query | `integer` | Số dòng mỗi trang (mặc định 20, tối đa 100). |
| `filter` | query | `object` | filter[&lt;tên&gt;]=giá trị: tên dùng được nằm trong mô tả của từng địa chỉ; tên lạ hoặc giá trị sai kiểu thì 422 |
| `sort` | query | `string` | &lt;name&gt; tăng dần, -&lt;name&gt; giảm dần; tên không có = 422 |
| `q` | query | `string` | Từ khoá tìm kiếm |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/banner/list" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: danh sách [Banner](#banner) — kèm `meta` (phân trang) và `links`.

```json
{
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 135,
    "last_page": 7,
    "next_after": "MjAyNi0xMC0zMSAwODowMDowMHw5ZjBj",
    "has_more": true,
    "sync_until": "2026-10-31T08:00:00+00:00"
  },
  "links": {
    "first": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=1&page%5Bsize%5D=20",
    "last": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=7&page%5Bsize%5D=20",
    "prev": null,
    "next": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=2&page%5Bsize%5D=20"
  },
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "name": "Autumn sale",
      "image": "/data/banner/autumn.jpg",
      "url": "https://shop.example.com/sale",
      "target": "_self",
      "html": null,
      "type": "banner",
      "sort": 0,
      "status": 1,
      "store_id": "1",
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00",
      "click": 57
    }
  ]
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Lấy một trang CMS — `GET /api/v2/front/page/detail/{id}`

Trả về một trang CMS đang hiển thị kèm nội dung HTML, bằng ngôn ngữ chọn qua ?lang=. Công khai.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/page/detail/123" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [Page](#page)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "alias": "about-us",
    "image": null,
    "name": "About us",
    "keyword": "about",
    "description": "Who we are.",
    "content": "<p>Who we are.</p>",
    "status": 1,
    "store_id": "1",
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00"
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found)

### Danh sách trang CMS — `GET /api/v2/front/page/list`

Trả về các trang nội dung đang hiện trên cửa hàng, theo trang, không kèm phần HTML. Chữ theo ngôn ngữ ở ?lang=. Công khai. Sắp theo created_at, tìm theo tiêu đề.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `page[number]` | query | `integer` | Trang cần đọc, bắt đầu từ 1. |
| `page[size]` | query | `integer` | Số dòng mỗi trang (mặc định 20, tối đa 100). |
| `filter` | query | `object` | filter[&lt;tên&gt;]=giá trị: tên dùng được nằm trong mô tả của từng địa chỉ; tên lạ hoặc giá trị sai kiểu thì 422 |
| `sort` | query | `string` | &lt;name&gt; tăng dần, -&lt;name&gt; giảm dần; tên không có = 422 |
| `q` | query | `string` | Từ khoá tìm kiếm |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/page/list" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: danh sách [Page](#page) — kèm `meta` (phân trang) và `links`.

```json
{
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 135,
    "last_page": 7,
    "next_after": "MjAyNi0xMC0zMSAwODowMDowMHw5ZjBj",
    "has_more": true,
    "sync_until": "2026-10-31T08:00:00+00:00"
  },
  "links": {
    "first": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=1&page%5Bsize%5D=20",
    "last": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=7&page%5Bsize%5D=20",
    "prev": null,
    "next": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=2&page%5Bsize%5D=20"
  },
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "alias": "about-us",
      "image": null,
      "name": "About us",
      "keyword": "about",
      "description": "Who we are.",
      "content": "<p>Who we are.</p>",
      "status": 1,
      "store_id": "1",
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00"
    }
  ]
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

## Front · Đăng nhập & phiên

Khách đăng nhập, làm mới token và danh sách các thiết bị đang đăng nhập.

### Khách hàng đăng nhập — `POST /api/v2/front/login`

Đăng nhập một khách đang hoạt động bằng email và mật khẩu, trả về bearer token (kèm with_refresh=true thì có thêm refresh token). Ứng dụng gửi X-Cart-Token của giỏ vãng lai thì giỏ đó được gộp vào tài khoản và câu trả lời có cart_merge. Số lần đăng nhập sai bị giới hạn.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |

**Nội dung yêu cầu**: [CustomerLoginV2](#customerloginv2)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","password":"your-password"}'
```

**Phản hồi** `200` — `data`: [SessionToken](#sessiontoken)

```json
{
  "data": {
    "access_token": "gp247_at_…",
    "token_type": "Bearer",
    "scopes": [
      "customer"
    ],
    "expires_at": "2026-11-03T09:00:00+00:00",
    "expires_in": 3600,
    "session_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "refresh_token": "gp247_rt_…",
    "refresh_expires_at": "2026-12-03T08:00:00+00:00",
    "cart_merge": {
      "merged": 2,
      "dropped": 0
    }
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`unauthenticated`](./api-troubleshooting_vi.md#unauthenticated) · [`too_many_attempts`](./api-troubleshooting_vi.md#too_many_attempts) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Khách hàng đăng xuất — `POST /api/v2/front/logout`

Đăng xuất phiên hiện tại (cả access token và refresh token).

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/logout" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontLogoutResult](#frontlogoutresult)

```json
{
  "data": {
    "revoked": true
  }
}
```

### Danh sách phiên của tôi — `GET /api/v2/front/member/sessions`

Trả về các phiên API còn hiệu lực (thiết bị) của khách hàng đang đăng nhập, có đánh dấu phiên hiện tại. Không phân trang.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/member/sessions" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: danh sách [Session](#session)

```json
{
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "name": "Pixel 8",
      "ip": "203.0.113.5",
      "created_at": "2026-10-31T08:00:00+00:00",
      "last_used_at": "2026-10-31T08:00:00+00:00",
      "refreshable": true,
      "refresh_expires_at": "2026-11-30T08:00:00+00:00",
      "current": true
    }
  ]
}
```

### Đăng xuất một phiên của tôi — `DELETE /api/v2/front/member/sessions/{id}`

Đăng xuất một phiên của chính khách hàng. Id phiên của người khác trả 404.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Ví dụ yêu cầu**

```bash
curl -X DELETE "https://shop.example.com/api/v2/front/member/sessions/123" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontMemberSessionsDeleteResult](#frontmembersessionsdeleteresult)

```json
{
  "data": {
    "revoked": true
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found)

### Làm mới access token của khách hàng — `POST /api/v2/front/refresh`

Đổi một refresh token lấy cặp access + refresh token mới; mỗi refresh token chỉ dùng được một lần và gửi lại lần nữa sẽ đăng xuất phiên.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |

**Nội dung yêu cầu**: [RefreshRequest](#refreshrequest)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/refresh" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"refresh_token":"<refresh-token>"}'
```

**Phản hồi** `200` — `data`: [SessionToken](#sessiontoken)

```json
{
  "data": {
    "access_token": "gp247_at_…",
    "token_type": "Bearer",
    "scopes": [
      "customer"
    ],
    "expires_at": "2026-11-03T09:00:00+00:00",
    "expires_in": 3600,
    "session_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "refresh_token": "gp247_rt_…",
    "refresh_expires_at": "2026-12-03T08:00:00+00:00",
    "cart_merge": {
      "merged": 2,
      "dropped": 0
    }
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`refresh_token_invalid`](./api-troubleshooting_vi.md#refresh_token_invalid) · [`refresh_token_reused`](./api-troubleshooting_vi.md#refresh_token_reused) · [`refresh_in_progress`](./api-troubleshooting_vi.md#refresh_in_progress) · [`unauthenticated`](./api-troubleshooting_vi.md#unauthenticated)

## Front · Tài khoản khách hàng

Đăng ký, lấy lại mật khẩu, hồ sơ, sổ địa chỉ và xác minh email của khách hàng đang đăng nhập.

### Khách hàng đang đăng nhập (cơ bản) — `GET /api/v2/front/info`

Trả về hồ sơ của khách hàng đang đăng nhập (không có trường cửa hàng hay xác minh). member/profile trả về cùng nội dung, thêm trạng thái xác minh và địa chỉ mặc định.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/info" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [Customer](#customer)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "first_name": "An",
    "last_name": "Nguyen",
    "first_name_kana": null,
    "last_name_kana": null,
    "email": "an@example.com",
    "phone": "0901234567",
    "sex": 1,
    "birthday": "1990-05-20",
    "company": null,
    "country": "VN",
    "postcode": "700000",
    "city": "Ho Chi Minh City",
    "district": "District 1",
    "ward": "Ben Nghe",
    "address1": "1 Le Loi",
    "address2": null,
    "address3": null,
    "status": 1,
    "group": 1,
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00",
    "store_id": "1",
    "email_verified_at": "2026-10-01T08:00:00+00:00"
  }
}
```

### Thêm địa chỉ — `POST /api/v2/front/member/address`

Thêm một địa chỉ theo quy tắc trường địa chỉ của cửa hàng; default: true đặt nó làm địa chỉ mặc định. Trả 201 kèm địa chỉ.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Nội dung yêu cầu**: [Address](#address)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/member/address" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"An","address1":"12 Nguyen Hue","default":true}'
```

**Phản hồi** `201` — `data`: [CustomerAddress](#customeraddress)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "first_name": "An",
    "last_name": "Nguyen",
    "first_name_kana": null,
    "last_name_kana": null,
    "phone": "0901234567",
    "country": "VN",
    "postcode": "700000",
    "city": "Ho Chi Minh City",
    "district": "District 1",
    "ward": "Ben Nghe",
    "address1": "1 Le Loi",
    "address2": null,
    "address3": null,
    "is_default": true,
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00"
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Danh sách địa chỉ của tôi — `GET /api/v2/front/member/address/list`

Trả về sổ địa chỉ của khách hàng đang đăng nhập, cũ nhất trước, có đánh dấu địa chỉ mặc định. Không phân trang.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/member/address/list" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: danh sách [CustomerAddress](#customeraddress)

```json
{
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "first_name": "An",
      "last_name": "Nguyen",
      "first_name_kana": null,
      "last_name_kana": null,
      "phone": "0901234567",
      "country": "VN",
      "postcode": "700000",
      "city": "Ho Chi Minh City",
      "district": "District 1",
      "ward": "Ben Nghe",
      "address1": "1 Le Loi",
      "address2": null,
      "address3": null,
      "is_default": true,
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00"
    }
  ]
}
```

**Lỗi**: [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Cập nhật địa chỉ — `PUT /api/v2/front/member/address/{id}`

Sửa một địa chỉ của chính khách. Id của khách khác trả 404. Trường không bắt buộc mà không gửi thì giữ nguyên.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Nội dung yêu cầu**: [Address](#address)

**Ví dụ yêu cầu**

```bash
curl -X PUT "https://shop.example.com/api/v2/front/member/address/123" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"An","address1":"12 Nguyen Hue","default":true}'
```

**Phản hồi** `200` — `data`: [CustomerAddress](#customeraddress)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "first_name": "An",
    "last_name": "Nguyen",
    "first_name_kana": null,
    "last_name_kana": null,
    "phone": "0901234567",
    "country": "VN",
    "postcode": "700000",
    "city": "Ho Chi Minh City",
    "district": "District 1",
    "ward": "Ben Nghe",
    "address1": "1 Le Loi",
    "address2": null,
    "address3": null,
    "is_default": true,
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00"
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Xoá địa chỉ — `DELETE /api/v2/front/member/address/{id}`

Xoá một địa chỉ của chính khách hàng. Không xoá được địa chỉ mặc định (422).

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Ví dụ yêu cầu**

```bash
curl -X DELETE "https://shop.example.com/api/v2/front/member/address/123" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontMemberAddressDeleteResult](#frontmemberaddressdeleteresult)

```json
{
  "data": {
    "deleted": true
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Gửi lại e-mail xác minh — `POST /api/v2/front/member/email/verify`

Gửi lại đường link xác minh e-mail khi cửa hàng yêu cầu xác minh; sent là false khi cửa hàng không yêu cầu.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/member/email/verify" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontMemberEmailVerifyResult](#frontmemberemailverifyresult)

```json
{
  "data": {
    "sent": true
  }
}
```

### Đổi mật khẩu của tôi — `PUT /api/v2/front/member/password`

Đổi mật khẩu sau khi kiểm tra mật khẩu cũ (mật khẩu cũ sai trả 422). Phiên này vẫn giữ đăng nhập; mọi phiên khác bị đăng xuất.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Nội dung yêu cầu**: [ChangePassword](#changepassword)

**Ví dụ yêu cầu**

```bash
curl -X PUT "https://shop.example.com/api/v2/front/member/password" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"password_old":"old-password","password":"new-password","password_confirmation":"new-password"}'
```

**Phản hồi** `200` — `data`: [FrontMemberPasswordUpdateResult](#frontmemberpasswordupdateresult)

```json
{
  "data": {
    "changed": true
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`too_many_attempts`](./api-troubleshooting_vi.md#too_many_attempts) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Lấy hồ sơ của tôi — `GET /api/v2/front/member/profile`

Trả về hồ sơ của khách hàng đang đăng nhập kèm trạng thái xác minh e-mail và địa chỉ mặc định.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/member/profile" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [CustomerProfile](#customerprofile)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "first_name": "An",
    "last_name": "Nguyen",
    "first_name_kana": null,
    "last_name_kana": null,
    "email": "an@example.com",
    "phone": "0901234567",
    "sex": 1,
    "birthday": "1990-05-20",
    "company": null,
    "country": "VN",
    "postcode": "700000",
    "city": "Ho Chi Minh City",
    "district": "District 1",
    "ward": "Ben Nghe",
    "address1": "1 Le Loi",
    "address2": null,
    "address3": null,
    "status": 1,
    "group": 1,
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00",
    "email_verified": true,
    "email_verification_required": false,
    "default_address_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "default_address": {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "first_name": "An",
      "last_name": "Nguyen",
      "first_name_kana": null,
      "last_name_kana": null,
      "phone": "0901234567",
      "country": "VN",
      "postcode": "700000",
      "city": "Ho Chi Minh City",
      "district": "District 1",
      "ward": "Ben Nghe",
      "address1": "1 Le Loi",
      "address2": null,
      "address3": null,
      "is_default": true,
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00"
    }
  }
}
```

### Cập nhật hồ sơ của tôi — `PUT /api/v2/front/member/profile`

Sửa các trường hồ sơ mà cửa hàng bật, trả về hồ sơ mới. Trường không bắt buộc mà không gửi thì giữ nguyên, gửi trống thì xoá; email và group bị bỏ qua.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Nội dung yêu cầu**: [Profile](#profile)

**Ví dụ yêu cầu**

```bash
curl -X PUT "https://shop.example.com/api/v2/front/member/profile" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"An"}'
```

**Phản hồi** `200` — `data`: [CustomerProfile](#customerprofile)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "first_name": "An",
    "last_name": "Nguyen",
    "first_name_kana": null,
    "last_name_kana": null,
    "email": "an@example.com",
    "phone": "0901234567",
    "sex": 1,
    "birthday": "1990-05-20",
    "company": null,
    "country": "VN",
    "postcode": "700000",
    "city": "Ho Chi Minh City",
    "district": "District 1",
    "ward": "Ben Nghe",
    "address1": "1 Le Loi",
    "address2": null,
    "address3": null,
    "status": 1,
    "group": 1,
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00",
    "email_verified": true,
    "email_verification_required": false,
    "default_address_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "default_address": {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "first_name": "An",
      "last_name": "Nguyen",
      "first_name_kana": null,
      "last_name_kana": null,
      "phone": "0901234567",
      "country": "VN",
      "postcode": "700000",
      "city": "Ho Chi Minh City",
      "district": "District 1",
      "ward": "Ben Nghe",
      "address1": "1 Le Loi",
      "address2": null,
      "address3": null,
      "is_default": true,
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00"
    }
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Gửi mail đặt lại mật khẩu — `POST /api/v2/front/password/forgot`

Gửi e-mail đặt lại mật khẩu. Phản hồi giống nhau dù e-mail có tài khoản hay không, nên không thể dùng để dò tài khoản. Giới hạn theo IP.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |

**Nội dung yêu cầu**: [ForgotPassword](#forgotpassword)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/password/forgot" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com"}'
```

**Phản hồi** `200` — `data`: [FrontPasswordForgotResult](#frontpasswordforgotresult)

```json
{
  "data": {
    "sent": true
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed)

### Đặt lại mật khẩu bằng token — `POST /api/v2/front/password/reset`

Đặt mật khẩu mới bằng token trong e-mail đặt lại và đăng xuất mọi phiên API của tài khoản. Không tự đăng nhập; hãy gọi login với mật khẩu mới. Token sai hoặc hết hạn trả 422 ở trường token.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |

**Nội dung yêu cầu**: [ResetPassword](#resetpassword)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/password/reset" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","token":"<token-from-the-e-mail>","password":"new-password","password_confirmation":"new-password"}'
```

**Phản hồi** `200` — `data`: [FrontPasswordResetResult](#frontpasswordresetresult)

```json
{
  "data": {
    "reset": true
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`too_many_attempts`](./api-troubleshooting_vi.md#too_many_attempts)

### Đăng ký và đăng nhập — `POST /api/v2/front/register`

Tạo tài khoản khách hàng theo quy tắc trường riêng của cửa hàng (và captcha khi được bật) rồi đăng nhập luôn; trả 201 kèm hồ sơ và dữ liệu token. Giỏ khách vãng lai gửi kèm X-Cart-Token sẽ được gộp. Giới hạn theo IP.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |

**Nội dung yêu cầu**: [Register](#register)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/register" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"An","email":"customer@example.com","password":"your-password","password_confirmation":"your-password"}'
```

**Phản hồi** `201` — `data`: [FrontRegisterResult](#frontregisterresult)

```json
{
  "data": {
    "customer": {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "first_name": "An",
      "last_name": "Nguyen",
      "first_name_kana": null,
      "last_name_kana": null,
      "email": "an@example.com",
      "phone": "0901234567",
      "sex": 1,
      "birthday": "1990-05-20",
      "company": null,
      "country": "VN",
      "postcode": "700000",
      "city": "Ho Chi Minh City",
      "district": "District 1",
      "ward": "Ben Nghe",
      "address1": "1 Le Loi",
      "address2": null,
      "address3": null,
      "status": 1,
      "group": 1,
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00",
      "email_verified": true,
      "email_verification_required": false,
      "default_address_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "default_address": {}
    },
    "access_token": "gp247_at_…",
    "token_type": "Bearer",
    "scopes": [
      "customer"
    ],
    "expires_at": "2026-11-03T09:00:00+00:00",
    "expires_in": 3600,
    "session_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "refresh_token": "gp247_rt_…",
    "refresh_expires_at": "2026-12-03T08:00:00+00:00",
    "cart_merge": {
      "merged": 2,
      "dropped": 0
    }
  }
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

## Front · Giỏ hàng

Giỏ hàng của khách đã đăng nhập hoặc của khách vãng lai (cart token).

### Lấy giỏ hàng — `GET /api/v2/front/cart`

Trả về giỏ hàng nhóm theo cửa hàng, giá do máy chủ tính, và đánh dấu từng dòng không còn mua được. Dùng được với bearer token của khách hàng, hoặc với header X-Cart-Token cho khách vãng lai khi cửa hàng cho phép khách vãng lai đặt hàng.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/cart" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [Cart](#cart)

```json
{
  "data": {
    "stores": [
      {
        "store_id": "1",
        "lines": [],
        "subtotal": 360000
      }
    ],
    "line_count": 1,
    "item_count": 2,
    "currency": "VND"
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Thêm sản phẩm vào giỏ — `POST /api/v2/front/cart/items`

Thêm một sản phẩm kèm lựa chọn thuộc tính (phải chọn đủ mọi nhóm thuộc tính); cùng sản phẩm với cùng lựa chọn thì tăng số lượng của dòng đó. Trả 201 kèm toàn bộ giỏ. Khách vãng lai chưa có giỏ nhận header phản hồi X-Cart-Token mới để giữ lại.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Nội dung yêu cầu**: [FrontCartItemsRequest](#frontcartitemsrequest)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/cart/items" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"product_id":"PRD-123","qty":2}'
```

**Phản hồi** `201` — `data`: [Cart](#cart)

```json
{
  "data": {
    "stores": [
      {
        "store_id": "1",
        "lines": [],
        "subtotal": 360000
      }
    ],
    "line_count": 1,
    "item_count": 2,
    "currency": "VND"
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`not_found`](./api-troubleshooting_vi.md#not_found) · [`product_not_for_sale`](./api-troubleshooting_vi.md#product_not_for_sale) · [`cart_line_limit`](./api-troubleshooting_vi.md#cart_line_limit) · [`insufficient_stock`](./api-troubleshooting_vi.md#insufficient_stock) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Đặt số lượng của một dòng — `PATCH /api/v2/front/cart/items/{rowId}`

Đặt số lượng của một dòng trong giỏ; 0 hoặc nhỏ hơn thì xoá dòng. Trả về toàn bộ giỏ. Dùng được với bearer token của khách hàng, hoặc với header X-Cart-Token cho khách vãng lai khi cửa hàng cho phép khách vãng lai đặt hàng.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `rowId` *(bắt buộc)* | path | `string` | Id của dòng trong giỏ (lấy từ giỏ hàng). |

**Nội dung yêu cầu**: [FrontCartItemsUpdateRequest](#frontcartitemsupdaterequest)

**Ví dụ yêu cầu**

```bash
curl -X PATCH "https://shop.example.com/api/v2/front/cart/items/123" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"qty":3}'
```

**Phản hồi** `200` — `data`: [Cart](#cart)

```json
{
  "data": {
    "stores": [
      {
        "store_id": "1",
        "lines": [],
        "subtotal": 360000
      }
    ],
    "line_count": 1,
    "item_count": 2,
    "currency": "VND"
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`not_found`](./api-troubleshooting_vi.md#not_found) · [`insufficient_stock`](./api-troubleshooting_vi.md#insufficient_stock) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Xoá một dòng trong giỏ — `DELETE /api/v2/front/cart/items/{rowId}`

Xoá một dòng và trả về toàn bộ giỏ. Dùng được với bearer token của khách hàng, hoặc với header X-Cart-Token cho khách vãng lai khi cửa hàng cho phép khách vãng lai đặt hàng.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `rowId` *(bắt buộc)* | path | `string` | Id của dòng trong giỏ (lấy từ giỏ hàng). |

**Ví dụ yêu cầu**

```bash
curl -X DELETE "https://shop.example.com/api/v2/front/cart/items/123" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [Cart](#cart)

```json
{
  "data": {
    "stores": [
      {
        "store_id": "1",
        "lines": [],
        "subtotal": 360000
      }
    ],
    "line_count": 1,
    "item_count": 2,
    "currency": "VND"
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`not_found`](./api-troubleshooting_vi.md#not_found) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

## Front · Đặt hàng

Chọn địa chỉ, giao hàng và thanh toán, xem tổng tiền và đặt đơn.

### Lấy trạng thái đặt hàng — `GET /api/v2/front/checkout`

Trả về những gì khách đã chọn: địa chỉ, cách giao hàng và cách thanh toán.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/checkout" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [CheckoutState](#checkoutstate)

```json
{
  "data": {
    "store_id": "1",
    "address": null,
    "save_address": false,
    "shipping_method": {
      "id": "ShippingStandard:standard",
      "plugin_key": "ShippingStandard",
      "service_code": "standard",
      "title": "Standard delivery",
      "amount": 30000,
      "currency": "VND",
      "eta_min_days": 2,
      "eta_max_days": 4
    },
    "payment_method": null,
    "promotions": [],
    "captcha": {
      "field": "g-recaptcha-response"
    }
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Đặt địa chỉ giao hàng — `PUT /api/v2/front/checkout/address`

Đặt địa chỉ giao hàng từ các trường nhập vào hoặc từ một địa chỉ đã lưu (address_id, cho khách hàng đã đăng nhập). Đổi địa chỉ sẽ xoá phương thức giao hàng đã chọn. Trả về trạng thái đặt hàng.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |

**Nội dung yêu cầu**: [FrontCheckoutAddressUpdateRequest](#frontcheckoutaddressupdaterequest)

**Ví dụ yêu cầu**

```bash
curl -X PUT "https://shop.example.com/api/v2/front/checkout/address" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"An","last_name":"Nguyen","email":"customer@example.com","phone":"0901234567","country":"VN","city":"Ho Chi Minh","address1":"12 Nguyen Hue"}'
```

**Phản hồi** `200` — `data`: [CheckoutState](#checkoutstate)

```json
{
  "data": {
    "store_id": "1",
    "address": null,
    "save_address": false,
    "shipping_method": {
      "id": "ShippingStandard:standard",
      "plugin_key": "ShippingStandard",
      "service_code": "standard",
      "title": "Standard delivery",
      "amount": 30000,
      "currency": "VND",
      "eta_min_days": 2,
      "eta_max_days": 4
    },
    "payment_method": null,
    "promotions": [],
    "captcha": {
      "field": "g-recaptcha-response"
    }
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`not_found`](./api-troubleshooting_vi.md#not_found) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Chọn phương thức thanh toán — `PUT /api/v2/front/checkout/payment-method`

Chọn một phương thức thanh toán theo key trong số các phương thức dùng được. Trả về trạng thái đặt hàng.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |

**Nội dung yêu cầu**: [FrontCheckoutPaymentMethodUpdateRequest](#frontcheckoutpaymentmethodupdaterequest)

**Ví dụ yêu cầu**

```bash
curl -X PUT "https://shop.example.com/api/v2/front/checkout/payment-method" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"key":"CashPayment"}'
```

**Phản hồi** `200` — `data`: [CheckoutState](#checkoutstate)

```json
{
  "data": {
    "store_id": "1",
    "address": null,
    "save_address": false,
    "shipping_method": {
      "id": "ShippingStandard:standard",
      "plugin_key": "ShippingStandard",
      "service_code": "standard",
      "title": "Standard delivery",
      "amount": 30000,
      "currency": "VND",
      "eta_min_days": 2,
      "eta_max_days": 4
    },
    "payment_method": null,
    "promotions": [],
    "captcha": {
      "field": "g-recaptcha-response"
    }
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`method_unavailable`](./api-troubleshooting_vi.md#method_unavailable) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Danh sách phương thức thanh toán — `GET /api/v2/front/checkout/payment-methods`

Trả về các cách thanh toán dùng được qua API: cách không có bước trực tuyến (type none) và cổng có trang thanh toán riêng (type hosted). Cách chỉ chạy trên website không có ở đây. Site chưa có khoá bí mật thì cổng cũng không có, vì người trả tiền không có trang để quay về.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/checkout/payment-methods" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontCheckoutPaymentMethodsResult](#frontcheckoutpaymentmethodsresult)

```json
{
  "data": {
    "required": false,
    "methods": [
      {}
    ],
    "selected": ""
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Đặt đơn — `POST /api/v2/front/checkout/place`

Đặt đơn của cửa hàng đang checkout, một lần cho mỗi header Idempotency-Key: gửi lại cùng khoá thì nhận đúng đơn đã đặt (200 thay vì 201). Đặt đơn qua API tắt cho tới khi chủ site bật (403 api_checkout_disabled). Giá đổi kể từ lúc hiện tổng tiền thì 409 price_changed kèm tổng mới; cho khách xem rồi đặt lại. Khách vãng lai nhận access_token để xem hoặc huỷ đơn sau này; cách thanh toán qua cổng trả về địa chỉ trang thanh toán. Thư của đơn thanh toán trực tuyến gửi đi sau khi tiền được xác nhận.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `Idempotency-Key` *(bắt buộc)* | header | `string` | Khoá duy nhất bạn tự chọn cho mỗi thay đổi (vd một UUID); gửi lại cùng yêu cầu với cùng khoá sẽ không áp dụng hai lần. |

**Nội dung yêu cầu**: [FrontCheckoutPlaceRequest](#frontcheckoutplacerequest)

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/checkout/place" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Idempotency-Key: 5f0c1f4e-0001" \
  -H "Content-Type: application/json" \
  -d '{"return_url":"https://app.example.com/payment"}'
```

**Phản hồi** `200` — `data`: [FrontCheckoutPlaceResult](#frontcheckoutplaceresult)

```json
{
  "data": {
    "order": {
      "id": "",
      "store_id": "",
      "status": 0,
      "payment_status": 0,
      "total": 0,
      "received": 0,
      "balance": 0,
      "currency": ""
    },
    "access_token": "",
    "payment": {
      "type": "",
      "url": ""
    }
  }
}
```

**Lỗi**: [`api_checkout_disabled`](./api-troubleshooting_vi.md#api_checkout_disabled) · [`idempotency_key_required`](./api-troubleshooting_vi.md#idempotency_key_required) · [`idempotency_key_reused`](./api-troubleshooting_vi.md#idempotency_key_reused) · [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`address_required`](./api-troubleshooting_vi.md#address_required) · [`shipping_method_required`](./api-troubleshooting_vi.md#shipping_method_required) · [`payment_method_required`](./api-troubleshooting_vi.md#payment_method_required) · [`method_unavailable`](./api-troubleshooting_vi.md#method_unavailable) · [`minimum_not_met`](./api-troubleshooting_vi.md#minimum_not_met) · [`price_changed`](./api-troubleshooting_vi.md#price_changed) · [`shipping_unquotable`](./api-troubleshooting_vi.md#shipping_unquotable) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`product_unavailable`](./api-troubleshooting_vi.md#product_unavailable) · [`insufficient_stock`](./api-troubleshooting_vi.md#insufficient_stock) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Chọn phương thức giao hàng — `PUT /api/v2/front/checkout/shipping-method`

Chọn một phương thức đã báo giá theo rate_id; giá đã báo được giữ cho đơn hàng. Trả về trạng thái đặt hàng.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |

**Nội dung yêu cầu**: [FrontCheckoutShippingMethodUpdateRequest](#frontcheckoutshippingmethodupdaterequest)

**Ví dụ yêu cầu**

```bash
curl -X PUT "https://shop.example.com/api/v2/front/checkout/shipping-method" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>" \
  -H "Content-Type: application/json" \
  -d '{"rate_id":"ShippingStandard:standard"}'
```

**Phản hồi** `200` — `data`: [CheckoutState](#checkoutstate)

```json
{
  "data": {
    "store_id": "1",
    "address": null,
    "save_address": false,
    "shipping_method": {
      "id": "ShippingStandard:standard",
      "plugin_key": "ShippingStandard",
      "service_code": "standard",
      "title": "Standard delivery",
      "amount": 30000,
      "currency": "VND",
      "eta_min_days": 2,
      "eta_max_days": 4
    },
    "payment_method": null,
    "promotions": [],
    "captcha": {
      "field": "g-recaptcha-response"
    }
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_conflict`](./api-troubleshooting_vi.md#cart_conflict) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`method_unavailable`](./api-troubleshooting_vi.md#method_unavailable) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Báo giá các phương thức giao hàng — `GET /api/v2/front/checkout/shipping-methods`

Trả về các lựa chọn giao hàng báo giá cho địa chỉ và giỏ. Cửa hàng không dùng giao hàng thì required là false và rates rỗng. Phải có địa chỉ trước. Hãng bị lỗi được nêu tên ở unquotable và không làm hỏng các hãng khác.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/checkout/shipping-methods" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontCheckoutShippingMethodsResult](#frontcheckoutshippingmethodsresult)

```json
{
  "data": {
    "required": false,
    "rates": [
      {}
    ],
    "unquotable": [
      ""
    ],
    "selected": ""
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`address_required`](./api-troubleshooting_vi.md#address_required) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

### Lấy tổng tiền đặt hàng — `GET /api/v2/front/checkout/totals`

Trả về các dòng sẽ tính tiền (tạm tính, thuế, phí giao, tổng). Tổng được giữ lại và so khi đặt đơn.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer), hoặc cart token của giỏ khách vãng lai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `store_id` | query | `string` | Cửa hàng muốn đặt; chỉ cửa hàng của tên miền này có hàng trong giỏ. Có thể không gửi. |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/checkout/totals" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [CheckoutTotals](#checkouttotals)

```json
{
  "data": {
    "store_id": "1",
    "lines": [
      {
        "code": "total",
        "title": "Total",
        "value": 13,
        "text": "$13.00"
      }
    ],
    "currency": "VND"
  }
}
```

**Lỗi**: [`login_required`](./api-troubleshooting_vi.md#login_required) · [`cart_empty`](./api-troubleshooting_vi.md#cart_empty) · [`invalid_quantity`](./api-troubleshooting_vi.md#invalid_quantity) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified) · [`product_unavailable`](./api-troubleshooting_vi.md#product_unavailable) · [`store_maintenance`](./api-troubleshooting_vi.md#store_maintenance)

## Front · Đơn hàng

Đơn hàng của khách hàng (hoặc của khách vãng lai có token truy cập đơn): danh sách, chi tiết, thanh toán và huỷ đơn.

### Lấy một đơn hàng của tôi — `GET /api/v2/front/member/order/detail/{id}`

Trả về một đơn hàng của khách hàng đang đăng nhập kèm các dòng hàng và tổng tiền. Đơn của khách hàng khác trả 404.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/member/order/detail/123" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [Order](#order)

```json
{
  "data": {
    "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "customer_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
    "status": 1,
    "payment_status": 1,
    "shipping_status": 1,
    "currency": "VND",
    "exchange_rate": 1,
    "subtotal": 360000,
    "tax": 36000,
    "shipping": 30000,
    "discount": 0,
    "other_fee": 0,
    "total": 426000,
    "received": 0,
    "balance": 426000,
    "first_name": "An",
    "last_name": "Nguyen",
    "email": "an@example.com",
    "phone": "0901234567",
    "company": null,
    "country": "VN",
    "postcode": "700000",
    "city": "Ho Chi Minh City",
    "district": "District 1",
    "ward": "Ben Nghe",
    "address1": "1 Le Loi",
    "address2": null,
    "address3": null,
    "comment": "Call before delivery",
    "payment_method": "Cash",
    "shipping_method": "ShippingStandard",
    "store_id": "1",
    "details": [],
    "totals": [],
    "created_at": "2026-10-31T08:00:00+00:00",
    "updated_at": "2026-10-31T08:00:00+00:00",
    "ip": "203.0.113.5",
    "user_agent": "MyShopApp/1.0",
    "device_type": "phone",
    "domain": "shop.example.com",
    "transaction": null
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Danh sách đơn hàng của tôi — `GET /api/v2/front/member/order/list`

Trả về đơn hàng của chính khách hàng đang đăng nhập, theo từng trang, kèm các dòng hàng và tổng tiền nhưng không có dữ liệu yêu cầu dành cho quản trị. Lọc theo status, sắp xếp theo created_at hoặc total; nhận fields[order].

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `page[number]` | query | `integer` | Trang cần đọc, bắt đầu từ 1. |
| `page[size]` | query | `integer` | Số dòng mỗi trang (mặc định 20, tối đa 100). |
| `filter` | query | `object` | filter[&lt;tên&gt;]=giá trị: tên dùng được nằm trong mô tả của từng địa chỉ; tên lạ hoặc giá trị sai kiểu thì 422 |
| `sort` | query | `string` | &lt;name&gt; tăng dần, -&lt;name&gt; giảm dần; tên không có = 422 |
| `lang` | query | `string` | Ngôn ngữ của tên/mô tả |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |
| `fields` | query | `object` | fields[&lt;loại&gt;]=a,b chỉ giữ các trường đó (và id) của bản ghi và của bản ghi kèm theo. Loại hoặc trường không có thì 422. Không gửi thì nội dung giữ nguyên. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/member/order/list" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: danh sách [Order](#order) — kèm `meta` (phân trang) và `links`.

```json
{
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 135,
    "last_page": 7,
    "next_after": "MjAyNi0xMC0zMSAwODowMDowMHw5ZjBj",
    "has_more": true,
    "sync_until": "2026-10-31T08:00:00+00:00"
  },
  "links": {
    "first": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=1&page%5Bsize%5D=20",
    "last": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=7&page%5Bsize%5D=20",
    "prev": null,
    "next": "https://shop.example.com/api/v2/front/product/list?page%5Bnumber%5D=2&page%5Bsize%5D=20"
  },
  "data": [
    {
      "id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "customer_id": "9f0c2a3e-6b1d-4c5e-8a7f-2d3b4c5d6e7f",
      "status": 1,
      "payment_status": 1,
      "shipping_status": 1,
      "currency": "VND",
      "exchange_rate": 1,
      "subtotal": 360000,
      "tax": 36000,
      "shipping": 30000,
      "discount": 0,
      "other_fee": 0,
      "total": 426000,
      "received": 0,
      "balance": 426000,
      "first_name": "An",
      "last_name": "Nguyen",
      "email": "an@example.com",
      "phone": "0901234567",
      "company": null,
      "country": "VN",
      "postcode": "700000",
      "city": "Ho Chi Minh City",
      "district": "District 1",
      "ward": "Ben Nghe",
      "address1": "1 Le Loi",
      "address2": null,
      "address3": null,
      "comment": "Call before delivery",
      "payment_method": "Cash",
      "shipping_method": "ShippingStandard",
      "store_id": "1",
      "details": [],
      "totals": [],
      "created_at": "2026-10-31T08:00:00+00:00",
      "updated_at": "2026-10-31T08:00:00+00:00",
      "ip": "203.0.113.5",
      "user_agent": "MyShopApp/1.0",
      "device_type": "phone",
      "domain": "shop.example.com",
      "transaction": null
    }
  ]
}
```

**Lỗi**: [`validation_failed`](./api-troubleshooting_vi.md#validation_failed) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Huỷ đơn chưa thanh toán của tôi — `POST /api/v2/front/member/orders/{id}/cancel`

Huỷ một đơn chưa thanh toán của khách hàng đang đăng nhập, đặt qua API và chưa được xử lý; tồn kho được trả lại. Trả về trạng thái thanh toán mới. Đơn khác trả 409 order_not_cancellable.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/member/orders/123/cancel" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontMemberOrdersCancelResult](#frontmemberorderscancelresult)

```json
{
  "data": {
    "order": {
      "id": "",
      "store_id": "",
      "status": 0,
      "payment_status": 0,
      "total": 0,
      "received": 0,
      "balance": 0,
      "currency": ""
    },
    "payment": {
      "type": "",
      "status": ""
    }
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`order_not_cancellable`](./api-troubleshooting_vi.md#order_not_cancellable) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Trạng thái thanh toán đơn của tôi — `GET /api/v2/front/member/orders/{id}/payment`

Trả về trạng thái thanh toán và số tiền của một đơn hàng của khách hàng đang đăng nhập, theo xác nhận của cổng thanh toán. Đơn của khách hàng khác trả 404.

| | |
|---|---|
| Đăng nhập | Token của khách hàng (Bearer). |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/member/orders/123/payment" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <customer-token>"
```

**Phản hồi** `200` — `data`: [FrontMemberOrdersPaymentResult](#frontmemberorderspaymentresult)

```json
{
  "data": {
    "order": {
      "id": "",
      "store_id": "",
      "status": 0,
      "payment_status": 0,
      "total": 0,
      "received": 0,
      "balance": 0,
      "currency": ""
    },
    "payment": {
      "type": "",
      "status": ""
    }
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`email_not_verified`](./api-troubleshooting_vi.md#email_not_verified)

### Huỷ đơn chưa thanh toán của khách vãng lai — `POST /api/v2/front/orders/{id}/cancel`

Huỷ một đơn chưa thanh toán của khách vãng lai đặt qua API, mở bằng token X-Order-Access; tồn kho được trả lại. Trả về trạng thái thanh toán mới.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `X-Order-Access` *(bắt buộc)* | header | `string` | access_token nhận được khi khách vãng lai đặt đơn |

**Ví dụ yêu cầu**

```bash
curl -X POST "https://shop.example.com/api/v2/front/orders/123/cancel" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [FrontOrdersCancelResult](#frontorderscancelresult)

```json
{
  "data": {
    "order": {
      "id": "",
      "store_id": "",
      "status": 0,
      "payment_status": 0,
      "total": 0,
      "received": 0,
      "balance": 0,
      "currency": ""
    },
    "payment": {
      "type": "",
      "status": ""
    }
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found) · [`order_not_cancellable`](./api-troubleshooting_vi.md#order_not_cancellable)

### Trạng thái thanh toán đơn của khách vãng lai — `GET /api/v2/front/orders/{id}/payment`

Trả về trạng thái thanh toán của đơn khách vãng lai, mở bằng token truy cập đơn trong header X-Order-Access (lấy từ checkout/place). Token sai trả cùng lỗi 404 như đơn không tồn tại.

| | |
|---|---|
| Đăng nhập | Không cần — công khai. |
| Lưu tạm (cache) | `ETag` — gửi `If-None-Match` để nhận `304` khi không có gì thay đổi. |

**Tham số**

| Tên | Vị trí | Kiểu | Ý nghĩa |
|---|---|---|---|
| `id` *(bắt buộc)* | path | `string` | Id của bản ghi (UUID). |
| `X-Order-Access` *(bắt buộc)* | header | `string` | access_token nhận được khi khách vãng lai đặt đơn |
| `If-None-Match` | header | `string` | ETag của lần trả lời trước; trả 304 với nội dung rỗng khi không có gì thay đổi. |

**Ví dụ yêu cầu**

```bash
curl "https://shop.example.com/api/v2/front/orders/123/payment" \
  -H "Accept: application/json"
```

**Phản hồi** `200` — `data`: [FrontOrdersPaymentResult](#frontorderspaymentresult)

```json
{
  "data": {
    "order": {
      "id": "",
      "store_id": "",
      "status": 0,
      "payment_status": 0,
      "total": 0,
      "received": 0,
      "balance": 0,
      "currency": ""
    },
    "payment": {
      "type": "",
      "status": ""
    }
  }
}
```

**Lỗi**: [`not_found`](./api-troubleshooting_vi.md#not_found)

## Đối tượng dữ liệu

Các trường của đối tượng mà những địa chỉ trên gửi và trả về. Tiền là số theo tiền tệ của bản ghi.

### Meta

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `api_version` | `string` | Luôn là '2'. |
| `packages` | danh sách `string` | Các gói GP247 đã cài (chỉ tên, không có phiên bản). |
| `languages` | danh sách `string` | Mã các ngôn ngữ đang bật. |
| `locale` | `string` | Ngôn ngữ mặc định của site. |
| `store_id` | `string` | Cửa hàng phục vụ tên miền đang gọi. |

### Brand

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id thương hiệu. |
| `name` | `string` | Tên thương hiệu. |
| `alias` | `string` | Slug trên URL. |
| `image` | `string \| null` | Đường dẫn logo. |
| `url` | `string \| null` | Website của thương hiệu. |
| `sort` | `integer` | Thứ tự sắp xếp. |
| `status` | `integer` | 1 = đang bật. |
| `store_id` | `string \| null` | Id cửa hàng. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |

### Category

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id danh mục. |
| `alias` | `string` | Slug trên URL. |
| `name` | `string \| null` | Tên bằng ngôn ngữ được yêu cầu. |
| `keyword` | `string \| null` | Từ khoá SEO bằng ngôn ngữ được yêu cầu. |
| `description` | `string \| null` | Mô tả bằng ngôn ngữ được yêu cầu. |
| `image` | `string \| null` | Đường dẫn ảnh. |
| `parent` | `string \| null` | Id danh mục cha. |
| `top` | `integer` | 1 = hiện ở menu trên cùng. |
| `sort` | `integer` | Thứ tự sắp xếp. |
| `status` | `integer` | 1 = đang bật. |
| `store_id` | `string \| null` | Id cửa hàng. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |

### Product

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id sản phẩm (UUID). |
| `sku` | `string` | Mã SKU (mã quản lý hàng tồn kho). |
| `alias` | `string` | Slug URL của sản phẩm. |
| `name` | `string \| null` | Tên sản phẩm bằng ngôn ngữ được yêu cầu (không có thì dùng ngôn ngữ đầu tiên). |
| `keyword` | `string \| null` | Từ khoá SEO bằng ngôn ngữ được yêu cầu. |
| `description` | `string \| null` | Mô tả ngắn bằng ngôn ngữ được yêu cầu. |
| `content` | `string \| null` | Nội dung HTML theo ngôn ngữ yêu cầu; chỉ có ở chi tiết (không có trong danh sách). Người xem nhận bản đã bỏ script. *(chỉ ở chi tiết)* |
| `image` | `string \| null` | Đường dẫn ảnh chính như đã lưu. |
| `images` | danh sách `string` | Đường dẫn các ảnh phụ; có giá trị ở phản hồi chi tiết hoặc khi gửi include=images, còn lại là mảng rỗng trong danh sách. |
| `price` | `number \| null` | Giá niêm yết; null khi cửa hàng ẩn giá trên cửa hàng (quản trị viên luôn thấy). |
| `price_final` | `number \| null` | Giá cửa hàng tính cho khách (đã áp khuyến mãi); null khi cửa hàng ẩn giá. |
| `tax_id` | `string \| null` | Id quy tắc thuế; '0' = không thuế, 'auto' = thuế mặc định của cửa hàng. |
| `kind` | `integer` | Loại sản phẩm: 0 đơn lẻ, 1 build (ghép từ các thành phần), 2 nhóm. |
| `product_type` | `string \| null` | Kiểu sản phẩm, vd hàng vật lý hoặc hàng số. |
| `brand_id` | `string \| null` | Id thương hiệu. |
| `category_ids` | danh sách `string` | Id các danh mục của sản phẩm (ở cửa hàng: chỉ danh mục mà cửa hàng hiển thị). |
| `minimum` | `number` | Số lượng tối thiểu mỗi đơn. |
| `weight` | `number` | Khối lượng. |
| `weight_class` | `string \| null` | Đơn vị khối lượng. |
| `length` | `number` | Chiều dài. |
| `width` | `number` | Chiều rộng. |
| `height` | `number` | Chiều cao. |
| `length_class` | `string \| null` | Đơn vị chiều dài. |
| `date_available` | `string \| null` | Ngày sản phẩm bắt đầu có hàng (Y-m-d, giá trị gốc của cột). |
| `store_id` | `string \| null` | Cửa hàng sở hữu sản phẩm. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |
| `image_sizes` | `object` | URL tuyệt đối của ảnh chính: {original, thumb} (ảnh thay thế của site khi không có ảnh). |
| `stock_status` | `string` | in_stock hoặc out_of_stock; luôn là in_stock khi cửa hàng không theo dõi tồn kho hoặc cho bán khi hết hàng. |
| `attributes` | danh sách [ProductAttributeGroup](#productattributegroup) | Các nhóm thuộc tính người mua phải chọn để thêm sản phẩm vào giỏ. |
| `cost` | `number` | chỉ API quản trị. Giá vốn. *(chỉ API quản trị)* |
| `stock` | `number` | chỉ API quản trị. Số lượng tồn kho. *(chỉ API quản trị)* |
| `sold` | `number` | chỉ API quản trị. Số lượng đã bán. *(chỉ API quản trị)* |
| `status` | `integer` | chỉ API quản trị. 1 = đang bật, 0 = đã tắt. *(chỉ API quản trị)* |
| `approve` | `integer` | chỉ API quản trị. Cờ kiểm duyệt: 1 = đã duyệt. *(chỉ API quản trị)* |
| `supplier_id` | `string \| null` | chỉ API quản trị. Id nhà cung cấp. *(chỉ API quản trị)* |
| `view` | `integer` | chỉ API quản trị. Số lượt xem. *(chỉ API quản trị)* |
| `brand` | [Brand](#brand) | Chỉ khi có include=brand: thương hiệu (ở cửa hàng: chỉ thương hiệu đang bật). *(chỉ khi có include `brand`)* |
| `categories` | danh sách [Category](#category) | Chỉ khi có include=categories: đầy đủ các danh mục. *(chỉ khi có include `categories`)* |

### Banner

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id banner. |
| `name` | `string \| null` | Tên banner. |
| `image` | `string \| null` | Đường dẫn ảnh. |
| `url` | `string \| null` | Đích của liên kết. |
| `target` | `string \| null` | Cửa sổ mở liên kết, vd _self hoặc _blank. |
| `html` | `string \| null` | Nội dung HTML, không bắt buộc. Người xem nhận bản đã bỏ script. |
| `type` | `string` | Mã vị trí/loại banner. |
| `sort` | `integer` | Thứ tự sắp xếp. |
| `status` | `integer` | 1 = đang bật. |
| `store_id` | `string \| null` | Id cửa hàng. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |
| `click` | `integer` | chỉ API quản trị. Số lượt nhấp. *(chỉ API quản trị)* |

### Page

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id trang. |
| `alias` | `string` | Slug trên URL. |
| `image` | `string \| null` | Đường dẫn ảnh. |
| `name` | `string \| null` | Tiêu đề bằng ngôn ngữ được yêu cầu. |
| `keyword` | `string \| null` | Từ khoá SEO. |
| `description` | `string \| null` | Mô tả ngắn. |
| `content` | `string \| null` | Nội dung HTML; chỉ có ở chi tiết (không có trong danh sách). Người xem nhận bản đã bỏ script. *(chỉ ở chi tiết)* |
| `status` | `integer` | 1 = đang bật. |
| `store_id` | `string \| null` | Id cửa hàng. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |

### SessionToken

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `access_token` | `string` | Bearer token để gửi dưới dạng Authorization: Bearer &lt;token&gt;. |
| `token_type` | `string` | Luôn là Bearer. |
| `scopes` | danh sách `string` | Các quyền (ability) của token. |
| `expires_at` | `string \| null` | Lúc access token hết hạn (ISO 8601). |
| `expires_in` | `integer \| null` | Số giây còn lại trước khi access token hết hạn. |
| `session_id` | `string` | Id của phiên API. |
| `refresh_token` | `string` | Chỉ khi with_refresh=true: refresh token dùng một lần, chỉ hiện một lần. |
| `refresh_expires_at` | `string` | Chỉ khi with_refresh=true: lúc refresh token hết hạn (ISO 8601). |
| `cart_merge` | `object \| null` | Chỉ với khách: kết quả gộp giỏ vãng lai có X-Cart-Token đã gửi; null khi không gửi hoặc giỏ trống. |

### CustomerLoginV2

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `email` | `string` (email) | Email của tài khoản khách hàng. *(bắt buộc)* |
| `password` | `string` | Mật khẩu của tài khoản. *(bắt buộc)* |
| `remember_me` | `boolean` | Token sống lâu hơn (giống "ghi nhớ đăng nhập" trên website). |
| `with_refresh` | `boolean` | Cấp thêm refresh token xoay vòng; khi đó access token chỉ sống 60 phút |
| `device_name` | `string` | Hiện trong danh sách phiên |

### FrontLogoutResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `revoked` | `boolean` | Luôn là true. |

### Session

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id phiên. |
| `name` | `string \| null` | Tên thiết bị gửi lúc đăng nhập, nếu không có thì là user agent. |
| `ip` | `string \| null` | Địa chỉ IP lúc đăng nhập. |
| `created_at` | `string \| null` | Thời điểm đăng nhập (ISO 8601). |
| `last_used_at` | `string \| null` | Lần dùng gần nhất (ISO 8601). |
| `refreshable` | `boolean` | Phiên có refresh token hay không. |
| `refresh_expires_at` | `string \| null` | Thời điểm hết hạn làm mới (ISO 8601). |
| `current` | `boolean` | True với phiên của token đang gọi. |

### FrontMemberSessionsDeleteResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `revoked` | `boolean` | Luôn là true. |

### RefreshRequest

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `refresh_token` | `string` | Refresh token lấy từ login hoặc từ lần làm mới trước; mỗi token chỉ dùng được một lần. *(bắt buộc)* |

### Customer

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id khách hàng. |
| `first_name` | `string \| null` | Tên. |
| `last_name` | `string \| null` | Họ. |
| `first_name_kana` | `string \| null` | Tên viết kana (cửa hàng Nhật Bản). |
| `last_name_kana` | `string \| null` | Họ viết kana (cửa hàng Nhật Bản). |
| `email` | `string` | Địa chỉ e-mail (tên đăng nhập). |
| `phone` | `string \| null` | Số điện thoại. |
| `sex` | `integer \| null` | 0 = nữ, 1 = nam (giá trị gốc của cột). |
| `birthday` | `string \| null` | Ngày sinh (Y-m-d, giá trị gốc của cột). |
| `company` | `string \| null` | Công ty. |
| `country` | `string \| null` | Mã quốc gia. |
| `postcode` | `string \| null` | Mã bưu chính. |
| `city` | `string \| null` | Thành phố. |
| `district` | `string \| null` | Quận/huyện. |
| `ward` | `string \| null` | Phường/xã. |
| `address1` | `string \| null` | Địa chỉ dòng 1. |
| `address2` | `string \| null` | Địa chỉ dòng 2. |
| `address3` | `string \| null` | Địa chỉ dòng 3. |
| `status` | `integer` | 1 = đang hoạt động, 0 = bị khoá. |
| `group` | `integer` | Nhóm khách hàng (giá trị gốc của cột). |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |
| `store_id` | `string \| null` | chỉ API quản trị. Cửa hàng của tài khoản. *(chỉ API quản trị)* |
| `email_verified_at` | `string \| null` | chỉ quản trị. Lúc email được xác nhận (ISO 8601); null khi chưa. *(chỉ API quản trị)* |

### CustomerAddress

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id địa chỉ. |
| `first_name` | `string \| null` | Tên. |
| `last_name` | `string \| null` | Họ. |
| `first_name_kana` | `string \| null` | Tên viết kana. |
| `last_name_kana` | `string \| null` | Họ viết kana. |
| `phone` | `string \| null` | Điện thoại. |
| `country` | `string \| null` | Mã quốc gia. |
| `postcode` | `string \| null` | Mã bưu chính. |
| `city` | `string \| null` | Thành phố. |
| `district` | `string \| null` | Quận/huyện. |
| `ward` | `string \| null` | Phường/xã. |
| `address1` | `string \| null` | Địa chỉ dòng 1. |
| `address2` | `string \| null` | Địa chỉ dòng 2. |
| `address3` | `string \| null` | Địa chỉ dòng 3. |
| `is_default` | `boolean` | True với địa chỉ mặc định của khách hàng. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |

### Address

Các trường địa chỉ khác theo cấu hình của cửa hàng; "default": true đặt nó làm địa chỉ mặc định

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `first_name` | `string` | Tên người nhận. *(bắt buộc)* |
| `address1` | `string` | Dòng địa chỉ thứ nhất. *(bắt buộc)* |
| `default` | `boolean` | Đặt làm địa chỉ mặc định. |

### FrontMemberAddressDeleteResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `deleted` | `boolean` | Luôn là true. |

### FrontMemberEmailVerifyResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `sent` | `boolean` | True khi đã gửi mail (cửa hàng yêu cầu xác minh). |

### FrontMemberPasswordUpdateResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `changed` | `boolean` | Luôn là true. |

### ChangePassword

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `password_old` | `string` | Mật khẩu hiện tại. *(bắt buộc)* |
| `password` | `string` | Mật khẩu mới. *(bắt buộc)* |
| `password_confirmation` | `string` | Nhập lại mật khẩu. *(bắt buộc)* |

### CustomerProfile

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id khách hàng. |
| `first_name` | `string \| null` | Tên. |
| `last_name` | `string \| null` | Họ. |
| `first_name_kana` | `string \| null` | Tên viết kana (cửa hàng Nhật Bản). |
| `last_name_kana` | `string \| null` | Họ viết kana (cửa hàng Nhật Bản). |
| `email` | `string` | Địa chỉ e-mail (tên đăng nhập). |
| `phone` | `string \| null` | Số điện thoại. |
| `sex` | `integer \| null` | 0 = nữ, 1 = nam (giá trị gốc của cột). |
| `birthday` | `string \| null` | Ngày sinh (Y-m-d, giá trị gốc của cột). |
| `company` | `string \| null` | Công ty. |
| `country` | `string \| null` | Mã quốc gia. |
| `postcode` | `string \| null` | Mã bưu chính. |
| `city` | `string \| null` | Thành phố. |
| `district` | `string \| null` | Quận/huyện. |
| `ward` | `string \| null` | Phường/xã. |
| `address1` | `string \| null` | Địa chỉ dòng 1. |
| `address2` | `string \| null` | Địa chỉ dòng 2. |
| `address3` | `string \| null` | Địa chỉ dòng 3. |
| `status` | `integer` | 1 = đang hoạt động, 0 = bị khoá. |
| `group` | `integer` | Nhóm khách hàng (giá trị gốc của cột). |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |
| `email_verified` | `boolean` | Địa chỉ e-mail đã được xác minh hay chưa. |
| `email_verification_required` | `boolean` | Cửa hàng có yêu cầu xác minh e-mail hay không. |
| `default_address_id` | `string \| null` | Id của địa chỉ mặc định. |
| `default_address` | [CustomerAddress](#customeraddress) | Địa chỉ mặc định (dạng CustomerAddress), hoặc null. |

### Profile

Các trường khách hàng theo cấu hình của cửa hàng; status và password bị bỏ qua

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `first_name` | `string` | Tên. |
| `fields` | `object` | Trường tuỳ chỉnh của cửa hàng theo mã, ví dụ {"size": "M"}; trường nhiều lựa chọn là một danh sách. Trường không bắt buộc mà không gửi thì giữ câu trả lời cũ. Lỗi có tên fields.&lt;mã&gt;. |

### FrontPasswordForgotResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `sent` | `boolean` | Luôn là true. |

### ForgotPassword

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `email` | `string` (email) | Email của tài khoản; phản hồi giống nhau dù tài khoản có tồn tại hay không. *(bắt buộc)* |

### FrontPasswordResetResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `reset` | `boolean` | Luôn là true. |

### ResetPassword

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `email` | `string` (email) | Email của tài khoản. *(bắt buộc)* |
| `token` | `string` | Token trong email đặt lại mật khẩu. *(bắt buộc)* |
| `password` | `string` | Mật khẩu mới. *(bắt buộc)* |
| `password_confirmation` | `string` | Nhập lại mật khẩu. *(bắt buộc)* |

### FrontRegisterResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `customer` | [CustomerProfile](#customerprofile) | Tài khoản mới. |
| `access_token` | `string` | Bearer token để gửi dưới dạng Authorization: Bearer &lt;token&gt;. |
| `token_type` | `string` | Luôn là Bearer. |
| `scopes` | danh sách `string` | Các quyền (ability) của token. |
| `expires_at` | `string \| null` | Lúc access token hết hạn (ISO 8601). |
| `expires_in` | `integer \| null` | Số giây còn lại trước khi access token hết hạn. |
| `session_id` | `string` | Id của phiên API. |
| `refresh_token` | `string` | Chỉ khi with_refresh=true: refresh token dùng một lần, chỉ hiện một lần. |
| `refresh_expires_at` | `string` | Chỉ khi with_refresh=true: lúc refresh token hết hạn (ISO 8601). |
| `cart_merge` | `object \| null` | Chỉ với khách: kết quả gộp giỏ vãng lai có X-Cart-Token đã gửi; null khi không gửi hoặc giỏ trống. |

### Register

Các trường khách hàng khác theo cấu hình của cửa hàng (last_name, phone, address1…, trường tuỳ biến, trường captcha khi được bật); with_refresh, device_name như ở login

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `first_name` | `string` | Tên. *(bắt buộc)* |
| `email` | `string` (email) | Email; cũng là tên đăng nhập. *(bắt buộc)* |
| `password` | `string` | Mật khẩu (áp dụng quy tắc mật khẩu của site). *(bắt buộc)* |
| `password_confirmation` | `string` | Nhập lại mật khẩu. *(bắt buộc)* |
| `with_refresh` | `boolean` | Trả thêm refresh token. |
| `device_name` | `string` | Tên hiện trong danh sách thiết bị đang đăng nhập. |
| `fields` | `object` | Trường tuỳ chỉnh của cửa hàng theo mã, ví dụ {"size": "M"}; trường nhiều lựa chọn là một danh sách. Trường không bắt buộc mà không gửi thì giữ câu trả lời cũ. Lỗi có tên fields.&lt;mã&gt;. |

### Cart

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `stores` | danh sách `object` | Giỏ chia theo cửa hàng. Một giỏ chứa sản phẩm của cửa hàng ứng với tên miền này. |
| `line_count` | `integer` | Số dòng. |
| `item_count` | `number` | Tổng số lượng của mọi dòng. |
| `currency` | `string` | Tiền tệ hiển thị của giá. |

### FrontCartItemsRequest

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `product_id` | `string` | Id của sản phẩm. *(bắt buộc)* |
| `qty` | `number` | Số lượng cần thêm. *(bắt buộc)* |
| `options` | `object` | Một giá trị cho mỗi nhóm thuộc tính của sản phẩm: {group_id: giá trị}, như attributes của sản phẩm liệt kê. |

### FrontCartItemsUpdateRequest

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `qty` | `number` | Số lượng mới của dòng. *(bắt buộc)* |

### CheckoutState

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `store_id` | `string` | Cửa hàng đang đặt hàng. |
| `address` | `object \| null` | Địa chỉ giao hàng đã nhập; null khi chưa có. |
| `save_address` | `boolean` | Địa chỉ có được lưu vào sổ địa chỉ của khách hàng hay không. |
| `shipping_method` | `object \| null` | Cách giao hàng đã chọn, như trong ShippingRate; null khi chưa chọn. |
| `payment_method` | `string \| null` | Mã cách thanh toán đã chọn. |
| `promotions` | danh sách `string` | Luôn rỗng: bản này không có khuyến mãi. |
| `captcha` | `object \| null` | Chỉ có khi đọc checkout: captcha mà lệnh đặt đơn đòi hỏi; null khi không cần. |

### FrontCheckoutAddressUpdateRequest

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `first_name` | `string` | Tên người nhận. |
| `last_name` | `string` | Họ người nhận. |
| `first_name_kana` | `string` | Tên viết kana (cửa hàng Nhật Bản). |
| `last_name_kana` | `string` | Họ viết kana (cửa hàng Nhật Bản). |
| `email` | `string` | Email nhận xác nhận đơn hàng. |
| `phone` | `string` | Số điện thoại. |
| `city` | `string` | Thành phố hoặc tỉnh. |
| `district` | `string` | Quận/huyện. |
| `ward` | `string` | Phường/xã. |
| `address1` | `string` | Dòng địa chỉ thứ nhất. |
| `address2` | `string` | Dòng địa chỉ thứ hai. |
| `address3` | `string` | Dòng địa chỉ thứ ba. |
| `postcode` | `string` | Mã bưu chính. |
| `country` | `string` | Mã quốc gia (ISO 3166-1 alpha-2, vd VN). |
| `company` | `string` | Tên công ty. |
| `comment` | `string` | Ghi chú cho cửa hàng. |
| `address_id` | `string` | Một trong các địa chỉ đã lưu của khách hàng |
| `save_address` | `boolean` | Khách hàng đã đăng nhập: lưu luôn vào sổ địa chỉ. |

### FrontCheckoutPaymentMethodUpdateRequest

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `key` | `string` | Key của một phương thức thanh toán lấy từ checkout/payment-methods. *(bắt buộc)* |

### FrontCheckoutPaymentMethodsResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `required` | `boolean` | Có bắt buộc chọn hay không. |
| `methods` | danh sách [PaymentMethod](#paymentmethod) | Các cách được chọn. |
| `selected` | `string \| null` | Mã cách đã chọn, khi cách đó vẫn còn. |

### FrontCheckoutPlaceRequest

Kèm câu trả lời captcha khi GET checkout có nêu, ở đúng trường được nêu; sai thì nhận lỗi ở trường captcha_field.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `store_id` | `string` | Cửa hàng có các dòng cần đặt (một giỏ có thể chứa hàng của nhiều cửa hàng). |
| `return_url` | `string` | Nơi người trả tiền quay về sau cổng thanh toán: một địa chỉ nằm dưới địa chỉ chủ site đã khai (GP247_PAYMENT_RETURN_URLS). Địa chỉ khác bị bỏ qua, người trả tiền dừng ở trang của site. |

### FrontCheckoutPlaceResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `order` | [PlacedOrder](#placedorder) |  |
| `access_token` | `string` | Chỉ với khách vãng lai: mở tình trạng thanh toán và việc huỷ đơn này, gửi ở X-Order-Access. |
| `payment` | `object` |  |

### FrontCheckoutShippingMethodUpdateRequest

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `rate_id` | `string` | Id của một phương thức giao hàng lấy từ checkout/shipping-methods. *(bắt buộc)* |

### FrontCheckoutShippingMethodsResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `required` | `boolean` | Có gì cần giao hay không. |
| `rates` | danh sách [ShippingRate](#shippingrate) | Các lựa chọn giao hàng, rẻ nhất trước. |
| `unquotable` | danh sách `string` | Mã các hãng không báo giá được. |
| `selected` | `string \| null` | Id lựa chọn đã chọn, khi lựa chọn đó vẫn còn. |

### CheckoutTotals

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `store_id` | `string` | Cửa hàng đang đặt hàng. |
| `lines` | danh sách `object` | Các dòng cần hiện: tạm tính, thuế, phí giao và tổng, bỏ dòng không có gì. |
| `currency` | `string` | Tiền tệ hiển thị. |

### Order

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id đơn hàng. |
| `customer_id` | `string \| null` | Id khách hàng ('0' hoặc rỗng với đơn của khách vãng lai). |
| `status` | `integer` | Id trạng thái đơn hàng (các trạng thái cấu hình trên màn quản trị đơn hàng). |
| `payment_status` | `integer` | Id trạng thái thanh toán. |
| `shipping_status` | `integer` | Id trạng thái giao hàng. |
| `currency` | `string` | Tiền tệ của đơn hàng. |
| `exchange_rate` | `number` | Tỷ giá dùng cho đơn hàng. |
| `subtotal` | `number` | Tổng các dòng. |
| `tax` | `number` | Thuế. |
| `shipping` | `number` | Phí giao hàng. |
| `discount` | `number` | Giảm giá. |
| `other_fee` | `number` | Phí khác. |
| `total` | `number` | Số tiền phải trả. |
| `received` | `number` | Số tiền đã nhận đến lúc này. |
| `balance` | `number` | Số tiền còn phải trả. |
| `first_name` | `string \| null` | Tên người nhận hàng. |
| `last_name` | `string \| null` | Họ người nhận hàng. |
| `email` | `string \| null` | E-mail người mua. |
| `phone` | `string \| null` | Điện thoại người mua. |
| `company` | `string \| null` | Công ty. |
| `country` | `string \| null` | Mã quốc gia. |
| `postcode` | `string \| null` | Mã bưu chính. |
| `city` | `string \| null` | Thành phố. |
| `district` | `string \| null` | Quận/huyện. |
| `ward` | `string \| null` | Phường/xã. |
| `address1` | `string \| null` | Địa chỉ dòng 1. |
| `address2` | `string \| null` | Địa chỉ dòng 2. |
| `address3` | `string \| null` | Địa chỉ dòng 3. |
| `comment` | `string \| null` | Ghi chú của người mua. |
| `payment_method` | `string \| null` | Key của plugin thanh toán. |
| `shipping_method` | `string \| null` | Key của plugin giao hàng. |
| `store_id` | `string \| null` | Cửa hàng của đơn hàng. |
| `details` | danh sách [OrderLine](#orderline) | Các dòng của đơn hàng. |
| `totals` | danh sách [OrderTotal](#ordertotal) | Các dòng tổng tiền theo thứ tự hiển thị. |
| `created_at` | `string \| null` | Thời điểm tạo (ISO 8601). |
| `updated_at` | `string \| null` | Thời điểm thay đổi gần nhất (ISO 8601). |
| `ip` | `string \| null` | chỉ API quản trị. Địa chỉ IP mà đơn hàng gửi tới từ đó. *(chỉ API quản trị)* |
| `user_agent` | `string \| null` | chỉ API quản trị. User agent của trình duyệt / ứng dụng. *(chỉ API quản trị)* |
| `device_type` | `string \| null` | chỉ API quản trị. Loại thiết bị (desktop, phone, tablet, other). *(chỉ API quản trị)* |
| `domain` | `string \| null` | chỉ API quản trị. Tên miền site nơi đặt đơn. *(chỉ API quản trị)* |
| `transaction` | `string \| null` | chỉ API quản trị. Mã giao dịch kiểu cũ. *(chỉ API quản trị)* |
| `transactions` | danh sách [OrderTransaction](#ordertransaction) | chỉ API quản trị, khi có include=transactions: các khoản thu chi tiền của đơn hàng. *(chỉ API quản trị, chỉ khi có include `transactions`)* |
| `histories` | danh sách [OrderHistory](#orderhistory) | chỉ API quản trị, khi có include=histories: các dòng lịch sử đơn hàng (văn bản thuần). *(chỉ API quản trị, chỉ khi có include `histories`)* |

### FrontMemberOrdersCancelResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `order` | [PlacedOrder](#placedorder) |  |
| `payment` | `object` |  |

### FrontMemberOrdersPaymentResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `order` | [PlacedOrder](#placedorder) |  |
| `payment` | `object` |  |

### FrontOrdersCancelResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `order` | [PlacedOrder](#placedorder) |  |
| `payment` | `object` |  |

### FrontOrdersPaymentResult

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `order` | [PlacedOrder](#placedorder) |  |
| `payment` | `object` |  |

### ProductAttributeGroup

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `group_id` | `string` | Id nhóm thuộc tính; giỏ hàng nhận lựa chọn dưới dạng options[group_id]. |
| `name` | `string` | Tên nhóm, vd Màu sắc. |
| `required` | `boolean` | Luôn là true: phải chọn mọi nhóm. |
| `options` | danh sách `object` | Các lựa chọn của nhóm: {value, add_price}; add_price là phụ phí, null khi giá bị ẩn. |

### CartLine

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id của dòng, dùng cho cart/items/{rowId}. |
| `product_id` | `string` | Id sản phẩm. |
| `sku` | `string \| null` | SKU. |
| `name` | `string` | Tên sản phẩm theo ngôn ngữ yêu cầu. |
| `image` | `string \| null` | Địa chỉ đầy đủ của ảnh nhỏ; null khi sản phẩm không còn. |
| `qty` | `number` | Số lượng. |
| `options` | danh sách `object` | Thuộc tính đã chọn: {group_id, name, add_price}. |
| `unit_price` | `number \| null` | Giá một sản phẩm kèm lựa chọn, do máy chủ tính theo tiền tệ của giỏ; null khi không tính được hoặc cửa hàng ẩn giá. |
| `line_total` | `number \| null` | unit_price x qty; null theo unit_price. |
| `purchasable` | `boolean` | False khi dòng này không mua được nữa. |
| `reason` | `string \| null` | Vì sao không mua được: not_for_sale hoặc missing_options; null khi mua được. |

### PaymentMethod

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `key` | `string` | Key của plugin thanh toán để gửi dưới dạng key. |
| `title` | `string` | Nhãn. |
| `note` | `string` | Ghi chú thêm của phương thức. |
| `type` | `string` | none = không có bước thanh toán trực tuyến; hosted = người trả tiền được chuyển tới trang của cổng thanh toán. |

### PlacedOrder

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Mã đơn. |
| `store_id` | `string` | Cửa hàng. |
| `status` | `integer` | Id trạng thái đơn. |
| `payment_status` | `integer` | Id trạng thái thanh toán. |
| `total` | `number` | Tổng theo tiền tệ của đơn. |
| `received` | `number` | Số tiền đã ghi nhận. |
| `balance` | `number` | Số tiền còn phải trả. |
| `currency` | `string` | Tiền tệ. |

### ShippingRate

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id báo giá để gửi dưới dạng rate_id. |
| `plugin_key` | `string` | Key của plugin giao hàng. |
| `service_code` | `string` | Mã dịch vụ bên trong plugin. |
| `title` | `string` | Nhãn để hiển thị. |
| `amount` | `number` | Giá theo tiền tệ hiển thị. |
| `currency` | `string` | Tiền tệ hiển thị. |
| `eta_min_days` | `integer \| null` | Thời gian giao nhanh nhất, tính bằng ngày. |
| `eta_max_days` | `integer \| null` | Thời gian giao chậm nhất, tính bằng ngày. |

### OrderLine

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id dòng. |
| `product_id` | `string` | Id sản phẩm. |
| `sku` | `string \| null` | SKU tại thời điểm đặt đơn. |
| `name` | `string \| null` | Tên sản phẩm tại thời điểm đặt đơn. |
| `price` | `number` | Đơn giá. |
| `qty` | `number` | Số lượng. |
| `discount` | `number` | Giảm giá của dòng. |
| `tax` | `number` | Thuế của dòng. |
| `tax_rate` | `number` | Thuế suất tính bằng phần trăm. |
| `total_price` | `number` | Thành tiền của dòng. |
| `attribute` | `string \| null` | Các thuộc tính đã chọn dưới dạng chuỗi mã hoá JSON {group_id: 'name__price[__slug]'}, giá trị gốc của cột. |

### OrderTotal

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `code` | `string` | Mã dòng, vd subtotal, tax, shipping, discount, total. |
| `title` | `string` | Nhãn của dòng. |
| `value` | `number` | Số tiền. |
| `text` | `string` | Số tiền đã định dạng để hiển thị. |

### OrderTransaction

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id giao dịch. |
| `type` | `string` | Loại khoản thu chi (vd payment, refund). |
| `amount` | `number` | Số tiền. |
| `currency` | `string` | Tiền tệ. |
| `method` | `string \| null` | Key của phương thức thanh toán. |
| `gateway_transaction_id` | `string \| null` | Mã tham chiếu tại cổng thanh toán. |
| `paid_at` | `string \| null` | Thời điểm thanh toán (ISO 8601). |
| `created_at` | `string \| null` | Thời điểm ghi nhận (ISO 8601). |

### OrderHistory

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `string` | Id dòng lịch sử. |
| `content` | `string` | Nội dung dòng lịch sử (đã bỏ HTML). |
| `order_status_id` | `integer` | Trạng thái đơn hàng tại thời điểm ghi dòng. |
| `admin_id` | `string \| null` | Quản trị viên đã ghi dòng này. |
| `customer_id` | `string \| null` | Khách hàng đã ghi dòng này. |
| `created_at` | `string \| null` | Thời điểm ghi (ISO 8601). |

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
