> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./mcp-quickstart.md) · [🇯🇵 日本語](./mcp-quickstart_ja.md)

# Cho AI agent làm việc với cửa hàng (MCP)

## Giới thiệu
Trang này hướng dẫn nối một AI agent (Claude, Cursor, VS Code…) với S-Cart Rust để hỏi bằng lời: "hôm nay có bao nhiêu đơn mới?", "sản phẩm nào sắp hết hàng?". Dành cho chủ cửa hàng và nhân viên quản trị, không cần biết lập trình. Cách nối này dùng **MCP**, một chuẩn chung để AI agent dùng công cụ của phần mềm khác.

## Nhìn nhanh

```mermaid
flowchart LR
    A["1. Bật MCP<br/>(chủ site)"] --> B["2. Tạo token"]
    B --> C["3. Nối agent"]
    C --> D["4. Hỏi thử"]
```

- **MCP tắt sẵn.** Không bật thì không ai nối được.
- **Agent có đúng quyền của người tạo token**, không hơn. Nhân viên không xem được khách hàng thì agent của họ cũng không.
- **Lúc đầu agent chỉ xem.** Các công cụ sửa dữ liệu tắt sẵn, chủ site bật từng cái khi muốn.
- **Email, điện thoại, địa chỉ của khách được che** trước khi gửi cho agent.

## Chặng 1: Bật MCP (chủ site, một lần)
1. Trên trang quản trị, mở **MCP Server**, bấm **Cấu hình MCP**.
2. Bật **Bật endpoint MCP**, rồi lưu.
3. Nhân viên muốn dùng thì vai trò của họ cần quyền **MCP server — use (own tokens)**.

> ⚠️ **Lưu ý:** site phải chạy `https`. Không có `https` thì token đi qua mạng không mã hoá, người khác đọc được.

## Chặng 2: Tạo token
Token là chìa khoá riêng cho agent, thay cho mật khẩu của bạn.

1. Mở **MCP Server**. Ở khung **Tạo token**, đặt tên dễ nhận ra, ví dụ `Laptop – Claude Code`.
2. Chọn **Chỉ đọc**.
3. Để nguyên số ngày hiệu lực, hoặc rút ngắn. Bấm **Tạo token**.
4. **Chép token ngay**: token chỉ hiện một lần. Lưu vào trình quản lý mật khẩu.

![Khung Tạo token với tên, mức truy cập, số ngày hiệu lực và danh sách công cụ](./images/mcp-quickstart-token_vi.png)

Nên dùng một token cho mỗi máy, mỗi agent. Mất máy nào thì thu hồi đúng token đó.

## Chặng 3: Nối agent
Màn **MCP Server** có phần **Kết nối agent** với địa chỉ của site và đoạn cấu hình cho từng agent, chỉ cần bấm **Sao chép**. Địa chỉ có dạng `https://<tên-miền>/api/core/mcp`.

![Phần Kết nối agent: địa chỉ endpoint, các thẻ Claude Code, Cursor, VS Code và nút Kiểm tra kết nối](./images/mcp-quickstart-connect_vi.png)

### Claude Code
1. Mở Terminal, đặt token vào biến môi trường:

   ```bash
   export GP247_MCP_TOKEN="<token>"
   ```

   Trên Windows PowerShell:

   ```powershell
   $env:GP247_MCP_TOKEN = "<token>"
   ```

2. Trong cùng cửa sổ, chạy (PowerShell thì viết `$env:GP247_MCP_TOKEN` thay cho `$GP247_MCP_TOKEN`):

   ```bash
   claude mcp add --transport http gp247 https://<tên-miền>/api/core/mcp --header "Authorization: Bearer $GP247_MCP_TOKEN"
   ```

3. Chạy `claude mcp list`. Thấy dòng `gp247` kèm trạng thái đã kết nối là được.

### Cursor
Đặt token vào biến môi trường như trên, mở Cursor từ cửa sổ đó, rồi thêm vào file `mcp.json`:

```json
{
  "mcpServers": {
    "gp247": {
      "url": "https://<tên-miền>/api/core/mcp",
      "headers": { "Authorization": "Bearer ${env:GP247_MCP_TOKEN}" }
    }
  }
}
```

### VS Code
Chép đoạn cấu hình cho VS Code ở màn **MCP Server** vào file `.vscode/mcp.json`. VS Code hỏi token khi nối lần đầu và tự cất giữ.

### Claude Desktop, claude.ai
Thêm một custom connector với địa chỉ của site. Nếu tài khoản có mục **Request headers**, thêm header `Authorization` với giá trị `Bearer <token>`.

## Chặng 4: Kiểm tra và hỏi thử
1. Ở màn **MCP Server**, bấm **Kiểm tra kết nối**. Trình duyệt gọi thử địa chỉ giống như agent và báo token có tới nơi không.
2. Hỏi agent một câu: *"Dùng gp247, cho tôi biết 5 đơn mới nhất và trạng thái của chúng."*

Xem agent làm được gì ở [Công cụ MCP](./mcp-tools_vi.md).

## Điều kiện & ràng buộc
- **Token có hạn**, mặc định 30 ngày, để một token bị quên không mở cửa mãi.
- **Đổi mật khẩu thì mọi token MCP của bạn hết hiệu lực.** Tạo token mới và dán lại vào agent.
- **Đổi quyền có tác dụng ngay** với agent đang nối.
- **Mỗi token gọi tối đa 60 lần một phút**, đổi được ở màn cấu hình.
- **Mọi lần agent dùng công cụ đều được ghi lại** ở màn **Nhật ký truy cập**: ai, token nào, hỏi gì, kết quả ra sao.

## Hỏi & Đáp (Q&A)
**Câu 1: Dữ liệu cửa hàng có bị gửi cho công ty AI không?**

→ Có, phần agent hỏi tới. Câu trả lời của S-Cart đi vào agent, rồi tới nhà cung cấp AI của agent đó. Vì vậy thông tin liên hệ của khách được che sẵn; chỉ bật **Gửi thông tin liên hệ của khách cho agent** khi bạn chắc chắn được phép.

**Câu 2: Agent báo `401`?**

→ Token sai, hết hạn, bị thu hồi, hoặc bạn vừa đổi mật khẩu. Nếu token đúng, bấm **Kiểm tra kết nối**: máy chủ đứng trước site có thể đã bỏ mất header `Authorization`.

**Câu 3: Agent báo `404`?**

→ MCP đang tắt, hoặc công tắc **REST API (tất cả nhóm)** ở màn **Quản lý API** đang tắt.

**Câu 4: Agent không thấy công cụ tôi cần?**

→ Công cụ đó đang tắt trên site, token bị giới hạn, hoặc tài khoản không mở được màn quản trị tương ứng.

**Câu 5: Muốn ngắt ngay một agent?**

→ Ở danh sách token, bấm **Thu hồi**. Có hiệu lực ngay.

**Câu 6: Muốn bỏ hẳn MCP khỏi máy chủ?**

→ Người quản trị máy chủ đặt biến môi trường `GP247_MCP_ROUTES=false` rồi khởi động lại.

---

<sub>📅 **Cập nhật lần cuối:** 2027-01-01 · ✍️ **Tác giả (Author):** GP247</sub>
