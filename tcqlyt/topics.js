/* IDs refer to unchanged source records in bank.js. */
const TOPICS = [
  ['Sức khỏe và các yếu tố ảnh hưởng', [1, 59, 64, 104]],
  ['Khái niệm hệ thống y tế', [2, 13, 21, 28, 47, 58, 77, 95, 96, 101, 105, 125]],
  ['Chu trình và chức năng quản lý', [5, 31, 49, 55, 56, 79]],
  ['Quản lý và phát triển nhân lực', [4, 7, 9, 10, 18, 22, 25, 45, 57, 84, 89, 93, 121]],
  ['Bệnh viện và các tuyến quản lý', [19, 30, 46, 50, 52, 66, 73, 78, 85, 91, 122]],
  ['Thông tin y tế và chỉ số sức khỏe', [16, 26, 67, 69, 71, 80, 97]],
  ['Phương pháp nghiên cứu y xã hội học', [43, 92]],
  ['Giám sát và truyền thông giáo dục sức khỏe', [6, 15, 82, 103]],
  ['Luật bảo vệ sức khỏe và thanh tra y tế', [14, 38, 39, 40, 48, 54, 115, 120, 124]],
  ['Vệ sinh sức khỏe tâm thần', [23, 33, 68, 70, 86, 108, 110, 111]],
  ['Sốt xuất huyết', [8, 11, 24, 35, 37, 42, 63, 75, 99, 102, 107, 114, 116, 126]],
  ['HIV và can thiệp giảm hại', [3, 12, 27, 29, 34, 90]],
  ['Lao và chương trình chống lao', [36, 53, 74, 76, 81, 88, 100, 117]],
  ['Vắc xin và các loại miễn dịch', [51, 62, 65, 83, 94, 106, 112, 113, 123]],
  ['Bệnh không lây nhiễm và yếu tố nguy cơ', [17, 20, 32, 41, 60, 61, 72, 87, 98, 109, 118, 119]]
];
const TOPIC_BY_ID = new Map(TOPICS.flatMap(([title, ids]) => ids.map(id => [id, title])));

const RECALL_CARDS = [
  [124, 'Năm công bố Luật bảo vệ sức khỏe nhân dân', '1989'],
  [[74, 81], 'Người phát hiện nguyên nhân gây bệnh lao và năm phát hiện', 'Koch · 1882'],
  [117, 'Ngày Thế giới phòng, chống lao', '24/3'],
  [88, 'Tỷ lệ mắc lao ở Việt Nam năm 2021, theo tài liệu', '173 trên 100.000 dân'],
  [[76, 100], 'Phòng chống lao: số giải pháp chính và số hoạt động cơ bản', '8 giải pháp chính · 7 hoạt động cơ bản'],
  [[32, 109], 'Nghiên cứu COPD trong cộng đồng ở Việt Nam: năm, độ tuổi và tỷ lệ', '2017 · từ 40 tuổi trở lên · 4,2%'],
  [72, 'Tỷ lệ tử vong do bệnh tim trong số ca tử vong do bệnh không lây nhiễm năm 2016, theo tài liệu', '31%'],
  [63, 'Ước tính số ca nhiễm sốt xuất huyết toàn cầu mỗi năm, theo tài liệu', '0,39 tỷ người'],
  [102, 'Chu kỳ dịch sốt xuất huyết ở khu vực phía Nam, theo tài liệu', '3–7 năm'],
  [116, 'Năm đầu tiên có dịch sốt xuất huyết ở Việt Nam, theo tài liệu', '1958'],
  [126, 'Tỷ lệ tử vong ước tính ở bệnh nhân sốt xuất huyết nặng, theo tài liệu', 'Khoảng 2,5%'],
  [34, 'Tỷ lệ người nhiễm HIV đang được quản lý tại Việt Nam, theo tài liệu', 'Khoảng 80%']
];

const COMPARISON_CARDS = [
  ['Miễn dịch nhân tạo chủ động và thụ động', [
    ['Ví dụ chủ động trong bộ câu hỏi', 'VAT', [113]],
    ['Ví dụ thụ động trong bộ câu hỏi', 'SAT', [65]],
    ['Thời điểm bảo vệ', 'Chủ động: sau vài tuần · Thụ động: nhanh', [123, 106]]
  ]],
  ['Đo được và lấy được dữ liệu', [
    ['Chỉ số đo được điều cần đo', 'Giá trị', [26]],
    ['Lấy được dữ liệu khi cần', 'Khả thi', [97]]
  ]],
  ['Giảm hại và dự phòng lây nhiễm HIV', [
    ['Methadone', 'Can thiệp giảm hại', [3]],
    ['PrEP', 'Dự phòng lây nhiễm', [90]]
  ]],
  ['Phương pháp nghiên cứu trong hai ngữ cảnh', [
    ['Kiểm tra sức khỏe', 'Lâm sàng và cận lâm sàng', [43]],
    ['Phương pháp thông dụng trong nghiên cứu y xã hội học', 'Thống kê', [92]]
  ]],
  ['Vai trò và nhiệm vụ của bệnh viện', [
    ['Trong đào tạo', 'Trung tâm đào tạo cán bộ y tế', [19, 50]],
    ['Nhiệm vụ quan trọng nhất', 'Khám, chữa bệnh và chăm sóc người bệnh', [85]],
    ['Vươn tới gia đình, môi trường cư trú', 'Dịch vụ ngoại trú', [46]]
  ]]
];

const STATEMENT_CARDS = [
  [42, 'Sốt xuất huyết lây qua trung gian truyền bệnh là muỗi vằn.', true, 'Phương thức được ghi trong nguồn là lây qua muỗi vằn.'],
  [53, 'Người dân tự đến cơ sở y tế và được phát hiện mắc lao là phát hiện chủ động.', false, 'Tình huống này được xếp vào phát hiện thụ động.'],
  [51, 'BCG là vắc xin sống giảm độc lực.', true, 'BCG là ví dụ được ghi trong nguồn.'],
  [65, 'SAT gây miễn dịch chủ động.', false, 'Nguồn xếp SAT vào miễn dịch thụ động.'],
  [106, 'Miễn dịch nhân tạo thụ động có ưu điểm là bảo vệ nhanh.', true, 'Từ khóa là tốc độ bảo vệ.'],
  [97, 'Khả năng lấy được dữ liệu khi cần là đặc điểm khả thi của chỉ số sức khỏe.', true, 'Từ khóa là lấy được dữ liệu khi cần.'],
  [90, 'PrEP được xếp vào nhóm điều trị bệnh lao.', false, 'PrEP là dự phòng trước phơi nhiễm HIV, thuộc nhóm dự phòng lây nhiễm.'],
  [79, 'Thanh tra, kiểm tra là phương án bị loại trong câu hỏi về chu trình quản lý.', true, 'Câu nguồn hỏi ngoại trừ.'],
  [85, 'Nhiệm vụ quan trọng nhất của bệnh viện trong câu hỏi nguồn là đào tạo cán bộ.', false, 'Đáp án nguồn là khám, chữa bệnh và chăm sóc người bệnh.'],
  [117, 'Ngày Thế giới phòng, chống lao là 24/3.', true, 'Mốc trong câu nguồn là 24/3.'],
  [71, 'Thông tin y tế chỉ có thể biểu diễn dưới dạng số.', false, 'Nguồn đề cập cả chỉ số và từ ngữ.'],
  [23, 'Sử dụng chất kích thích để tăng cường cảm xúc là hoạt động vệ sinh sức khỏe tâm thần.', false, 'Đây là phương án sai trong câu nguồn.']
];
