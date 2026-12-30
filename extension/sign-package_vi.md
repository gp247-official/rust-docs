> 🌐 **Ngôn ngữ:** 🇻🇳 Tiếng Việt (hiện tại) · [🇬🇧 English](./sign-package.md) · [🇯🇵 日本語](./sign-package_ja.md)

# Tạo khoá và ký gói tiện ích

## Giới thiệu
Trang này hướng dẫn người làm giao diện và plugin khai báo tạo khoá ký, ký gói, và khai khoá đó là tin cậy trên site. Đọc xong, bạn có một cặp
khoá, biết cất nó ở đâu, và biết phải làm gì khi khoá bị mất hoặc bị lộ.

## Nhìn nhanh

```mermaid
flowchart LR
    A["Tạo khoá<br/>(một lần)"] --> B["Thêm khoá<br/>công khai<br/>vào site"] --> C["Ký gói<br/>(mỗi bản)"] --> D["Cài gói"]
```

- **Khoá bí mật** dùng để ký. Chỉ mình bạn giữ.
- **Khoá công khai** đưa cho site. Site dùng nó để biết gói đúng là của bạn và chưa bị ai sửa.
- **Sửa một ký tự sau khi ký** là gói bị từ chối. Sửa xong thì ký lại.

Dịch vụ ngoài và plugin viết bằng Rust không cần bước này.

## Chuẩn bị

- Máy có Docker và image S-Cart Rust. Trang này gọi image là `s-cart:local`, đúng tên trong hướng dẫn cài bằng Docker. Image của bạn tên khác thì
  thay vào; `docker images s-cart` cho biết tên.
- Một terminal Linux. Trên Windows, dùng WSL (ví dụ Ubuntu), không dùng PowerShell.
- Một thư mục làm việc **nằm ngoài** mã nguồn của site:

  ```sh
  mkdir -p ~/my-extensions
  cd ~/my-extensions
  ```

Các lệnh tạo khoá và ký không cần site đang chạy, cũng không cần mạng.

## Tạo cặp khoá

1. Chạy lệnh sau trong `~/my-extensions`:

   ```sh
   docker run --rm --user "$(id -u):$(id -g)" --env LOG_LEVEL=error --volume "$PWD:/work" \
     s-cart:local gp247:ext-keygen /work/keys --name my-shop
   ```

   Kết quả: thư mục `keys` có hai file.

   | File | Là gì |
   |---|---|
   | `my-shop.secret.json` | Khoá **bí mật** |
   | `my-shop.public.json` | Khoá công khai, đưa cho ai cũng được |

   Lệnh không bao giờ ghi đè khoá cũ: trùng tên thì nó dừng và báo `already exists`.

2. Cất khoá bí mật cho đúng chỗ:
   - Chép ra một nơi an toàn thứ hai, như trình quản lý mật khẩu.
   - **Không** để trên máy chủ của site. Máy chủ chỉ cần khoá công khai.
   - **Không** đưa vào Git, không gửi qua email hay chat, không bỏ vào thư mục gói.

## Khai khoá là tin cậy trên site

**Cách 1: trong trang quản trị**

1. Mở **Khoá tin cậy** (`/gp247_admin/extension/keys`).
2. Dán giá trị `publicKey` trong file `my-shop.public.json`, rồi đặt nhãn dễ nhớ.
3. Nhập mật khẩu quản trị của chính bạn, rồi bấm **Thêm khoá**. Site hỏi lại mật khẩu để người ngồi vào máy bạn đang mở sẵn không thêm được khoá lạ.

![Form Thêm khoá đã điền khoá công khai, nhãn và mật khẩu hiện tại, nút Thêm khoá ở góc phải](./images/sign-package-keys_vi.png)

**Cách 2: bằng lệnh**, trong thư mục `deploy/docker` của site:

```sh
docker compose exec web s-cart gp247:ext-key-add "<publicKey>" --label "My shop"
docker compose exec web s-cart gp247:ext-key-list
```

Lệnh đầu hỏi xác nhận. Chạy từ script thì thêm `--force`.

