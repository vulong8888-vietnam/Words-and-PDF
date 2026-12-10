/* Gom thư viện, font và giao diện vào thư mục www/ để Capacitor đóng gói vào APK */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const nm = (p) => path.join(root, 'node_modules', p);
const www = path.join(root, 'www'), lib = path.join(www, 'lib');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(lib, { recursive: true });
const must = {
  'mammoth/mammoth.browser.min.js': 'mammoth.browser.min.js',
  'jszip/dist/jszip.min.js': 'jszip.min.js',
  'pdfjs-dist/build/pdf.min.js': 'pdf.min.js',
  'pdfjs-dist/build/pdf.worker.min.js': 'pdf.worker.min.js',
  'pdf-lib/dist/pdf-lib.min.js': 'pdf-lib.min.js',
  'html2canvas/dist/html2canvas.min.js': 'html2canvas.min.js',
  'pdfmake/build/vfs_fonts.js': 'vfs_fonts.js',
  '@pdf-lib/fontkit/dist/fontkit.umd.min.js': 'fontkit.umd.min.js'
};
for (const [src, dst] of Object.entries(must)) fs.copyFileSync(nm(src), path.join(lib, dst));
try { fs.copyFileSync(nm('pdf-lib-plus-encrypt/dist/pdf-lib.min.js'), path.join(lib, 'pdf-lib-enc.min.js')); }
catch (e) { console.log('Bỏ qua (không bắt buộc): pdf-lib-enc.min.js'); }
const slugs = ['be-vietnam-pro','roboto','open-sans','noto-sans','noto-serif','montserrat','nunito','quicksand','mulish','lexend','inter','source-sans-3','barlow','josefin-sans','lora','merriweather','playfair-display','baloo-2','dancing-script','pacifico','lobster','patrick-hand'];
let css = '';
for (const s of slugs) {
  const dir = nm('@fontsource/' + s), out = path.join(lib, 'fonts', s);
  fs.mkdirSync(out, { recursive: true });
  for (const w of ['400', '700']) {
    const f = path.join(dir, w + '.css');
    if (fs.existsSync(f)) css += fs.readFileSync(f, 'utf8').replace(/\.\/files\//g, 'fonts/' + s + '/') + '\n';
  }
  const fd = path.join(dir, 'files');
  if (fs.existsSync(fd)) for (const n of fs.readdirSync(fd))
    if (/-(latin|latin-ext|vietnamese)-(400|700)-normal\.woff2$/.test(n)) fs.copyFileSync(path.join(fd, n), path.join(out, n));
}
fs.writeFileSync(path.join(lib, 'fonts.css'), css);
fs.copyFileSync(path.join(root, 'web', 'index.html'), path.join(www, 'index.html'));
fs.copyFileSync(path.join(root, 'web', 'android-bridge.js'), path.join(www, 'android-bridge.js'));
console.log('Đã tạo thư mục www/ xong.');
