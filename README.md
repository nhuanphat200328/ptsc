# PTSC Industry

Website nội dung công khai dùng Node.js 22.18+, HTML tĩnh và JavaScript để tăng cường tương tác. Toàn bộ nội dung build nằm trong src/content và tài nguyên gốc nằm trong public. Build không cần thư mục pullcode hoặc WordPress.

- `npm run dev` build và mở máy chủ tại http://127.0.0.1:4173
- `npm run build` xuất website vào dist. Đặt SITE_URL bằng origin chính thức để tạo canonical tuyệt đối và sitemap.xml.
- `npm start` phục vụ dist.
- `node scripts/verify.mjs` đối chiếu build với pullcode trong workspace gốc.
- `node scripts/import-content.mjs` nhập lại snapshot nội dung công khai từ pullcode.

Có thể deploy dist lên static hosting hỗ trợ index.html trong thư mục. Bản dựng hiện tại phục vụ nội dung công khai và dữ liệu lịch tàu trong snapshot. Xem docs/CONTENT_AUDIT_REPORT.md về các phần nghiệp vụ và nội dung còn chờ nghiệm thu.
