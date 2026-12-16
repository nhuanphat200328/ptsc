# Báo cáo kiểm tra nội dung

| Hạng mục | Nguồn | Đã xử lý | Cần đối chiếu |
|---|---|---|---|
| Route công khai | 18 mẫu route Next.js, gồm route động | 102 URL tĩnh VI/EN | Nội dung truy xuất từ CMS ngoài snapshot và các chuỗi nội tuyến TSX |
| Tiếng Việt | i18n-vi.ts, domain.ts, seed-records.ts, TSX | 51 URL, từ điển công khai và dữ liệu xuất bản trong snapshot | Đối chiếu đầy đủ theo trường và theo trang |
| Tiếng Anh | i18n-en.ts, domain.ts, seed-records.ts, TSX | 51 URL, từ điển công khai và dữ liệu xuất bản trong snapshot | Đối chiếu đầy đủ theo trường và theo trang |
| Hình ảnh | 50 ảnh JPG/PNG/SVG | 50 bản gốc khớp SHA-256 | Ảnh tối ưu riêng và đối chiếu vị trí hiển thị |
| PDF | 6 | 6 bản gốc khớp SHA-256 | Đối chiếu nội dung từng tệp |
| Tài nguyên khác | 1 JSON | 1 bản gốc khớp SHA-256 | Đối chiếu dữ liệu JSON với giao diện |

Production build thành công. Script verify kiểm tra đường dẫn nội bộ xuất hiện trong HTML và đối chiếu 57 tài nguyên công khai theo SHA-256.

E-Port hiện trình bày lịch tàu từ snapshot. Tra cứu vận đơn, camera, biểu mẫu giao dịch, tuyển dụng, liên hệ và Admin CMS chưa có quy trình vận hành trên bản dựng này. Dữ liệu người gửi và bản ghi nghiệp vụ tra cứu nằm ở nguồn cũ. Cần xác định nguồn nghiệp vụ chính thức và quyền truy cập trước khi nối hệ thống đang vận hành.

Chrome headless đã kiểm tra homepage VI/EN, danh mục dịch vụ, chi tiết dự án và tìm kiếm ở 1920, 1440, 1280, 768, 390 và 360 px. Các mẫu này không phát hiện tràn ngang, ảnh tải lỗi hay lỗi JavaScript. Kiểm thử truy cập bằng bàn phím và rà soát accessibility toàn bộ vẫn còn mở. Cần xác nhận SITE_URL chính thức khi triển khai. Mức bảo toàn nội dung hiển thị chưa được nghiệm thu 100%.

