import heroMoleculesImg from '../assets/images/hoa10_hero_molecules_1797761001638.jpg';
import lifeApplicationsImg from '../assets/images/hoa10_life_applications_1797761003119.jpg';
import researchStepsImg from '../assets/images/hoa10_research_steps_1797761002280.jpg';
import type {
  DriveFolder,
  ErrorLogEntry,
  LessonFormState,
  LessonIllustration,
  LessonPackage,
  LessonSectionDetail,
  SavedDocument,
} from '../types.ts';

export const HOA10_ASSETS = {
  heroMolecules: heroMoleculesImg,
  lifeApplications: lifeApplicationsImg,
  researchSteps: researchStepsImg,
} as const;

export const SAMPLE_FORM_STATE: LessonFormState = {
  subject: 'Hóa học',
  grade: 'Lớp 10',
  lessonTitle: 'Bài 1: Nhập môn Hóa học',
  periods: '2',
  docType: 'Giáo án',
  fromPage: '6',
  toPage: '11',
  notes: `Nguồn trích SGK Hóa học 10 - Kết nối tri thức với cuộc sống (Bài 1, trang 6 - 11):

- Mục I. Đối tượng nghiên cứu của hóa học (Trang 6 - 7):
  + Hóa học là ngành khoa học thuộc lĩnh vực khoa học tự nhiên, nghiên cứu về thành phần, cấu trúc, tính chất và sự biến đổi của chất.
  + Ví dụ: Nước (H2O) gồm hydrogen và oxygen; quá trình quang hợp biến đổi CO2 và H2O thành glucose và oxygen dưới ánh sáng mặt trời.
  + Câu hỏi thảo luận trang 6: Kể tên một số đối tượng nghiên cứu của hóa học gắn với đời sống hằng ngày.

- Mục II. Vai trò của hóa học trong đời sống và sản xuất (Trang 7 - 8):
  + Hóa học đóng vai trò quan trọng trong y học (dược phẩm, vaccine), nông nghiệp (phân bón, thuốc bảo vệ thực vật), vật liệu (xi măng, thép, polymer), năng lượng (pin, nhiên liệu).
  + Khuyến cáo sử dụng hóa chất an toàn, giảm thiểu tác động đến môi trường và phát triển hóa học xanh.

- Mục III. Phương pháp học tập và nghiên cứu hóa học (Trang 9 - 10):
  + Phương pháp học tập hóa học: tìm hiểu lý thuyết kết hợp thí nghiệm, quan sát hiện tượng, rèn luyện tư duy phản biện, vận dụng kiến thức vào thực tiễn.
  + Các bước nghiên cứu hóa học:
    * Bước 1: Xác định vấn đề nghiên cứu (đặt câu hỏi rõ ràng cần giải quyết).
    * Bước 2: Nêu giả thuyết (đưa ra dự đoán khoa học có thể kiểm chứng).
    * Bước 3: Thực hiện nghiên cứu (lập kế hoạch, tiến hành thí nghiệm, quan sát và ghi số liệu).
    * Bước 4: Viết báo cáo, kết luận (đối chiếu kết quả thí nghiệm với giả thuyết ban đầu).

- Bài tập / Câu hỏi vận dụng trang 11:
  + Giải thích vì sao cần phân loại rác thải nhựa và tái chế vật liệu polymer.
  + Lập sơ đồ các bước nghiên cứu sự gỉ sắt trong không khí ẩm.`,
};

