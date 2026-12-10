# Floating Word Scramble

An interactive, classroom-ready English sentence-building web game built for middle school (THCS) students.

## Features
- **Floating Word Cards**: Smooth `requestAnimationFrame` physics with boundary containment, soft collision separation, and real-time speed control (`Slow`, `Normal`, `Fast`).
- **Multi-Touch & Mouse Drag-and-Drop**: Built with Pointer Events so desktop mice and iPad touchscreens work seamlessly—including two students dragging cards simultaneously in PVP mode.
- **Single Player & Dual PVP Modes**:
  - **Mode A (First to Finish)**: Race to arrange the exact sentence first.
  - **Mode B (Score Challenge)**: Independent per-question scoring tracking `Correct`, `Incorrect`, `Accuracy %`, and `Score`, plus a shared match countdown timer.
- **Teacher Sentence Library**: Full CRUD for Sentence Sets & sentences, multi-line Bulk Import with live preview, `localStorage` persistence, and JSON Export/Import.
- **Custom Font Library**: Upload `.woff2`, `.woff`, `.ttf`, or `.otf` fonts stored directly in `IndexedDB` with live preview and instant global application.

## Local Development

```bash
npm install
npm run dev
```

## Chạy bằng GitHub Pages

Bản chạy sẵn nằm trong thư mục `docs/`, không cần cài gì thêm.

1. Tạo repository mới trên GitHub (Public).
2. Giải nén, chọn **Add file → Upload files**, kéo toàn bộ file và thư mục vào rồi **Commit changes**.
3. Vào **Settings → Pages**, mục **Source** chọn **Deploy from a branch**, chọn **main** và **/docs**, bấm **Save**.
4. Đợi vài phút, link game hiện ở đầu trang Pages: `https://<tên-tài-khoản>.github.io/<tên-repo>/`

Lưu ý: nếu sửa code trong `src/` thì phải chạy `npm run build` để cập nhật `docs/`.
