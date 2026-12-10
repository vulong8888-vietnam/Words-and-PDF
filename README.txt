DOCX PDF STUDIO CHO ANDROID - TẠO FILE APK TRÊN GITHUB
=======================================================

Bạn không cần cài gì trên máy tính. GitHub sẽ tạo file APK giúp bạn.

BƯỚC 1: ĐƯA MÃ LÊN GITHUB
1. Đăng nhập github.com (tạo tài khoản miễn phí nếu chưa có).
2. Bấm New repository, đặt tên (ví dụ docx-pdf-studio-android), chọn Private hoặc Public,
   bấm Create repository.
3. Giải nén file zip này ra một thư mục. Tải TOÀN BỘ NỘI DUNG thư mục lên kho:
   Add file > Upload files, kéo thả tất cả file và thư mục vào.
   QUAN TRỌNG: thư mục ".github" (bị ẩn trên một số máy) phải được tải lên.
   Nếu không thấy ".github", hãy bật "Hiện tệp ẩn" (Show hidden files) trong File Explorer.
   Sau đó bấm Commit changes.

BƯỚC 2: CHẠY BUILD
1. Vào tab Actions của kho. Nếu GitHub hỏi, bấm "I understand my workflows, go ahead and enable them".
2. Chọn "Build Android APK" ở cột trái > Run workflow > Run workflow.
3. Đợi khoảng 8 đến 15 phút (lần đầu lâu hơn) đến khi có dấu tích xanh.

BƯỚC 3: TẢI VÀ CÀI APK
1. Mở lần chạy vừa xong, kéo xuống mục Artifacts, tải "DOCX-PDF-Studio-APK-debug".
   File tải về là .zip, giải nén sẽ có DOCX-PDF-Studio-debug.apk.
2. Chép file APK sang điện thoại (cáp USB, Zalo, Google Drive...) hoặc tải thẳng
   trên điện thoại rồi mở file.
3. Lần đầu Android sẽ hỏi cho phép "Cài đặt ứng dụng không rõ nguồn gốc":
   bấm Cài đặt/Settings > bật cho ứng dụng bạn dùng để mở file (Chrome, Files...) > quay lại > Cài đặt.
4. Nếu Google Play Protect cảnh báo, bấm "Cài đặt vẫn tiếp tục" (More details > Install anyway).
   Cảnh báo này xuất hiện vì app không tải từ Google Play.

Cập nhật bản mới: build lại rồi cài đè lên. Bản debug dùng khóa ký cố định trong thư mục "keys"
nên cài đè được, không cần gỡ app cũ. (Nếu bạn đã cài một bản từ gói cũ có khóa ký khác,
hãy gỡ bản đó một lần rồi cài lại.)

MỞ FILE BẰNG ỨNG DỤNG (OPEN WITH)
- Trong Tệp (Files, My Files), Zalo, Telegram, Gmail, Google Drive...: nhấn vào file .pdf hoặc .docx,
  chọn "Mở bằng" (Open with) > DOCX PDF Studio. Muốn luôn mở bằng app này thì chọn "Luôn" (Always).
- Hoặc bấm Chia sẻ (Share) trên file rồi chọn DOCX PDF Studio. Chia sẻ nhiều file PDF cùng lúc cũng được:
  các file được nối lại để ghép.
- File PDF mở ở tab PDF, file Word mở ở tab Word. Mở thêm file Word sẽ thay nội dung Word hiện tại,
  nên hãy lưu trước.
- Nếu không thấy DOCX PDF Studio trong danh sách "Mở bằng": gỡ app rồi cài lại bản mới, hoặc mở file
  từ ứng dụng Tệp của máy.

DÙNG TRÊN ĐIỆN THOẠI
- Lưu file: bấm Lưu, Android mở hộp chia sẻ. Chọn "Lưu vào Tệp/Files", Google Drive,
  hoặc ứng dụng khác để lưu hoặc mở file ngay.
- Mở file: bấm Mở trong app để chọn file .docx hoặc .pdf, hoặc dùng "Mở bằng" như ở trên.
- Các nút In và "Xuất PDF" của bản máy tính bị ẩn trên Android. Hãy dùng nút "PDF" (xuất từng trang
  thành PDF) rồi chia sẻ, hoặc lưu file .docx.
- Không có OCR trên điện thoại (OCR chỉ có ở bản Windows).
- Màn hình nhỏ: nên xoay ngang khi soạn thảo, và dùng hai ngón tay hoặc nút - / + để phóng to thu nhỏ.

BẢN RELEASE CÓ CHỮ KÝ RIÊNG CỦA BẠN (KHÔNG BẮT BUỘC)
Bản debug dùng khóa công khai trong thư mục "keys", tiện để tự cài. Muốn phát hành rộng rãi,
hãy ký bằng khóa riêng của bạn:
1. Trên máy có Java, tạo khóa (nhớ giữ kỹ file và mật khẩu, mất là không cập nhật được app):
     keytool -genkeypair -v -keystore docx-pdf-studio.jks -alias docxpdf -keyalg RSA -keysize 2048 -validity 10000
2. Chuyển sang base64:  Linux/Mac: base64 -w0 docx-pdf-studio.jks   Windows PowerShell:
     [Convert]::ToBase64String([IO.File]::ReadAllBytes("docx-pdf-studio.jks"))
3. Trên GitHub: Settings > Secrets and variables > Actions > New repository secret, tạo:
     ANDROID_KEYSTORE_BASE64   (chuỗi base64 ở bước 2)
     ANDROID_KEYSTORE_PASSWORD (mật khẩu keystore)
     ANDROID_KEY_ALIAS         (docxpdf)
     ANDROID_KEY_PASSWORD      (mật khẩu khóa, nếu trùng mật khẩu keystore có thể bỏ trống)
4. Chạy lại workflow, tải thêm "DOCX-PDF-Studio-APK-release".
Lưu ý: bản release ký bằng khóa khác bản debug nên phải gỡ bản debug trước khi cài bản release.

LỖI THƯỜNG GẶP
- Không thấy workflow trong tab Actions: thư mục ".github/workflows" chưa được tải lên.
- Build báo đỏ: bấm vào bước bị lỗi để xem thông báo, gửi lại cho người hỗ trợ.
- "Ứng dụng chưa được cài đặt" khi cài đè: bản cũ ký bằng khóa khác. Gỡ bản cũ rồi cài lại.
- App mở ra màn hình trắng: gỡ cài đặt, cài lại; kiểm tra điện thoại có "Android System WebView"
  và Chrome đã cập nhật (Google Play).