export const SAMPLE_LESSON_MARKDOWN = `# KẾ HOẠCH BÀI DẠY

**Môn học:** Hóa học · **Lớp:** 10 (Bộ sách Kết nối tri thức với cuộc sống)  
**Tên bài:** Bài 1: Nhập môn Hóa học · **Số tiết:** 2 tiết · **Phạm vi trang:** Trang 6 – Trang 11

## I. MỤC TIÊU

### 1. Kiến thức
- Nêu rõ từng khía cạnh thuộc đối tượng nghiên cứu của hóa học: thành phần, cấu trúc, tính chất và sự biến đổi của chất. [Bài 1 - Mục I - Trang 6]
- Phân tích được vai trò cụ thể của hóa học trong 4 lĩnh vực: y học, nông nghiệp, vật liệu, năng lượng và định hướng phát triển hóa học xanh. [Bài 1 - Mục II - Trang 7]
- Trình bày chi tiết phương pháp học tập hiệu quả và nêu rõ nội dung từng bước (Bước 1, Bước 2, Bước 3, Bước 4) trong quy trình nghiên cứu hóa học. [Bài 1 - Mục III - Trang 9]

### 2. Năng lực
- **Năng lực chung:** Tự chủ và tự học khi đọc SGK; giao tiếp và hợp tác nhóm trong thảo luận vai trò hóa học; giải quyết vấn đề và sáng tạo khi thiết kế thí nghiệm đối chứng. [Bài 1 - Mục III - Trang 10]
- **Năng lực đặc thù (Hóa học):** Nhận thức hóa học về đối tượng nghiên cứu; tìm hiểu thế giới tự nhiên dưới góc độ hóa học thông qua thực hành đủ 4 bước nghiên cứu; vận dụng kiến thức vào bảo vệ môi trường. [Bài 1 - Mục I - Trang 6]

### 3. Phẩm chất
- Trung thực khi ghi nhận hiện tượng thí nghiệm và kết quả nghiên cứu. [Bài 1 - Mục III - Trang 10]
- Trách nhiệm trong việc sử dụng hóa chất an toàn và phân loại, tái chế rác thải nhựa. [Bài 1 - Mục II - Trang 8]

## II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
- **Giáo viên:** Máy chiếu, phiếu học tập số 1 & số 2, bộ 3 ảnh minh họa gắn với từng mục bài giảng (mô hình H₂O & quang hợp, 4 lĩnh vực hóa học xanh, thí nghiệm 3 ống nghiệm gỉ sắt). [Bài 1 - Mục II - Trang 7]
- **Học sinh:** SGK Hóa học 10 Kết nối tri thức, vở ghi, bảng phụ nhóm để vẽ sơ đồ chi tiết từng bước nghiên cứu. [Bài 1 - Mục III - Trang 10]

## III. TIẾN TRÌNH DẠY HỌC

### Hoạt động 1: Khởi động (7 phút)
**a) Mục tiêu:** Huy động hiểu biết thực tiễn về các chất quen thuộc quanh em, tạo hứng thú bước vào môn Hóa học ở THPT. [Bài 1 - Mục I - Trang 6]  
**b) Nội dung:** GV chiếu hình ảnh nước uống (H₂O), quá trình quang hợp của cây xanh và chiếc đinh sắt bị gỉ; yêu cầu HS kể tên những biến đổi chất quan sát được. [Bài 1 - Mục I - Trang 6]  
**c) Sản phẩm:** Câu trả lời nêu được ít nhất 2 hiện tượng biến đổi chất gắn với đời sống hằng ngày. [Bài 1 - Mục I - Trang 6]  
**d) Tổ chức thực hiện:**

| Hoạt động của GV | Hoạt động của HS |
| --- | --- |
| **Chuyển giao nhiệm vụ:** Chiếu hình ảnh đời sống và đặt câu hỏi mở: "Hóa học nghiên cứu những gì quanh ta?" [Bài 1 - Mục I - Trang 6] | Lắng nghe câu hỏi, quan sát hình ảnh trên màn hình. |
| **Thực hiện nhiệm vụ:** Quan sát, gợi ý HS liên hệ kiến thức Khoa học tự nhiên THCS. | Thảo luận cặp đôi trong 2 phút, ghi nhanh ví dụ ra nháp. |
| **Báo cáo, thảo luận:** Mời 2 cặp HS trình bày câu trả lời. | Đại diện trả lời về nước (H₂O), quá trình quang hợp hoặc sự gỉ sắt. [Bài 1 - Mục I - Trang 6] |
| **Kết luận, nhận định:** Nhận xét và dẫn dắt vào nội dung Bài 1: Nhập môn Hóa học. | Ghi tên bài vào vở. |

### Hoạt động 2: Hình thành kiến thức mới (55 phút)

#### Hoạt động 2.1: Tìm hiểu đối tượng nghiên cứu của hóa học
![Hình 1: Mô hình phân tử nước (H₂O), dụng cụ thí nghiệm và lá cây minh họa sự biến đổi chất trong tự nhiên. [Bài 1 - Mục I - Trang 7]](${HOA10_ASSETS.heroMolecules})

**a) Mục tiêu:** Phát biểu được định nghĩa và giải thích rõ từng khía cạnh trong đối tượng nghiên cứu của hóa học. [Bài 1 - Mục I - Trang 6]  
**b) Nội dung:** HS đọc Mục I (trang 6–7), phân tích cụ thể 4 khía cạnh đối với phân tử nước và phản ứng quang hợp:
- **Thành phần của chất:** Cho biết chất được tạo nên từ những nguyên tố nào (ví dụ: nước H₂O gồm hydrogen và oxygen). [Bài 1 - Mục I - Trang 7]
- **Cấu trúc của chất:** Cho biết các nguyên tử liên kết với nhau theo trật tự nào trong không gian (ví dụ: một nguyên tử oxygen liên kết với hai nguyên tử hydrogen trong phân tử H₂O). [Bài 1 - Mục I - Trang 6]
- **Tính chất của chất:** Nghiên cứu tính chất vật lí (màu, mùi, trạng thái) và tính chất hóa học (khả năng phản ứng với chất khác). [Bài 1 - Mục I - Trang 6]
- **Sự biến đổi của chất:** Quá trình chất ban đầu tạo ra chất mới (ví dụ: quang hợp biến đổi CO₂ và H₂O thành glucose và oxygen dưới ánh sáng mặt trời). [Bài 1 - Mục I - Trang 7]

**c) Sản phẩm:** Phiếu học tập điền đúng đủ 4 khía cạnh nghiên cứu kèm ví dụ phân tử nước và quang hợp. [Bài 1 - Mục I - Trang 7]  
**d) Tổ chức thực hiện:**

| Hoạt động của GV | Hoạt động của HS |
| --- | --- |
| **Chuyển giao nhiệm vụ:** Yêu cầu HS đọc Mục I và hoàn thành bảng phân tích đủ 4 cột: thành phần, cấu trúc, tính chất, sự biến đổi. [Bài 1 - Mục I - Trang 7] | Nhận phiếu học tập số 1, đọc kỹ SGK trang 6–7 và quan sát Hình 1. |
| **Thực hiện nhiệm vụ:** Theo dõi, hỗ trợ nhóm yếu phân biệt rõ giữa "thành phần chất" và "sự biến đổi tạo chất mới". | Làm việc nhóm 4 HS, ghi ví dụ nước (H₂O) và quá trình quang hợp vào từng cột. |
| **Báo cáo, thảo luận:** Mời 1 nhóm trình bày; các nhóm khác nhận xét, bổ sung. | Trình bày đủ 4 khía cạnh: nước gồm hydrogen và oxygen; quang hợp biến đổi CO₂ và H₂O thành glucose và O₂. [Bài 1 - Mục I - Trang 7] |
| **Kết luận, nhận định:** Chốt khái niệm chuẩn về đối tượng nghiên cứu của hóa học. [Bài 1 - Mục I - Trang 6] | Ghi chép kết luận trọng tâm và ví dụ vào vở. |

#### Hoạt động 2.2: Vai trò của hóa học trong đời sống và sản xuất
![Hình 2: Bốn lĩnh vực ứng dụng thực tiễn của hóa học xanh — Y học, Nông nghiệp, Vật liệu tái chế và Năng lượng sạch. [Bài 1 - Mục II - Trang 8]](${HOA10_ASSETS.lifeApplications})

**a) Mục tiêu:** Nêu cụ thể ứng dụng của hóa học trong từng lĩnh vực và ý thức phát triển hóa học xanh. [Bài 1 - Mục II - Trang 7]  
**b) Nội dung:** Thảo luận 4 trạm kiến thức tách riêng từng lĩnh vực (kèm Hình 2):
- **Trạm 1 – Y học:** Nghiên cứu và sản xuất dược phẩm, thuốc chữa bệnh, vaccine phòng bệnh bảo vệ sức khỏe con người. [Bài 1 - Mục II - Trang 7]
- **Trạm 2 – Nông nghiệp:** Cung cấp phân bón hóa học bổ sung dinh dưỡng đất và thuốc bảo vệ thực vật sử dụng đúng liều lượng. [Bài 1 - Mục II - Trang 7]
- **Trạm 3 – Vật liệu:** Sản xuất vật liệu xây dựng (xi măng, thép) và vật liệu polymer phục vụ sinh hoạt, đi kèm nhu cầu tái chế rác thải nhựa. [Bài 1 - Mục II - Trang 8]
- **Trạm 4 – Năng lượng & Hóa học xanh:** Chế tạo pin, nhiên liệu phục vụ sản xuất; tuân thủ sử dụng hóa chất an toàn, giảm thiểu tác động đến môi trường. [Bài 1 - Mục II - Trang 8]

**c) Sản phẩm:** Bảng tổng hợp 4 lĩnh vực kèm ít nhất 2 sản phẩm thực tiễn và 1 nguyên tắc an toàn hóa chất cho mỗi lĩnh vực. [Bài 1 - Mục II - Trang 8]  
**d) Tổ chức thực hiện:**

| Hoạt động của GV | Hoạt động của HS |
| --- | --- |
| **Chuyển giao nhiệm vụ:** Chia lớp thành 4 nhóm tương ứng 4 trạm: Y học, Nông nghiệp, Vật liệu, Năng lượng. [Bài 1 - Mục II - Trang 7] | Nhận chủ đề nhóm, quan sát Hình 2 và chuẩn bị giấy A3. |
| **Thực hiện nhiệm vụ:** Nhắc HS ghi rõ cả sản phẩm lợi ích lẫn cách sử dụng an toàn, tránh gây ô nhiễm. [Bài 1 - Mục II - Trang 8] | Thảo luận nhóm, liệt kê ví dụ cụ thể và đề xuất lưu ý bảo vệ môi trường. |
| **Báo cáo, thảo luận:** Tổ chức trình bày nhanh 2 phút/nhóm. | Treo bảng nhóm và thuyết trình ngắn từng lĩnh vực. |
| **Kết luận, nhận định:** Nhấn mạnh định hướng hóa học xanh để phát triển bền vững. [Bài 1 - Mục II - Trang 8] | Tổng hợp ghi chép cả 4 lĩnh vực vào vở. |

#### Hoạt động 2.3: Phương pháp học tập và quy trình 4 bước nghiên cứu hóa học
![Hình 3: Bố trí thí nghiệm đối chứng 3 ống nghiệm chứa đinh sắt để kiểm chứng điều kiện gây gỉ sắt trong phòng thí nghiệm. [Bài 1 - Mục III - Trang 11]](${HOA10_ASSETS.researchSteps})

**a) Mục tiêu:** Nắm vững cách học hóa học hiệu quả và giải thích cụ thể từng bước từ Bước 1 đến Bước 4 trong nghiên cứu hóa học (không gộp bước). [Bài 1 - Mục III - Trang 9]  
**b) Nội dung:** Phân tích chi tiết **từng bước riêng biệt** áp dụng trực tiếp vào thí nghiệm sự gỉ sắt (xem Hình 3):
- **Bước 1 – Xác định vấn đề nghiên cứu:** Quan sát hiện tượng thực tế và đặt một câu hỏi nghiên cứu cụ thể cần tìm lời giải. *Ví dụ:* Nhìn thấy đinh sắt để ngoài trời bị gỉ nâu, ta đặt câu hỏi: **"Yếu tố nào trong không khí đã làm đinh sắt bị gỉ?"** [Bài 1 - Mục III - Trang 9]
- **Bước 2 – Nêu giả thuyết:** Dựa trên hiểu biết sẵn có để đưa ra một dự đoán khoa học có thể kiểm chứng bằng thí nghiệm. *Ví dụ:* Đưa ra giả thuyết: **"Sắt bị gỉ là do có mặt đồng thời nước (độ ẩm) và khí oxygen trong không khí."** [Bài 1 - Mục III - Trang 9]
- **Bước 3 – Thực hiện nghiên cứu (thí nghiệm kiểm chứng):** Thiết kế thí nghiệm đối chứng, giữ nguyên các yếu tố khác và chỉ thay đổi yếu tố cần kiểm tra, sau đó quan sát và ghi chép trung thực. *Ví dụ (Hình 3):* Đặt đinh sắt sạch vào 3 ống nghiệm: **Ống 1** chứa nước thường có hòa tan không khí; **Ống 2** chứa nước đun sôi đổ lớp dầu lên mặt để ngăn oxygen; **Ống 3** chứa hạt hút ẩm tạo không khí khô. Theo dõi sau vài ngày. [Bài 1 - Mục III - Trang 10]
- **Bước 4 – Viết báo cáo và rút ra kết luận:** Tổng hợp số liệu, so sánh kết quả thu được với giả thuyết ở Bước 2 để khẳng định hoặc điều chỉnh giả thuyết. *Ví dụ:* Đinh sắt ở **Ống 1** bị gỉ nâu nhiều nhất, trong khi Ống 2 và Ống 3 hầu như không gỉ → kết luận: **sắt bị gỉ khi có cả nước và oxygen**. [Bài 1 - Mục III - Trang 10]

**c) Sản phẩm:** Sơ đồ 4 bước tách rời ghi đầy đủ nội dung lý thuyết và ví dụ tương ứng của từng bước cho hiện tượng gỉ sắt. [Bài 1 - Mục III - Trang 10]  
**d) Tổ chức thực hiện:**

| Hoạt động của GV | Hoạt động của HS |
| --- | --- |
| **Chuyển giao nhiệm vụ:** Phát phiếu hướng dẫn 4 bước trống và chiếu Hình 3 (bố trí 3 ống nghiệm đinh sắt). [Bài 1 - Mục III - Trang 10] | Nhận phiếu học tập, quan sát cấu tạo từng ống nghiệm 1, 2, 3 trong Hình 3. |
| **Thực hiện nhiệm vụ:** Hướng dẫn lần lượt: yêu cầu HS hoàn thành **Bước 1** (đặt câu hỏi) và **Bước 2** (nêu giả thuyết) trước, rồi mới sang **Bước 3** (mô tả 3 ống nghiệm) và **Bước 4** (rút kết luận). | Làm việc theo nhóm, ghi tách rõ từng bước 1 → 2 → 3 → 4 trên bảng phụ. |
| **Báo cáo, thảo luận:** Gọi 4 nhóm khác nhau: mỗi nhóm trình bày sâu **một bước** (Nhóm 1: Bước 1; Nhóm 2: Bước 2; Nhóm 3: Bước 3; Nhóm 4: Bước 4). Đặt câu hỏi thêm: "Nếu kết quả thí nghiệm trái với giả thuyết thì làm gì?" | Lần lượt báo cáo rõ vai trò từng bước; trả lời rằng cần xem lại cách bố trí thí nghiệm hoặc đề xuất giả thuyết mới. |
| **Kết luận, nhận định:** Chốt chuẩn xác nội dung từng bước và nhắc quy tắc ghi chép trung thực trong phòng thí nghiệm. [Bài 1 - Mục III - Trang 10] | Ghi đủ 4 bước tách dòng rõ ràng vào vở. |

### Hoạt động 3: Luyện tập (15 phút)
**a) Mục tiêu:** Củng cố kiến thức về đối tượng, vai trò và thực hành viết đúng đủ 4 bước nghiên cứu hóa học. [Bài 1 - Mục I - Trang 6]  
**b) Nội dung:** HS hoàn thành 3 câu hỏi trắc nghiệm và viết chi tiết 4 bước nghiên cứu sự gỉ sắt (không viết tắt, không gộp Bước 1–2). [Bài 1 - Mục III - Trang 11]  
**c) Sản phẩm:** Đáp án câu hỏi trắc nghiệm và bài tự luận nêu đủ 4 bước rõ ràng. [Bài 1 - Mục III - Trang 11]  
**d) Tổ chức thực hiện:**

| Hoạt động của GV | Hoạt động của HS |
| --- | --- |
| **Chuyển giao nhiệm vụ:** Giao phiếu luyện tập cá nhân (8 phút trắc nghiệm + 7 phút viết sơ đồ 4 bước). | Nhận phiếu, làm bài độc lập. |
| **Thực hiện nhiệm vụ:** Quan sát, nhắc HS tách riêng câu hỏi nghiên cứu (Bước 1) với dự đoán giả thuyết (Bước 2). | Hoàn thiện bài làm và kiểm tra lại nguồn kiến thức trong SGK. |
| **Báo cáo, thảo luận:** Gọi HS đổi chéo phiếu chấm và chữa trên bảng. | Nhận xét bài bạn, góp ý bước nào còn ghi sơ sài. |
| **Kết luận, nhận định:** Tổng kết các lỗi hay nhầm (đặc biệt lỗi đảo ngược Bước 2 và Bước 3). | Chỉnh sửa đáp án hoàn chỉnh vào vở. |

### Hoạt động 4: Vận dụng (13 phút)
**a) Mục tiêu:** Liên hệ kiến thức hóa học xanh vào xử lý rác thải nhựa trong gia đình và nhà trường. [Bài 1 - Mục II - Trang 11]  
**b) Nội dung:** HS giải thích lý do cần phân loại rác thải nhựa và tái chế vật liệu polymer. [Bài 1 - Mục II - Trang 11]  
**c) Sản phẩm:** Bản đề xuất 3 việc làm cụ thể giúp giảm rác thải nhựa tại lớp học. [Bài 1 - Mục II - Trang 11]  
**d) Tổ chức thực hiện:**

| Hoạt động của GV | Hoạt động của HS |
| --- | --- |
| **Chuyển giao nhiệm vụ:** Nêu tình huống rác thải nhựa tại trường học, giao nhiệm vụ thảo luận 5 phút. | Tiếp nhận yêu cầu, trao đổi theo bàn. |
| **Thực hiện nhiệm vụ:** Gợi mở HS tìm thêm ví dụ sản phẩm nhựa tái chế tại địa phương. [Chưa rõ nguồn - cần kiểm tra] | Ghi lại các giải pháp khả thi. |
| **Báo cáo, thảo luận:** Mời 2 nhóm chia sẻ kế hoạch hành động. | Trình bày ngắn gọn trước lớp. |
| **Kết luận, nhận định:** Giao nhiệm vụ về nhà hoàn thiện bảng phân loại rác tại gia đình. | Ghi nhận nhiệm vụ về nhà. |

## IV. KIỂM TRA, ĐÁNH GIÁ

### Câu hỏi trắc nghiệm & tự luận ngắn
1. **(Nhận biết)** Đối tượng nghiên cứu của hóa học bao gồm những nội dung nào sau đây? [Bài 1 - Mục I - Trang 6]  
   A. Chỉ nghiên cứu sự chuyển động của vật thể.  
   B. Thành phần, cấu trúc, tính chất và sự biến đổi của chất.  
   C. Chỉ nghiên cứu cấu tạo tế bào sống.  
   D. Chỉ nghiên cứu các hiện tượng thời tiết.
2. **(Thông hiểu)** Phát biểu nào sau đây thể hiện định hướng hóa học xanh trong đời sống và sản xuất? [Bài 1 - Mục II - Trang 8]  
   A. Tăng cường thải trực tiếp hóa chất ra môi trường.  
   B. Sử dụng hóa chất không giới hạn trong nông nghiệp.  
   C. Sử dụng hóa chất an toàn và giảm thiểu tác động đến môi trường.  
   D. Loại bỏ hoàn toàn mọi vật liệu polymer trong đời sống.
3. **(Vận dụng - Tự luận ngắn)** Em hãy trình bày chi tiết từng bước (Bước 1, Bước 2, Bước 3, Bước 4) để nghiên cứu hiện tượng gỉ sắt trong không khí ẩm. [Bài 1 - Mục III - Trang 11]

### Đáp án và hướng dẫn chấm
- **Câu 1:** Chọn **B** (2,5 điểm). [Bài 1 - Mục I - Trang 6]
- **Câu 2:** Chọn **C** (2,5 điểm). [Bài 1 - Mục II - Trang 8]
- **Câu 3 (5,0 điểm):** Chấm riêng từng bước:
  - **Bước 1 – Xác định vấn đề (1,0 điểm):** Đặt câu hỏi rõ ràng: *"Yếu tố nào trong không khí làm đinh sắt bị gỉ?"* [Bài 1 - Mục III - Trang 9]
  - **Bước 2 – Nêu giả thuyết (1,0 điểm):** Dự đoán: *"Sắt bị gỉ do có mặt đồng thời nước (độ ẩm) và khí oxygen."* [Bài 1 - Mục III - Trang 9]
  - **Bước 3 – Thực hiện nghiên cứu/thí nghiệm (2,0 điểm):** Bố trí 3 ống nghiệm đối chứng như Hình 3 (ống 1: nước thường có khí; ống 2: nước đun sôi + lớp dầu; ống 3: không khí khô), quan sát sau vài ngày. [Bài 1 - Mục III - Trang 10]
  - **Bước 4 – Viết báo cáo, kết luận (1,0 điểm):** Ghi nhận ống 1 gỉ mạnh nhất → khẳng định giả thuyết đúng. [Bài 1 - Mục III - Trang 10]
`;

