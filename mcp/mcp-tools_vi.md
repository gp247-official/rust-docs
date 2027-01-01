> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./mcp-tools.md) · [🇯🇵 日本語](./mcp-tools_ja.md)

# Công cụ MCP: agent làm được gì

## Giới thiệu
Trang này liệt kê những việc AI agent làm được trong cửa hàng S-Cart Rust, quyền cần có cho từng việc, và cách giữ an toàn khi cho agent **sửa** dữ liệu. Dành cho chủ cửa hàng đã nối agent theo [Cho AI agent làm việc với cửa hàng](./mcp-quickstart_vi.md).

## Nhìn nhanh

```mermaid
flowchart LR
    A["Bạn ra lệnh"] --> B["Agent xem trước<br/>chưa đổi gì"]
    B --> C{"Bạn đồng ý?"}
    C -- "có" --> D["Agent gửi mã<br/>cửa hàng đổi"]
    C -- "không" --> E["Không có gì đổi"]
```

- **18 công cụ**: 13 để xem, bật sẵn; 5 để sửa, tắt sẵn.
- **Việc quan trọng cần hai bước**: agent phải cho bạn xem trước, rồi mới nhận được phép làm.
- **Không có công cụ xoá, sửa giá, hoàn tiền** hay đặt lại số tồn kho.

## Công cụ xem

| Công cụ | Agent trả lời được | Màn cần mở được |
| --- | --- | --- |
| `store_info` | Tên cửa hàng, tiền tệ, danh sách trạng thái | Không cần |
| `search_products`, `get_product` | Giá, tồn, mô tả sản phẩm | Sản phẩm |
| `list_categories` | Cây danh mục | Danh mục |
| `low_stock_products` | Sản phẩm sắp hết hàng | Sản phẩm |
| `search_orders`, `get_order` | Đơn hàng, lịch sử xử lý, tiền đã thu | Đơn hàng |
| `search_customers`, `get_customer` | Khách và số đơn đã mua | Khách hàng |
| `sales_summary` | Doanh số theo ngày, sản phẩm bán chạy | Báo cáo sản phẩm |
| `recent_changes` | Vừa có gì thay đổi | Một màn có sự kiện (Đơn hàng, Sản phẩm hoặc Khách hàng) |
| `seo_audit`, `get_seo` | Trang nào có vấn đề với Google | Kiểm tra SEO |

`recent_changes` cần bật **Nhật ký sự kiện cho đồng bộ (ERP)** ở màn **Quản lý API**.

## Công cụ sửa
Chủ site bật từng công cụ ở **MCP Server → Cấu hình MCP → Công cụ ghi**.

![Mục Công cụ ghi ở màn Cấu hình MCP Server: năm công cụ, mỗi công cụ một ô bật riêng](./images/mcp-tools-settings_vi.png)

| Công cụ | Làm gì | Quyền cần | Xem trước? |
| --- | --- | --- | --- |
| `update_order_status` | Đổi trạng thái đơn. Huỷ đơn thì trả hàng về kho, như bấm trên màn | Sửa Đơn hàng | Có |
| `update_shipping_status` | Đổi trạng thái giao hàng | Sửa Đơn hàng | Có |
| `add_order_note` | Thêm ghi chú nội bộ vào đơn | Sửa Đơn hàng | Không, vì chỉ thêm chữ |
| `adjust_stock` | Nhập thêm hoặc xuất bớt kho | Sửa Sản phẩm | Có |
| `update_seo` | Sửa tiêu đề, mô tả SEO; ẩn trang khỏi Google | Sửa trên màn Kiểm tra SEO và màn của nội dung đó | Có, khi đổi việc trang hiện trên Google |

Token cũng phải ở mức **Đọc + ghi**. Token **Chỉ đọc** không thấy các công cụ này.

## Xem trước rồi mới đồng ý
1. Bạn nói: *"Huỷ đơn 1234."*
2. Agent gọi công cụ lần đầu. Cửa hàng **không đổi gì**, chỉ trả về: trạng thái cũ, trạng thái mới, ghi chú sẽ lưu, có trả hàng về kho không, và một mã.
3. Agent cho bạn xem và hỏi. Bạn đồng ý thì agent gửi lại kèm mã, cửa hàng mới đổi.

Mã do cửa hàng cấp, dùng **một lần**, sống **5 phút**, chỉ đúng cho thay đổi đó và token đó. Đơn bị người khác đổi trong lúc chờ thì mã hết tác dụng, agent phải xem trước lại.

> ⚠️ **Lưu ý:** cửa hàng bắt agent phải qua bước xem trước, nhưng **hỏi bạn hay không là do agent**. Hãy giữ chế độ hỏi trước khi chạy công cụ trong ứng dụng AI, và chỉ bật công cụ sửa nào bạn thật sự dùng.

## Giữ an toàn
- **Mỗi người một tài khoản quản trị, mỗi agent một token**, để biết ai làm gì và ngắt đúng chỗ.
- **Cấp token ít quyền nhất**: chọn **Chỉ đọc**, hoặc giới hạn token vào vài công cụ.
- **Chữ do khách viết có thể chứa câu lệnh lừa agent**, ví dụ trong ghi chú đơn. S-Cart đánh dấu phần chữ này là dữ liệu, nhưng bạn vẫn nên đọc bản xem trước trước khi đồng ý.
- **Xem lại Nhật ký truy cập** định kỳ: mỗi lần agent dùng công cụ là một dòng.

## Điều kiện & ràng buộc
- **Kho không xuống dưới 0**: agent xuất nhiều hơn số đang có thì bị từ chối.
- **Mở lại đơn đã huỷ cần đủ hàng trong kho**, như trên màn đơn hàng.
- **Lịch sử đơn ghi tên chủ token** và chữ "(MCP)", để phân biệt với người bấm tay.
- **Địa chỉ canonical phải là `http` hoặc `https` đầy đủ.**
- **Thông tin liên hệ của khách được che** trong mọi câu trả lời, trừ khi chủ site cho phép gửi.

## Hỏi & Đáp (Q&A)
**Câu 1: Agent có thể đổi giá hay xoá sản phẩm không?**

→ Không. Không có công cụ cho việc đó.

**Câu 2: Vì sao agent nói không có công cụ ghi dù tôi đã bật?**

→ Token ở mức **Chỉ đọc**, hoặc tài khoản chỉ xem được mà không sửa được màn đó. Tạo token mới mức **Đọc + ghi**.

**Câu 3: Lỡ đồng ý nhầm thì sao?**

→ Sửa lại trên trang quản trị như khi bấm nhầm. Lịch sử đơn và Nhật ký truy cập cho biết đã đổi gì, lúc nào.

**Câu 4: Muốn phần mềm kho tự cập nhật tồn mỗi đêm thì dùng MCP à?**

→ Không. MCP dành cho việc có người trò chuyện với agent. Phần mềm tự chạy thì dùng [REST API](../api/api-sync_vi.md).

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
