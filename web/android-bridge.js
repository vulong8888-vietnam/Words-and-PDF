/* Cầu nối cho bản Android (Capacitor): lưu file bằng hộp chia sẻ, nhận file từ "Mở bằng" */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  document.documentElement.classList.add('android');
  function toBase64(u8) {
    var s = '', ch = 0x8000;
    for (var i = 0; i < u8.length; i += ch) s += String.fromCharCode.apply(null, u8.subarray(i, i + ch));
    return btoa(s);
  }
  function fromBase64(b64) {
    var bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  window.native = {
    save: async function (name, bytes) {
      var FS = C.Plugins.Filesystem, SH = C.Plugins.Share;
      var safe = String(name || 'tai-lieu').replace(/[\\\/:*?"<>|]+/g, '_');
      var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      var r = await FS.writeFile({ path: safe, data: toBase64(u8), directory: 'CACHE', recursive: true });
      try {
        await SH.share({ title: safe, text: safe, url: r.uri, dialogTitle: 'Chọn nơi lưu hoặc ứng dụng để mở ' + safe });
      } catch (e) {
        if (!/cancel/i.test(String(e && e.message || e))) throw e;
        return false;
      }
      return true;
    }
  };

  /* Mở bằng (Open with) và Chia sẻ tới app: plugin Java OpenWith chép file vào bộ nhớ tạm, ở đây đọc lên */
  var OW = C.registerPlugin ? C.registerPlugin('OpenWith') : (C.Plugins && C.Plugins.OpenWith);
  async function pull() {
    var r = await OW.getFiles(), list = [], arr = (r && r.files) || [];
    for (var i = 0; i < arr.length; i++) {
      try {
        var d = await C.Plugins.Filesystem.readFile({ path: 'file://' + arr[i].path });
        list.push({ name: arr[i].name, data: fromBase64(d.data) });
      } catch (e) {
        (function (nm) { setTimeout(function () { if (window.msg) window.msg('Không đọc được file: ' + nm); }, 300); })(arr[i].name);
      }
    }
    return list;
  }
  function deliver(list, n) {
    if (typeof window.routeNativeFiles === 'function') { window.routeNativeFiles(list); return; }
    if ((n || 0) < 100) setTimeout(function () { deliver(list, (n || 0) + 1); }, 200);
  }
  if (OW) {
    OW.addListener('files', function () {
      pull().then(function (list) { if (list.length) deliver(list, 0); }).catch(function () {});
    });
    window.native.getLaunchFiles = async function () {
      try { return await pull(); } catch (e) { return []; }
    };
  }
})();
