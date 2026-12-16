# Kiểm kê nội dung

## Route công khai

- /bieu-cuoc ← src/app/bieu-cuoc/page.tsx
- /chinh-sach-bao-mat ← src/app/chinh-sach-bao-mat/page.tsx
- /dau-thau ← src/app/dau-thau/page.tsx
- /dich-vu/[slug] ← src/app/dich-vu/[slug]/page.tsx
- /dich-vu ← src/app/dich-vu/page.tsx
- /du-an/[slug] ← src/app/du-an/[slug]/page.tsx
- /du-an ← src/app/du-an/page.tsx
- /eport ← src/app/eport/page.tsx
- /gioi-thieu ← src/app/gioi-thieu/page.tsx
- /lien-he ← src/app/lien-he/page.tsx
- /nang-luc ← src/app/nang-luc/page.tsx
- / ← src/app/page.tsx
- /quan-he-co-dong ← src/app/quan-he-co-dong/page.tsx
- /tim-kiem ← src/app/tim-kiem/page.tsx
- /tin-tuc/[slug] ← src/app/tin-tuc/[slug]/page.tsx
- /tin-tuc ← src/app/tin-tuc/page.tsx
- /tuyen-dung/[slug] ← src/app/tuyen-dung/[slug]/page.tsx
- /tuyen-dung ← src/app/tuyen-dung/page.tsx

## Dữ liệu

- src/data/domain.ts — pháp nhân, cầu cảng, kho bãi, thiết bị, dịch vụ, chứng chỉ, cơ cấu, lịch sử, biểu cước, đối tác và hồ sơ.
- src/data/seed-records.ts — dự án, bài viết, lịch tàu, hồ sơ ePort, đấu thầu, tuyển dụng và hồ sơ gửi biểu mẫu mẫu. Hồ sơ tra cứu và dữ liệu gửi biểu mẫu cần giữ ở lớp vận hành.
- src/data/i18n-vi.ts và i18n-en.ts — nội dung VI/EN gốc.
- Các chuỗi nội tuyến TSX, dữ liệu tải qua API và khả năng truy cập của nguồn ngoài vẫn cần đối chiếu.
