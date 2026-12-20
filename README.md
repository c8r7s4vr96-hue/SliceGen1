# Soạn Giáo Án Nhanh (CV 5512)

Ứng dụng web tạo nhanh Kế hoạch bài dạy theo mẫu Công văn 5512/BGDĐT-GDTrH và bộ bài giảng đa phương tiện (phân hệ Học sinh & phân hệ Giáo viên), kèm cây thư mục lưu trữ kiểu Drive, sổ ghi lỗi và tính năng chỉnh sửa slide trực tiếp.

## Tính năng chính

- **Trang chính tiếp nhận tài liệu đa định dạng**: PDF (hỗ trợ tải cả sách giáo khoa và cắt phạm vi trang ngay trên trình duyệt bằng `pdf-lib`), Word (`.docx` qua `mammoth`), văn bản (`.txt`, `.md`), ảnh chụp (`Ctrl+V`) và liên kết tham khảo (Google Drive, bài giảng).
- **Tạo bộ bài giảng chuẩn CV 5512**:
  - **Phân hệ Học sinh**: Trình phát video slide 16:9 (tải `.webm`), âm thanh thuyết minh tiếng Việt tự động (tải `.wav`), nội dung chi tiết tách rõ từng bước kèm ảnh minh họa và bài tập trắc nghiệm có gợi ý.
  - **Phân hệ Giáo viên**: Đáp án chi tiết, lỗi học sinh thường mắc và hướng dẫn chấm tự luận kiểu Sách giáo viên.
  - **Giáo án CV 5512**: Gắn nhãn nguồn `[Bài X - Mục Y - Trang Z]`, sửa trực tiếp Markdown, copy, tải `.md`, in PDF khổ A4.
- **Chỉnh sửa slide trực tiếp**: Sửa tiêu đề, phụ đề, nhãn nguồn, các ý chính, lời thuyết minh đáy video, đổi ảnh minh họa (chọn ảnh sẵn có, tải ảnh lên hoặc dán URL), thêm/xóa/di chuyển thứ tự slide và đồng bộ lời thuyết minh AI.
- **Lưu trữ & cây thư mục kiểu Drive**: Tự động lưu nháp và bộ bài giảng vào `localStorage`, đánh số phiên bản (`Bản N+1`) khi lưu trùng bài, hỗ trợ **Xuất sao lưu (.json)** và **Nhập sao lưu (.json)**.
- **Sổ ghi lỗi nhanh**: Ghi nhận lỗi nhanh 1 dòng và xuất JSON/CSV (UTF-8 BOM mở chuẩn bằng Excel).

## Cấu trúc thư mục

- `index.html`: Điểm vào HTML (tiếng Việt, Google Fonts).
- `server.ts`: Máy chủ Express (phục vụ API `/api/*`, tích hợp Vite dev middleware và bản build `dist/`).
- `src/App.tsx`: Điều phối trạng thái chính, thanh điều hướng, lưu trữ và sao lưu.
- `src/components/`: Các thành phần giao diện (`HomeIntakePage`, `MultimediaPackageView`, `LectureVideoPlayer`, `ArchiveView`, `DriveSidebar`, `LessonFormPanel`, `MarkdownLessonViewer`, `ErrorLogView`, ...).
- `src/data/sampleData.ts`: Dữ liệu mẫu *Hóa học 10 – Kết nối tri thức – Bài 1: Nhập môn Hóa học*.
- `src/utils/`: Xử lý tệp & cắt PDF (`fileParser.ts`), phân tích nhãn nguồn & kiểm tra số trang (`sourceTags.ts`), lưu trữ `localStorage` & sao lưu JSON (`storage.ts`).
- `src/assets/images/`: Ảnh minh họa mẫu dùng trong bài giảng.

## Hướng dẫn chạy trên máy tính (Local)

Yêu cầu: **Node.js 20+** (khuyến nghị Node 22).

1. Cài đặt thư viện:

```bash
npm install
```

2. Tạo tệp `.env` từ `.env.example` và điền khóa API Gemini:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
```

3. Chạy ở chế độ phát triển:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

4. Build bản production:

```bash
npm run build
npm start
```

> Lưu ý: Không commit tệp `.env` chứa API key lên GitHub (đã được loại trừ trong `.gitignore`).

## Deploy lên GitHub Pages (tránh trang trắng)

Vì dự án sử dụng **React + TypeScript + Vite**, GitHub Pages không thể chạy trực tiếp tệp `/src/main.tsx` thô từ nhánh `main` (sẽ bị trắng trang).

1. Đẩy toàn bộ mã nguồn (gồm cả tệp `.github/workflows/deploy.yml` và `vite.config.ts` đã đặt `base: './'`) lên GitHub.
2. Trên GitHub, vào **Settings → Pages**.
3. Tại mục **Build and deployment → Source**, chọn **GitHub Actions** (không chọn *Deploy from a branch*).
4. Đợi workflow **Deploy to GitHub Pages** chạy xong (màu xanh) rồi mở lại trang web.

> Lưu ý: Trên GitHub Pages (host tĩnh), toàn bộ giao diện, bài giảng mẫu Hóa 10, trình phát video slide, sửa slide, trắc nghiệm có gợi ý, kho Drive, Lưu trữ và Sổ ghi lỗi đều chạy đầy đủ. Riêng tính năng gọi AI tạo bài mới / tạo giọng đọc (`/api/*`) cần máy chủ Node.js (`server.ts`) có biến `GEMINI_API_KEY`.

