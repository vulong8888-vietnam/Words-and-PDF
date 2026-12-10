package vn.docxpdfstudio.app;

import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/** Nhận file PDF/DOCX từ "Mở bằng" và "Chia sẻ" của Android, chép vào bộ nhớ tạm để giao diện đọc. */
@CapacitorPlugin(name = "OpenWith")
public class OpenWithPlugin extends Plugin {
  private static final List<Uri> PENDING = new ArrayList<>();
  private static OpenWithPlugin instance;

  @Override
  public void load() {
    instance = this;
  }

  /** Gom các địa chỉ file từ Intent (mở bằng, chia sẻ một hoặc nhiều file). */
  @SuppressWarnings({"deprecation", "unchecked"})
  public static synchronized void collect(Intent intent) {
    if (intent == null) return;
    if (intent.getBooleanExtra("owh_done", false)) return;
    String action = intent.getAction();
    boolean any = false;
    if (Intent.ACTION_VIEW.equals(action)) {
      Uri u = intent.getData();
      if (u != null) {
        PENDING.add(u);
        any = true;
      }
    } else if (Intent.ACTION_SEND.equals(action)) {
      Uri u = (Uri) intent.getParcelableExtra(Intent.EXTRA_STREAM);
      if (u != null) {
        PENDING.add(u);
        any = true;
      }
    } else if (Intent.ACTION_SEND_MULTIPLE.equals(action)) {
      ArrayList<Uri> list = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
      if (list != null) {
        PENDING.addAll(list);
        any = true;
      }
    }
    if (any) intent.putExtra("owh_done", true);
  }

  /** Báo cho giao diện biết có file mới khi app đang chạy. */
  public static void notifyNew() {
    OpenWithPlugin p = instance;
    if (p != null) p.notifyListeners("files", new JSObject(), true);
  }

  @PluginMethod
  public void getFiles(PluginCall call) {
    List<Uri> uris;
    synchronized (OpenWithPlugin.class) {
      uris = new ArrayList<>(PENDING);
      PENDING.clear();
    }
    JSArray arr = new JSArray();
    ContentResolver cr = getContext().getContentResolver();
    File dir = new File(getContext().getCacheDir(), "openwith");
    File[] old = dir.listFiles();
    if (old != null) for (File f : old) f.delete();
    dir.mkdirs();
    int n = 0;
    for (Uri u : uris) {
      try {
        String mime = cr.getType(u);
        String name = fixName(displayName(cr, u), mime);
        File out = new File(dir, (n++) + "_" + name);
        try (InputStream in = cr.openInputStream(u); OutputStream os = new FileOutputStream(out)) {
          if (in == null) continue;
          byte[] buf = new byte[65536];
          int r;
          while ((r = in.read(buf)) > 0) os.write(buf, 0, r);
        }
        JSObject o = new JSObject();
        o.put("name", name);
        o.put("mime", mime == null ? "" : mime);
        o.put("path", out.getAbsolutePath());
        arr.put(o);
      } catch (Exception e) {
        // bỏ qua file không đọc được
      }
    }
    JSObject res = new JSObject();
    res.put("files", arr);
    call.resolve(res);
  }

  private static String displayName(ContentResolver cr, Uri u) {
    String name = null;
    Cursor c = null;
    try {
      c = cr.query(u, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null);
      if (c != null && c.moveToFirst()) {
        int i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
        if (i >= 0) name = c.getString(i);
      }
    } catch (Exception e) {
      // dùng tên dự phòng
    } finally {
      if (c != null) c.close();
    }
    if (name == null || name.trim().isEmpty()) name = u.getLastPathSegment();
    return name;
  }

  private static String fixName(String name, String mime) {
    if (name == null || name.trim().isEmpty()) name = "tai-lieu";
    name = name.replaceAll("[\\\\/:*?\"<>|]+", "_");
    String low = name.toLowerCase();
    String m = mime == null ? "" : mime.toLowerCase();
    if (m.contains("pdf") && !low.endsWith(".pdf")) name = name + ".pdf";
    else if (m.contains("wordprocessingml.document") && !low.endsWith(".docx")) name = name + ".docx";
    return name;
  }
}
