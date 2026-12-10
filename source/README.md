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

## Cập nhật bản chạy trên GitHub Pages

Trong thư mục `source/`, chạy `npm install` rồi `npm run build`, sau đó chép toàn bộ nội dung `dist/` ra thư mục gốc của repository.