export const SAMPLE_SLIDES_MARKDOWN = `# BÀI GIẢNG & BÀI TẬP — BÀI 1: NHẬP MÔN HÓA HỌC

**Môn học:** Hóa học · **Lớp:** 10 · **Số tiết:** 2 tiết · **Phạm vi trang:** Trang 6 – Trang 11

## I. Dàn ý slide bài giảng (tách rõ từng bước)
- **Slide 1 — Trang bìa:** Bài 1: Nhập môn Hóa học (Hóa học 10 - Kết nối tri thức). [Bài 1 - Mục I - Trang 6]
- **Slide 2 — Mục I:** Đối tượng nghiên cứu (thành phần, cấu trúc, tính chất, sự biến đổi của chất). [Bài 1 - Mục I - Trang 6]
- **Slide 3 — Mục II:** 4 lĩnh vực ứng dụng & Hóa học xanh. [Bài 1 - Mục II - Trang 8]
- **Slide 4 — Mục III, Bước 1:** Xác định vấn đề nghiên cứu (ví dụ câu hỏi về sự gỉ sắt). [Bài 1 - Mục III - Trang 9]
- **Slide 5 — Mục III, Bước 2:** Nêu giả thuyết khoa học có thể kiểm chứng. [Bài 1 - Mục III - Trang 9]
- **Slide 6 — Mục III, Bước 3:** Thực hiện thí nghiệm đối chứng 3 ống nghiệm đinh sắt. [Bài 1 - Mục III - Trang 10]
- **Slide 7 — Mục III, Bước 4:** Viết báo cáo và rút ra kết luận. [Bài 1 - Mục III - Trang 10]
- **Slide 8 — Vận dụng:** Phân loại rác thải nhựa và luyện tập trắc nghiệm. [Bài 1 - Mục II - Trang 11]

## II. Đáp án và hướng dẫn chấm ngắn gọn
- **Câu 1:** B · **Câu 2:** C · **Câu 3:** Chấm đủ 4 bước tách riêng (Xác định vấn đề → Nêu giả thuyết → Thí nghiệm 3 ống nghiệm → Báo cáo, kết luận). [Bài 1 - Mục III - Trang 10]
`;

