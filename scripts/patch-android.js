/* Thêm "Mở bằng" (Open with) và "Chia sẻ tới" cho file PDF/DOCX vào dự án Android do Capacitor tạo ra */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'capacitor.config.json'), 'utf8'));
const main = path.join(root, 'android', 'app', 'src', 'main');
const manifest = path.join(main, 'AndroidManifest.xml');
let x = fs.readFileSync(manifest, 'utf8');
if (!x.includes('owh-filters')) {
  const filters = fs.readFileSync(path.join(root, 'native', 'intent-filters.xml'), 'utf8');
  const re = /(<activity[\s\S]*?)(<\/activity>)/;
  if (!re.test(x)) throw new Error('Không tìm thấy <activity> trong AndroidManifest.xml');
  x = x.replace(re, (m, a, b) => a + '\n' + filters + '        ' + b);
  fs.writeFileSync(manifest, x);
}
const dir = path.join(main, 'java', ...cfg.appId.split('.'));
fs.mkdirSync(dir, { recursive: true });
for (const f of ['MainActivity.java', 'OpenWithPlugin.java']) {
  const src = fs.readFileSync(path.join(root, 'native', f), 'utf8');
  if (!src.includes('package ' + cfg.appId + ';')) throw new Error(f + ': package không khớp appId ' + cfg.appId);
  fs.writeFileSync(path.join(dir, f), src);
}
console.log('Đã thêm Mở bằng cho ' + cfg.appId);