> ⚠️ **Lưu ý:** thêm một khoá nghĩa là site nhận **mọi** gói ký bằng khoá đó. Chỉ thêm khoá của chính bạn hoặc của người bạn tin.

## Ký gói

1. Đặt thư mục gói trong `~/my-extensions`, ví dụ `notice-plugin`.
2. Ký:

   ```sh
   docker run --rm --user "$(id -u):$(id -g)" --env LOG_LEVEL=error --volume "$PWD:/work" \
     s-cart:local gp247:ext-sign /work/notice-plugin --key /work/keys/my-shop.secret.json
   ```

   Kết quả: dòng `Signed 5 file(s) with key …`; số file tuỳ gói. Trong thư mục gói có thêm `checksums.json` (danh sách file) và `signature` (chữ ký).

3. Đóng `.zip` nếu muốn tải lên từ trang quản trị. Nén **nội dung** của thư mục, không nén cả thư mục:

   ```sh
   (cd notice-plugin && zip -r ../notice-plugin-1.0.0.zip .)
   ```

   Trên Windows, lệnh `Compress-Archive` của Windows PowerShell 5.1 ghi sai dấu phân cách thư mục nên gói bị từ chối (`unsafe_entry`). Trong Command Prompt,
   dùng `tar` có sẵn của Windows:

   ```bat
   cd notice-plugin
   tar -a -c -f ..\notice-plugin-1.0.0.zip *
   ```

Ký kiểm được file có bị sửa không. Nó **không** kiểm nội dung gói đúng hay sai; việc đó site làm khi cài.

## Khi mất khoá, lộ khoá, đổi khoá

| Tình huống | Làm gì |
|---|---|
| **Mất** khoá bí mật | Tạo khoá mới, thêm vào site. Gói đang chạy vẫn chạy, nhưng gói ký khoá mới **không** cập nhật được gói cũ (`signer_changed`): gỡ gói cũ rồi cài lại |
| **Lộ** khoá bí mật | Thu hồi ngay trên mọi site, tạo khoá mới, ký lại các gói. Kiểm xem trong lúc đó có ai cài gói lạ không |
| Không dùng khoá của ai đó nữa | Thu hồi khoá đó |

Thu hồi ở màn **Khoá tin cậy**, hoặc bằng lệnh. Mã khoá là dòng 16 ký tự mà `gp247:ext-key-list` in ra:

```sh
docker compose exec web s-cart gp247:ext-key-revoke <key id>
```

Thu hồi chỉ chặn lần cài sau. Gói đã cài bằng khoá đó **vẫn chạy**; `gp247:doctor` nhắc bạn ở dòng `extension_integrity`. Không tin gói đó nữa thì tắt
hoặc gỡ nó.

> ⚠️ **Lưu ý:** khoá đã thu hồi thì **không thêm lại được** trên site đó. Chỉ thu hồi khi chắc chắn; muốn dùng tiếp thì phải tạo khoá mới, gỡ các gói cũ và cài
> lại bản ký bằng khoá mới.

Gỡ gói rồi cài lại thì cấu hình đã lưu của gói được giữ.

## Hỏi & Đáp (Q&A)

**Câu 1: Tôi chỉ dùng cho site của mình, có bỏ qua việc ký được không?**

→ Không. Gói không có chữ ký luôn bị từ chối (`signature_untrusted`). Nhờ vậy site không bao giờ chạy một gói bị người khác sửa trên đường đi.

**Câu 2: Một khoá ký được nhiều gói không?**

→ Được. Nên dùng một khoá cho mọi tiện ích của bạn.

**Câu 3: Có cần khoá riêng cho từng site không?**

→ Không. Thêm cùng một khoá công khai vào từng site.

**Câu 4: Trong thư mục gói có file `.DS_Store` hoặc `README.md` thì sao?**

→ Lệnh ký vẫn chạy, nhưng site từ chối gói (`unsafe_entry`, `file_not_allowed`). Xoá các file đó rồi ký lại.

---

<sub>📅 **Cập nhật lần cuối:** 2026-12-30 · ✍️ **Tác giả (Author):** GP247</sub>