export const SAMPLE_ILLUSTRATIONS: LessonIllustration[] = [
  {
    id: 'ill-hoa10-1',
    title: 'Hình 1: Phân tử nước (H₂O) & quá trình quang hợp',
    caption: 'Gắn với Mục I: Minh họa thành phần phân tử H₂O và sự biến đổi chất trong tự nhiên.',
    imageUrl: HOA10_ASSETS.heroMolecules,
    sourceTag: '[Bài 1 - Mục I - Trang 7]',
  },
  {
    id: 'ill-hoa10-2',
    title: 'Hình 2: Bốn lĩnh vực ứng dụng & Hóa học xanh',
    caption: 'Gắn với Mục II: Y học, nông nghiệp bền vững, vật liệu tái chế và năng lượng sạch.',
    imageUrl: HOA10_ASSETS.lifeApplications,
    sourceTag: '[Bài 1 - Mục II - Trang 8]',
  },
  {
    id: 'ill-hoa10-3',
    title: 'Hình 3: Thí nghiệm đối chứng 3 ống nghiệm gỉ sắt',
    caption: 'Gắn với Mục III (Bước 1–4): Kiểm chứng điều kiện gây gỉ sắt trong phòng thí nghiệm.',
    imageUrl: HOA10_ASSETS.researchSteps,
    sourceTag: '[Bài 1 - Mục III - Trang 11]',
  },
];

