import { writeFile } from 'node:fs/promises';
import { pages } from '../src/catalog.mjs';

const docs = new URL('../docs/', import.meta.url);
const vi = pages('vi');
const en = new Map(pages('en').map((page) => [page.path, page]));
const combined = vi.map((page) => [page, en.get(page.path)]);
const markdown = (text) => String(text ?? '').replaceAll('|', '&#124;').replace(/\s+/g, ' ');
const routes = combined.map(([a,b]) => '| /vi' + a.path + '/ | ' + markdown(a.title) +
  ' | /en' + b.path + '/ | ' + markdown(b.title) + ' |').join('\n');
await writeFile(new URL('SITEMAP.md', docs), '# Sitemap của bản dựng\n\n| URL VI | Trang VI | URL EN | Trang EN |\n|---|---|---|---|\n' + routes + '\n');
await writeFile(new URL('I18N_CONTENT_AUDIT.md', docs), '# Đối chiếu URL VI và EN\n\n' + combined.length +
  ' cặp URL trong bản dựng dùng cùng slug; nút ngôn ngữ trỏ đến trang tương ứng. Các tiêu đề lấy từ snapshot nội dung gốc. Danh sách này xác nhận cặp URL, còn đối chiếu từng trường và chuỗi nội tuyến đang mở trong báo cáo kiểm tra.\n\n| URL VI | Tiêu đề gốc VI | URL EN | Tiêu đề gốc EN |\n|---|---|---|---|\n' + routes + '\n');
