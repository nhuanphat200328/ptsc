import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const source = new URL('../../pullcode/', import.meta.url);
const docs = new URL('../docs/', import.meta.url);
const relativeFiles = async (root) => (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((item) => item.isFile())
  .map((item) => join(item.parentPath, item.name).replaceAll('\\', '/'))
  .sort();
const inventory = await relativeFiles(new URL('src/', source).pathname.replace(/^\/(?=[A-Z]:)/i, '').split('%20').join(' '));
const src = inventory.map((path) => 'src/' + path.split('/src/').at(-1));
const publicRoot = new URL('public/', source);
const publicFiles = (await readdir(publicRoot, { recursive: true })).filter((name) => extname(name)).map((name) => name.replaceAll('\\', '/')).sort();
const routes = src.filter((file) => /^src\/app\/(?!admin\/).*\/page\.tsx$|^src\/app\/page\.tsx$/.test(file));
const routeOf = (file) => '/' + file.replace(/^src\/app\//, '').replace(/\/?page\.tsx$/, '');
const graph = async (name) => JSON.parse(await readFile(new URL('graphs/' + name + '.json', docs), 'utf8'));
const [legacy, theme] = await Promise.all([graph('pullcode'), graph('industry')]);
const save = (name, text) => writeFile(new URL(name + '.md', docs), text + '\n');
const rows = await Promise.all(publicFiles.map(async (file) => {
  const data = await readFile(new URL(file, publicRoot));
  const references = await Promise.all(src.map(async (path) => (await readFile(new URL(path, source), 'utf8')).includes('/' + file) ? path : null));
  return ['public/' + file, extname(file), data.length, 'public/' + file, createHash('sha256').update(data).digest('hex'), references.filter(Boolean).map((path) => '\x60' + path + '\x60').join(', ') || 'Không tìm thấy tham chiếu tĩnh'].join(' | ');
}));
await Promise.all([
  save('SOURCE_STRUCTURE_AUDIT', '# Cấu trúc nguồn\n\nPullcode là cây Next.js App Router chưa build. Dữ liệu công khai nằm trong src/data, nhãn trong các từ điển và một phần trong TSX. Dữ liệu cập nhật qua API/CMS bên ngoài snapshot cần đối chiếu riêng.\n\nGraphify AST pullcode: ' + legacy.nodes.length + ' nút, ' + legacy.edges.length + ' cạnh. Industry: ' + theme.nodes.length + ' nút, ' + theme.edges.length + ' cạnh.\n\n## Tệp nguồn\n\n' + src.map((name) => '- ' + name).join('\n')),
  save('CONTENT_INVENTORY', '# Kiểm kê nội dung\n\n## Route công khai\n\n' + routes.map((file) => '- ' + routeOf(file) + ' ← ' + file).join('\n') + '\n\n## Dữ liệu\n\n- src/data/domain.ts — pháp nhân, cầu cảng, kho bãi, thiết bị, dịch vụ, chứng chỉ, cơ cấu, lịch sử, biểu cước, đối tác và hồ sơ.\n- src/data/seed-records.ts — dự án, bài viết, lịch tàu, hồ sơ ePort, đấu thầu, tuyển dụng và hồ sơ gửi biểu mẫu mẫu. Hồ sơ tra cứu và dữ liệu gửi biểu mẫu cần giữ ở lớp vận hành.\n- src/data/i18n-vi.ts và i18n-en.ts — nội dung VI/EN gốc.\n- Các chuỗi nội tuyến TSX, dữ liệu tải qua API và khả năng truy cập của nguồn ngoài vẫn cần đối chiếu.'),
  save('ASSET_MAPPING', '# Đối chiếu tài nguyên\n\nĐường dẫn đích dự kiến giữ nguyên tên, định dạng và cấu trúc tương đối. SHA-256 là giá trị đối chiếu của bản gốc.\n\n| Nguồn | Định dạng | Byte | Đích | SHA-256 | Tham chiếu tĩnh |\n|---|---|---:|---|---|---|\n' + rows.map((row) => '| ' + row + ' |').join('\n')),
  save('CONTENT_MAPPING', '# Đối chiếu trang\n\n| Source file | Original content | Language | New page | New component | Status |\n|---|---|---|---|---|---|\n' + routes.map((file) => '| ' + file + ' | ' + routeOf(file) + ' | VI / EN | /{vi,en}' + routeOf(file) + ' | Public page | Đã xác định đích |').join('\n')),
  save('SITEMAP', '# Sitemap\n\n' + routes.map((file) => '- /vi' + routeOf(file) + ' ↔ /en' + routeOf(file)).join('\n')),
  save('I18N_CONTENT_AUDIT', '# Đối chiếu VI và EN\n\nCác route cũ dùng chung slug, locale chọn từ từ điển. Giữ slug gốc để nối hai URL. Các trường nội dung động phải đối chiếu theo bản ghi.\n\n' + routes.map((file) => '- /vi' + routeOf(file) + ' ↔ /en' + routeOf(file) + ' — cần kiểm tra từng bản ghi và các chuỗi nội tuyến.').join('\n')),
]);