export const SAMPLE_DETAILED_SECTIONS: LessonSectionDetail[] = [
  {
    id: 'sec-1',
    heading: 'I. Đối tượng nghiên cứu của hóa học',
    subtitle: 'Phân tách chi tiết từng khía cạnh cấu thành định nghĩa Hóa học',
    intro:
      'Hóa học là ngành khoa học thuộc lĩnh vực khoa học tự nhiên. Để hiểu rõ Hóa học nghiên cứu điều gì, các em xem cụ thể từng khía cạnh tách riêng dưới đây:',
    imageUrl: HOA10_ASSETS.heroMolecules,
    imageCaption:
      'Hình 1: Dụng cụ phòng thí nghiệm, mô hình phân tử nước (H₂O) và lá cây minh họa sự biến đổi chất trong tự nhiên.',
    sourceTag: '[Bài 1 - Mục I - Trang 6–7]',
    steps: [
      {
        label: 'Nội dung 1',
        title: 'Thành phần của chất',
        description:
          'Xác định một chất được tạo nên từ những nguyên tố hóa học nào và theo tỉ lệ ra sao.',
        example: 'Phân tử nước (H₂O) được cấu tạo từ hai nguyên tố là hydrogen (H) và oxygen (O).',
        sourceTag: '[Bài 1 - Mục I - Trang 7]',
      },
      {
        label: 'Nội dung 2',
        title: 'Cấu trúc của chất',
        description:
          'Nghiên cứu cách các nguyên tử liên kết với nhau và sắp xếp trong không gian để tạo nên phân tử.',
        example: 'Trong mỗi phân tử nước H₂O, 1 nguyên tử oxygen liên kết với 2 nguyên tử hydrogen.',
        sourceTag: '[Bài 1 - Mục I - Trang 6]',
      },
      {
        label: 'Nội dung 3',
        title: 'Tính chất của chất',
        description:
          'Tìm hiểu cả tính chất vật lí (màu sắc, trạng thái, nhiệt độ sôi…) và tính chất hóa học (khả năng tác dụng với chất khác).',
        example: 'Ở điều kiện thường, nước ở trạng thái lỏng, không màu, không mùi và hòa tan tốt nhiều chất.',
        sourceTag: '[Bài 1 - Mục I - Trang 6]',
      },
      {
        label: 'Nội dung 4',
        title: 'Sự biến đổi của chất',
        description:
          'Nghiên cứu các quá trình biến đổi từ chất ban đầu thành chất mới hoàn toàn khác về tính chất.',
        example:
          'Trong quá trình quang hợp của cây xanh, khí CO₂ và H₂O biến đổi thành glucose và khí oxygen (O₂) nhờ ánh sáng mặt trời.',
        sourceTag: '[Bài 1 - Mục I - Trang 7]',
      },
    ],
  },
  {
    id: 'sec-2',
    heading: 'II. Vai trò của hóa học trong đời sống và sản xuất',
    subtitle: 'Từng lĩnh vực ứng dụng thực tế và yêu cầu phát triển hóa học xanh',
    intro:
      'Hóa học gắn bó trực tiếp với mọi mặt đời sống. Dưới đây là từng lĩnh vực cụ thể kèm ví dụ sản phẩm tương ứng trong Hình 2:',
    imageUrl: HOA10_ASSETS.lifeApplications,
    imageCaption:
      'Hình 2: Bốn nhóm ứng dụng cốt lõi của hóa học trong đời sống hiện đại gắn với định hướng an toàn môi trường.',
    sourceTag: '[Bài 1 - Mục II - Trang 7–8]',
    steps: [
      {
        label: 'Lĩnh vực 1',
        title: 'Y học và chăm sóc sức khỏe',
        description:
          'Hóa học giúp tổng hợp, bào chế thuốc điều trị bệnh và nghiên cứu các chế phẩm sinh học bảo vệ cơ thể.',
        example: 'Các loại dược phẩm chữa bệnh, dung dịch sát khuẩn và vaccine phòng ngừa dịch bệnh.',
        sourceTag: '[Bài 1 - Mục II - Trang 7]',
      },
      {
        label: 'Lĩnh vực 2',
        title: 'Nông nghiệp bền vững',
        description:
          'Cung cấp chất dinh dưỡng cần thiết cho cây trồng và giải pháp bảo vệ mùa màng trước sâu bệnh.',
        example: 'Phân bón bổ sung đạm/lân/kali cho đất và thuốc bảo vệ thực vật dùng đúng liều lượng an toàn.',
        sourceTag: '[Bài 1 - Mục II - Trang 7]',
      },
      {
        label: 'Lĩnh vực 3',
        title: 'Vật liệu xây dựng và sinh hoạt',
        description:
          'Tạo ra các vật liệu có độ bền cao phục vụ xây dựng nhà cửa, giao thông và sản xuất đồ dùng hằng ngày.',
        example: 'Xi măng, thép xây dựng và các loại vật liệu polymer (cần phân loại rác thải nhựa để tái chế).',
        sourceTag: '[Bài 1 - Mục II - Trang 8]',
      },
      {
        label: 'Lĩnh vực 4',
        title: 'Năng lượng và Hóa học xanh',
        description:
          'Phát triển nguồn năng lượng mới đồng thời kiểm soát rác thải để bảo vệ sức khỏe con người và hệ sinh thái.',
        example: 'Pin lưu trữ điện, nhiên liệu sạch; sử dụng hóa chất an toàn và giảm thiểu tác động đến môi trường.',
        sourceTag: '[Bài 1 - Mục II - Trang 8]',
      },
    ],
  },
  {
    id: 'sec-3',
    heading: 'III. Quy trình 4 bước nghiên cứu hóa học (nêu rõ từng bước)',
    subtitle: 'Minh họa cụ thể trên thí nghiệm tìm hiểu sự gỉ sắt trong không khí ẩm',
    intro:
      'Khi học tập và nghiên cứu hóa học, các em KHÔNG làm cảm tính mà thực hiện lần lượt đúng 4 bước riêng biệt dưới đây. Quan sát bố trí 3 ống nghiệm ở Hình 3 để hiểu rõ từng bước:',
    imageUrl: HOA10_ASSETS.researchSteps,
    imageCaption:
      'Hình 3: Thí nghiệm đối chứng gồm 3 ống nghiệm (Ống 1: nước thường có không khí; Ống 2: nước đun sôi đổ dầu ngăn khí; Ống 3: không khí khô) minh họa Bước 3.',
    sourceTag: '[Bài 1 - Mục III - Trang 9–11]',
    steps: [
      {
        label: 'Bước 1',
        title: 'Xác định vấn đề nghiên cứu',
        description:
          'Bắt đầu bằng việc quan sát một hiện tượng trong tự nhiên hoặc đời sống, sau đó đặt thành một câu hỏi nghiên cứu rõ ràng, cụ thể để cần tìm lời giải.',
        example:
          'Quan sát thấy đinh sắt để ngoài trời ẩm bị phủ lớp gỉ màu nâu đỏ → đặt câu hỏi: "Yếu tố nào trong không khí đã làm đinh sắt bị gỉ?"',
        sourceTag: '[Bài 1 - Mục III - Trang 9]',
      },
      {
        label: 'Bước 2',
        title: 'Nêu giả thuyết',
        description:
          'Dựa trên kiến thức đã học và suy luận logic để đưa ra một câu dự đoán khoa học trả lời cho câu hỏi ở Bước 1. Giả thuyết này phải kiểm chứng được bằng thí nghiệm.',
        example:
          'Đưa ra giả thuyết: "Đinh sắt bị gỉ là do có mặt đồng thời của nước (độ ẩm) và khí oxygen trong không khí."',
        sourceTag: '[Bài 1 - Mục III - Trang 9]',
      },
      {
        label: 'Bước 3',
        title: 'Thực hiện nghiên cứu (thí nghiệm kiểm chứng)',
        description:
          'Lập kế hoạch và bố trí các ống nghiệm đối chứng để tách riêng từng yếu tố cần thử nghiệm; tiến hành quan sát, ghi chép lại hiện tượng một cách trung thực.',
        example:
          'Cho 3 đinh sắt sạch vào 3 ống nghiệm như Hình 3: Ống 1 đựng nước thường có hòa tan không khí; Ống 2 đựng nước đun sôi đổ lớp dầu lên mặt để ngăn oxygen; Ống 3 đựng chất hút ẩm tạo không khí khô. Quan sát hiện tượng sau vài ngày.',
        sourceTag: '[Bài 1 - Mục III - Trang 10]',
      },
      {
        label: 'Bước 4',
        title: 'Viết báo cáo và rút ra kết luận',
        description:
          'Tổng hợp kết quả quan sát được ở Bước 3, so sánh với giả thuyết ban đầu ở Bước 2 để khẳng định giả thuyết đúng hay sai và viết báo cáo hoàn chỉnh. Nếu giả thuyết sai, cần đề xuất giả thuyết mới và kiểm tra lại.',
        example:
          'Kết quả cho thấy đinh sắt ở Ống 1 bị gỉ mạnh nhất, Ống 2 và Ống 3 hầu như không bị gỉ → kết luận: "Giả thuyết đúng: sắt bị gỉ khi tiếp xúc đồng thời với nước và khí oxygen."',
        sourceTag: '[Bài 1 - Mục III - Trang 10]',
      },
    ],
  },
];

