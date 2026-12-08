# Hotkey Translator

Bôi đen text bất kỳ trên trình duyệt, bấm phím tắt, bản dịch hiện ngay tại chỗ dưới dạng tooltip.
Chỉ dịch hai chiều **Anh ↔ Việt**. Từ tiếng Anh bạn tra được lưu vào sổ để ôn lại theo lịch.

Dịch **on-device** bằng Translator API có sẵn của Chrome. Không backend, không API key, **không một request mạng nào**. Text bạn dịch không rời khỏi máy.

## Yêu cầu

- **Chrome 138 trở lên**, trên máy tính (Windows / macOS / Linux)
- Chrome trên di động và các trình duyệt khác chưa có Translator API

## Cài đặt

```bash
npm install
npm run build
```

Rồi trong Chrome:

1. Mở `chrome://extensions`
2. Bật **Developer mode** (góc trên bên phải)
3. Bấm **Load unpacked**, chọn thư mục `dist/`

## Dùng

**Phím tắt mặc định** (đổi được tại `chrome://extensions/shortcuts`):

| Tổ hợp | Việc |
|---|---|
| `Alt+Shift+1` | Dịch Việt → Anh |
| `Alt+Shift+2` | Dịch Anh → Việt |
| `Alt+Shift+0` | Mở cài đặt |

**Lần đầu dùng phải tải gói ngôn ngữ:** mở cài đặt → bấm "Tải gói ngôn ngữ" ở chiều bạn cần. Chrome bắt buộc phải có thao tác bấm chuột thật mới cho tải, nên không thể tải ngầm.

**Phím tắt riêng:** mỗi chiều dịch gán thêm được một tổ hợp phím riêng (nút sửa trong cài đặt). Nên dùng **từ 2 phím bổ trợ trở lên** (ví dụ `Ctrl+Shift+E`) — tổ hợp một phím bổ trợ sẽ bị các trang như Gmail, Google Docs, Notion chiếm mất.

## Sổ từ và ôn tập

- **Tự lưu:** dịch Anh → Việt một từ hoặc cụm **tối đa 4 từ** thì tự vào sổ. Câu dài hơn không tự lưu.
- **Nút ★ trên tooltip:** sáng = đã có trong sổ. Bấm để lưu tay (kể cả câu dài) hoặc bỏ khỏi sổ.
- **Lịch nhắc** (cài đặt → Ôn tập): *mỗi N phút* hoặc *vào các giờ cố định* (ví dụ `09:00, 20:00`), và số từ mỗi lượt.
  Tới giờ, một cửa sổ nhỏ hiện ra. Sổ trống thì không nhắc.
- **Hai kiểu câu, xen kẽ ngẫu nhiên:** *gõ lại* (thấy nghĩa tiếng Việt, gõ từ tiếng Anh) và *chọn nghĩa* (thấy từ, chọn 1 trong 4 nghĩa; bấm phím `1`–`4` được). Sổ dưới 4 nghĩa khác nhau thì chỉ có kiểu gõ.
  Từ hay sai được hỏi nhiều hơn.
- **Đang bận:** chọn mốc rồi bấm **Nhắc lại sau** — trong thời gian đó lịch thường không làm phiền. **Bỏ qua** để đóng lượt này.
- **✓ Đã nhớ chắc:** xoá hẳn từ khỏi sổ (có 5 giây để hoàn tác). Sau này dịch lại từ đó thì nó vào sổ như từ mới.
- **Thẻ Sổ từ** trong cài đặt: tìm, xem số lần đúng/sai, xoá từng từ. Nút **Ôn ngay** mở lượt ôn bất kỳ lúc nào.

Sổ từ chỉ nằm trên máy này (`chrome.storage.local`), không đồng bộ, không gửi đi đâu.

## Phát triển

```bash
npm run build      # build vào dist/
npm run watch      # build lại khi đổi file
npm run typecheck  # tsc --noEmit
npm test           # node --test
```

Xem `docs/known-limitations.md` cho những chỗ extension không chạy được.