export const SAMPLE_LESSON_PACKAGE: LessonPackage = {
  subject: 'Hóa học',
  grade: 'Lớp 10',
  lessonTitle: 'Bài 1: Nhập môn Hóa học',
  periods: '2',
  fromPage: '6',
  toPage: '11',
  referenceSummary:
    'Bài giảng chi tiết theo chuẩn Công văn 5512/BGDĐT-GDTrH từ SGK Hóa học 10 – Kết nối tri thức (trang 6–11). Ảnh minh họa được gắn trực tiếp vào đúng từng mục bài học, đồng thời tách rõ từng nội dung và từng Bước 1, Bước 2, Bước 3, Bước 4 kèm ví dụ thí nghiệm sự gỉ sắt cụ thể.',
  lessonPlanMarkdown: SAMPLE_LESSON_MARKDOWN,
  narrationScript:
    'Chào mừng các em đến với Bài 1: Nhập môn Hóa học lớp 10, bộ sách Kết nối tri thức với cuộc sống. Trong bài học hôm nay, chúng ta sẽ tìm hiểu cụ thể ba mục lớn. Thứ nhất, hóa học nghiên cứu thành phần, cấu trúc, tính chất và sự biến đổi của chất. Thứ hai, hóa học giữ vai trò quan trọng trong y học, nông nghiệp, vật liệu và năng lượng theo định hướng hóa học xanh. Thứ ba, quy trình nghiên cứu hóa học gồm 4 bước riêng biệt: Bước 1 là xác định vấn đề nghiên cứu; Bước 2 là nêu giả thuyết có thể kiểm chứng; Bước 3 là thực hiện thí nghiệm đối chứng, ví dụ 3 ống nghiệm đinh sắt; và Bước 4 là viết báo cáo, rút ra kết luận.',
  detailedSections: SAMPLE_DETAILED_SECTIONS,
  slides: [
    {
      title: 'Bài 1: Nhập môn Hóa học',
      subtitle: 'Hóa học 10 · Kết nối tri thức với cuộc sống · 2 tiết (Trang 6–11)',
      bullets: [
        'Mục I: Đối tượng nghiên cứu của hóa học (tách rõ 4 khía cạnh)',
        'Mục II: Vai trò trong 4 lĩnh vực & định hướng hóa học xanh',
        'Mục III: Từng bước 1 → 2 → 3 → 4 trong nghiên cứu hóa học',
      ],
      narration:
        'Chào mừng các em đến với Bài 1: Nhập môn Hóa học. Hôm nay ta sẽ đi chi tiết từng mục và từng bước nghiên cứu.',
      visualCaption: 'Hình 1: Dụng cụ thí nghiệm và mô hình phân tử nước H₂O',
      sourceTag: '[Bài 1 - Mục I - Trang 6]',
      imageUrl: HOA10_ASSETS.heroMolecules,
    },
    {
      title: 'I. Đối tượng nghiên cứu của hóa học',
      subtitle: 'Gồm 4 khía cạnh cụ thể gắn liền với đời sống',
      bullets: [
        'Thành phần: Nước (H₂O) gồm hydrogen và oxygen.',
        'Cấu trúc: 1 nguyên tử oxygen liên kết 2 nguyên tử hydrogen.',
        'Tính chất: vật lí (lỏng, không màu) và hóa học.',
        'Sự biến đổi: Quang hợp tạo glucose và oxygen từ CO₂, H₂O.',
      ],
      narration:
        'Hóa học nghiên cứu riêng biệt thành phần, cấu trúc, tính chất và sự biến đổi tạo chất mới như phản ứng quang hợp.',
      visualCaption: 'Hình 1: Mô hình phân tử nước và quá trình quang hợp ở lá cây',
      sourceTag: '[Bài 1 - Mục I - Trang 7]',
      imageUrl: HOA10_ASSETS.heroMolecules,
    },
    {
      title: 'II. Vai trò của hóa học & Hóa học xanh',
      subtitle: 'Ứng dụng rõ ràng trong 4 lĩnh vực thiết yếu',
      bullets: [
        'Y học: dược phẩm điều trị bệnh, vaccine phòng bệnh.',
        'Nông nghiệp: phân bón và thuốc bảo vệ thực vật an toàn.',
        'Vật liệu: xi măng, thép, polymer (kèm tái chế rác nhựa).',
        'Năng lượng: pin, nhiên liệu sạch; giảm tác động môi trường.',
      ],
      narration:
        'Hóa học góp mặt trong y học, nông nghiệp, vật liệu và năng lượng, hướng tới phát triển hóa học xanh và an toàn.',
      visualCaption: 'Hình 2: Bốn nhóm ứng dụng thực tiễn của hóa học xanh',
      sourceTag: '[Bài 1 - Mục II - Trang 8]',
      imageUrl: HOA10_ASSETS.lifeApplications,
    },
    {
      title: 'Bước 1: Xác định vấn đề nghiên cứu',
      subtitle: 'Mục III · Quy trình nghiên cứu hóa học',
      bullets: [
        'Quan sát hiện tượng thực tiễn quanh ta.',
        'Đặt thành một câu hỏi nghiên cứu rõ ràng, cụ thể.',
        'Ví dụ: "Yếu tố nào trong không khí làm đinh sắt bị gỉ?"',
      ],
      narration:
        'Bước 1 là xác định vấn đề nghiên cứu bằng cách đặt câu hỏi cụ thể: yếu tố nào trong không khí làm đinh sắt bị gỉ?',
      visualCaption: 'Hình 3: Đặt câu hỏi cho hiện tượng gỉ sắt ở ống nghiệm',
      sourceTag: '[Bài 1 - Mục III - Trang 9]',
      imageUrl: HOA10_ASSETS.researchSteps,
    },
    {
      title: 'Bước 2: Nêu giả thuyết',
      subtitle: 'Mục III · Quy trình nghiên cứu hóa học',
      bullets: [
        'Đưa ra dự đoán khoa học trả lời câu hỏi ở Bước 1.',
        'Giả thuyết phải kiểm chứng được qua thí nghiệm thực tế.',
        'Ví dụ: "Sắt bị gỉ khi có cả nước (độ ẩm) và khí oxygen."',
      ],
      narration:
        'Bước 2 là nêu giả thuyết: dự đoán sắt bị gỉ khi có mặt đồng thời nước và khí oxygen trong không khí.',
      visualCaption: 'Hình 3: Giả thuyết về nước và oxygen gây gỉ sắt',
      sourceTag: '[Bài 1 - Mục III - Trang 9]',
      imageUrl: HOA10_ASSETS.researchSteps,
    },
    {
      title: 'Bước 3: Thực hiện nghiên cứu (thí nghiệm)',
      subtitle: 'Mục III · Thiết kế 3 ống nghiệm đối chứng',
      bullets: [
        'Ống 1: Nước thường có hòa tan không khí.',
        'Ống 2: Nước đun sôi phủ dầu ngăn khí oxygen.',
        'Ống 3: Hạt hút ẩm tạo môi trường không khí khô.',
        'Theo dõi và ghi nhận hiện tượng trung thực sau vài ngày.',
      ],
      narration:
        'Bước 3 là bố trí 3 ống nghiệm đối chứng để tách riêng yếu tố nước và khí oxygen rồi ghi nhận kết quả.',
      visualCaption: 'Hình 3: Ba ống nghiệm 1, 2, 3 thí nghiệm đối chứng sự gỉ sắt',
      sourceTag: '[Bài 1 - Mục III - Trang 10]',
      imageUrl: HOA10_ASSETS.researchSteps,
    },
    {
      title: 'Bước 4: Viết báo cáo và rút ra kết luận',
      subtitle: 'Mục III · Đối chiếu giả thuyết ban đầu',
      bullets: [
        'So sánh hiện tượng cả 3 ống nghiệm với giả thuyết ở Bước 2.',
        'Ống 1 gỉ mạnh nhất → khẳng định cần cả nước và oxygen.',
        'Nếu giả thuyết sai thì điều chỉnh giả thuyết và kiểm tra lại.',
      ],
      narration:
        'Bước 4 là viết báo cáo và kết luận: ống 1 gỉ mạnh nhất nên giả thuyết về nước và oxygen là chính xác.',
      visualCaption: 'Hình 3: Ghi chép báo cáo vào sổ thí nghiệm và rút kết luận',
      sourceTag: '[Bài 1 - Mục III - Trang 10]',
      imageUrl: HOA10_ASSETS.researchSteps,
    },
    {
      title: 'IV. Vận dụng & Luyện tập trắc nghiệm',
      subtitle: 'Gắn kiến thức với bảo vệ môi trường',
      bullets: [
        'Giải thích vì sao cần phân loại rác thải nhựa và tái chế polymer.',
        'Tự vẽ lại sơ đồ 4 bước tách riêng cho sự gỉ sắt.',
        'Hoàn thành bài tập trắc nghiệm có gợi ý ngay bên dưới.',
      ],
      narration:
        'Các em hãy hoàn thành câu hỏi luyện tập có gợi ý ở bên dưới để củng cố vững toàn bộ kiến thức bài học.',
      visualCaption: 'Hình 2: Phân loại và tái chế rác thải polymer hướng tới hóa học xanh',
      sourceTag: '[Bài 1 - Mục II - Trang 11]',
      imageUrl: HOA10_ASSETS.lifeApplications,
    },
  ],
  quiz: [
    {
      id: 'q1',
      level: 'Nhận biết',
      question: 'Đối tượng nghiên cứu của hóa học bao gồm những nội dung nào sau đây?',
      options: [
        'Chỉ nghiên cứu sự chuyển động và lực tác dụng lên vật thể.',
        'Thành phần, cấu trúc, tính chất và sự biến đổi của chất.',
        'Chỉ nghiên cứu cấu tạo tế bào và sự sinh trưởng của sinh vật.',
        'Chỉ nghiên cứu vị trí địa lý và hiện tượng thời tiết.',
      ],
      correctIndex: 1,
      hint: 'Nhớ lại 4 cụm từ khóa tách riêng ở Mục I (trang 6) phân biệt hóa học với vật lí và sinh học.',
      teacherExplanation:
        'Đáp án đúng là **B**. Theo định nghĩa trong SGK Hóa học 10 (Kết nối tri thức), hóa học nghiên cứu về **thành phần, cấu trúc, tính chất và sự biến đổi của chất**. Phương án A thuộc Vật lí, C thuộc Sinh học và D thuộc Địa lí.',
      commonMistake:
        'Học sinh đôi khi chỉ nhớ "sự biến đổi của chất" mà bỏ sót yếu tố cấu trúc hoặc tính chất vật lí – hóa học.',
      sourceTag: '[Bài 1 - Mục I - Trang 6]',
    },
    {
      id: 'q2',
      level: 'Thông hiểu',
      question: 'Trong quy trình nghiên cứu sự gỉ sắt, việc đặt câu hỏi "Yếu tố nào trong không khí làm đinh sắt bị gỉ?" thuộc bước nào?',
      options: [
        'Bước 1: Xác định vấn đề nghiên cứu.',
        'Bước 2: Nêu giả thuyết.',
        'Bước 3: Thực hiện nghiên cứu (thí nghiệm).',
        'Bước 4: Viết báo cáo và kết luận.',
      ],
      correctIndex: 0,
      hint: 'Đây là hành động khởi đầu khi quan sát hiện tượng trước khi đưa ra dự đoán.',
      teacherExplanation:
        'Đáp án đúng là **A**. Câu hỏi *"Yếu tố nào trong không khí làm đinh sắt bị gỉ?"* chính là **Bước 1: Xác định vấn đề nghiên cứu**. Sau đó mới sang Bước 2 (nêu giả thuyết dự đoán nguyên nhân), Bước 3 (làm 3 ống nghiệm đối chứng) và Bước 4 (viết báo cáo, kết luận).',
      commonMistake:
        'Học sinh dễ nhầm lẫn giữa việc đặt câu hỏi (Bước 1) với việc đưa ra câu dự đoán/giả thuyết (Bước 2).',
      sourceTag: '[Bài 1 - Mục III - Trang 9]',
    },
    {
      id: 'q3',
      level: 'Thông hiểu',
      question: 'Trong thí nghiệm 3 ống nghiệm đinh sắt (Hình 3), lớp dầu ở mặt trên Ống 2 dùng để làm gì?',
      options: [
        'Làm tăng tốc độ gỉ sắt trong ống nghiệm.',
        'Ngăn không cho khí oxygen hòa tan tiếp vào nước đun sôi.',
        'Hút toàn bộ hơi nước để tạo môi trường không khí khô.',
        'Cung cấp thêm chất dinh dưỡng cho phản ứng quang hợp.',
      ],
      correctIndex: 1,
      hint: 'Xem lại mô tả Bước 3: Ống 2 chứa nước đã đun sôi đuổi khí và phủ một lớp dầu mỏng trên mặt.',
      teacherExplanation:
        'Đáp án đúng là **B**. Khi làm thí nghiệm đối chứng ở Bước 3, **Ống 2** giúp kiểm tra trường hợp *có nước nhưng không có oxygen*: đun sôi để đuổi khí oxygen hòa tan, sau đó đổ lớp dầu lên mặt nước để ngăn oxygen từ không khí xâm nhập trở lại.',
      commonMistake:
        'Học sinh hay nhầm vai trò lớp dầu (Ống 2) với vai trò hạt hút ẩm (Ống 3).',
      sourceTag: '[Bài 1 - Mục III - Trang 10]',
    },
    {
      id: 'q4',
      level: 'Vận dụng',
      question:
        'Trong ví dụ quá trình quang hợp của cây xanh, dấu hiệu nào cho thấy đây là hiện tượng hóa học?',
      options: [
        'Lá cây lay động nhẹ khi có gió thổi qua.',
        'Ánh sáng mặt trời chiếu xuống mặt đất làm ấm không khí.',
        'CO₂ và H₂O biến đổi thành glucose và oxygen dưới ánh sáng.',
        'Nước chảy từ rễ lên thân cây theo mạch gỗ.',
      ],
      correctIndex: 2,
      hint: 'Tìm phương án có sự xuất hiện của chất mới khác với chất ban đầu.',
      teacherExplanation:
        'Đáp án đúng là **C**. Trong quang hợp, các chất ban đầu là khí CO₂ và H₂O đã biến đổi thành các chất mới hoàn toàn là glucose và khí O₂. Các phương án A, B, D chỉ là hiện tượng vật lí/cơ học.',
      commonMistake:
        'Học sinh dễ nhầm quá trình vận chuyển nước trong thân cây với phản ứng biến đổi hóa học.',
      sourceTag: '[Bài 1 - Mục I - Trang 7]',
    },
  ],
  essayQuestions: [
    {
      question: 'Giải thích vì sao cần phân loại rác thải nhựa và tái chế vật liệu polymer?',
      hint: 'Liên hệ thời gian phân hủy của nhựa trong tự nhiên và mục tiêu tiết kiệm tài nguyên.',
      sampleAnswer:
        'Rác thải nhựa và nhiều vật liệu polymer khó phân hủy trong tự nhiên, nếu thải bỏ bừa bãi sẽ gây ô nhiễm đất, nước và không khí. Việc phân loại và tái chế giúp giảm lượng rác thải, tiết kiệm nguyên liệu sản xuất và thực hiện hiệu quả định hướng hóa học xanh.',
      gradingRubric:
        'Nêu được tác hại của rác thải nhựa (1,5 đ) · Nêu lợi ích tái chế/tiết kiệm nguyên liệu (1,5 đ) · Liên hệ hóa học xanh (1,0 đ).',
      sourceTag: '[Bài 1 - Mục II - Trang 11]',
    },
    {
      question: 'Trình bày cụ thể từng bước (Bước 1, Bước 2, Bước 3, Bước 4) để nghiên cứu sự gỉ sắt trong không khí ẩm.',
      hint: 'Tách riêng 4 dòng rõ ràng: câu hỏi nghiên cứu, câu giả thuyết, bố trí 3 ống nghiệm đối chứng và kết luận.',
      sampleAnswer:
        'Bước 1 (Xác định vấn đề): Yếu tố nào làm đinh sắt bị gỉ? — Bước 2 (Nêu giả thuyết): Sự có mặt đồng thời của nước (độ ẩm) và oxygen gây gỉ sắt — Bước 3 (Thực hiện nghiên cứu): Bố trí 3 ống nghiệm đối chứng (ống 1: nước thường có không khí; ống 2: nước đun sôi đổ dầu ngăn khí; ống 3: không khí khô) và quan sát sau vài ngày — Bước 4 (Viết báo cáo, kết luận): Ống 1 bị gỉ mạnh nhất → giả thuyết đúng.',
      gradingRubric:
        'Bước 1 (1,0 đ) · Bước 2 (1,0 đ) · Bước 3 có 3 ống nghiệm đối chứng rõ (2,0 đ) · Bước 4 kết luận đúng (1,0 đ).',
      sourceTag: '[Bài 1 - Mục III - Trang 11]',
    },
  ],
  illustrations: SAMPLE_ILLUSTRATIONS,
  autoAudio: true,
};

const SEED_TIME = '2026-12-20T01:30:00.000Z';

export const SEED_FOLDERS: DriveFolder[] = [
  { id: 'f-subj-hoa', name: 'Hóa học', parentId: null, level: 'subject', createdAt: SEED_TIME },
  {
    id: 'f-grade-hoa-10',
    name: 'Lớp 10',
    parentId: 'f-subj-hoa',
    level: 'grade',
    createdAt: SEED_TIME,
  },
  {
    id: 'f-lesson-hoa-10-b1',
    name: 'Bài 1: Nhập môn Hóa học',
    parentId: 'f-grade-hoa-10',
    level: 'lesson',
    createdAt: SEED_TIME,
  },
  {
    id: 'f-doc-hoa-10-b1-ga',
    name: 'Giáo án',
    parentId: 'f-lesson-hoa-10-b1',
    level: 'doctype',
    createdAt: SEED_TIME,
  },
  {
    id: 'f-doc-hoa-10-b1-bg',
    name: 'Bài giảng & Bài tập',
    parentId: 'f-lesson-hoa-10-b1',
    level: 'doctype',
    createdAt: SEED_TIME,
  },
];

export const SEED_DOCUMENTS: SavedDocument[] = [
  {
    id: 'doc-seed-hoa10-b1-v1',
    folderId: 'f-doc-hoa-10-b1-ga',
    subject: 'Hóa học',
    grade: 'Lớp 10',
    lessonTitle: 'Bài 1: Nhập môn Hóa học',
    docType: 'Giáo án',
    periods: '2',
    fromPage: '6',
    toPage: '11',
    version: 1,
    title: 'Bài 1: Nhập môn Hóa học — Giáo án (Bản 1)',
    content: SAMPLE_LESSON_MARKDOWN,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  },
  {
    id: 'doc-seed-hoa10-b1-bg-v1',
    folderId: 'f-doc-hoa-10-b1-bg',
    subject: 'Hóa học',
    grade: 'Lớp 10',
    lessonTitle: 'Bài 1: Nhập môn Hóa học',
    docType: 'Bài giảng & Bài tập',
    periods: '2',
    fromPage: '6',
    toPage: '11',
    version: 1,
    title: 'Bài 1: Nhập môn Hóa học — Bài giảng & Bài tập (Bản 1)',
    content: SAMPLE_SLIDES_MARKDOWN,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  },
];

export const SEED_ERROR_LOGS: ErrorLogEntry[] = [
  {
    id: 'err-seed-1',
    lessonTitle: 'Bài 1: Nhập môn Hóa học',
    category: 'Sai nhãn trang/mục',
    issue: 'Ví dụ nhựa tái chế ở địa phương chưa có số liệu trong SGK trang 11.',
    fix: 'Đã gắn nhãn [Chưa rõ nguồn - cần kiểm tra] để GV bổ sung ảnh minh họa thực tế.',
    createdAt: SEED_TIME,
  },
];
