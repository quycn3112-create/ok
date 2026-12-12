import type { OptionLabel } from '../types/domain';

export interface SeedQuestion {
  content: string;
  options: Record<OptionLabel, string>;
  correctOption: OptionLabel;
  explanation: string;
  difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
}

export interface SeedLesson {
  title: string;
  content: string;
  sortOrder: number;
  questions: SeedQuestion[];
}

export const LESSONS_1_TO_4: SeedLesson[] = [
  {
    title:
      'Bài 1: Tăng cường quốc phòng, an ninh, bảo vệ vững chắc Tổ quốc Việt Nam xã hội chủ nghĩa trong tình hình mới',
    sortOrder: 1,
    content: `• Xu thế lớn của thế giới là hòa bình, hợp tác, phát triển, song đứng trước nhiều thách thức mới; Châu Á – Thái Bình Dương và Ấn Độ Dương tiếp tục là trung tâm phát triển năng động, đồng thời là khu vực trọng điểm cạnh tranh chiến lược giữa các nước lớn.
• Trong nước, nguy cơ bao trùm là tụt hậu, nhất là về công nghệ và rơi vào bẫy thu nhập trung bình.
• Mục tiêu trọng yếu hàng đầu của quốc phòng, an ninh: Bảo đảm cao nhất lợi ích quốc gia – dân tộc, kiên quyết, kiên trì bảo vệ vững chắc độc lập, chủ quyền, thống nhất, toàn vẹn lãnh thổ của Tổ quốc.
• Tiềm lực chính trị tinh thần là nền tảng; tiềm lực quân sự, an ninh giữ vai trò nòng cốt; Quân đội thực hiện tốt 3 chức năng: Đội quân chiến đấu, đội quân công tác, đội quân lao động sản xuất.
• Giải pháp có tính nguyên tắc quyết định: Giữ vững và tăng cường sự lãnh đạo tuyệt đối, trực tiếp về mọi mặt của Đảng, sự quản lý, điều hành tập trung, thống nhất của Nhà nước; xây dựng vững chắc “thế trận lòng dân”.`,
    questions: [
      {
        content:
          'Trong bối cảnh cục diện thế giới đang chuyển biến nhanh, phức tạp hiện nay, xu thế lớn của thế giới là gì?',
        options: {
          A: 'Hòa bình, hợp tác, phát triển, song đứng trước nhiều thách thức mới',
          B: 'Đối đầu quân sự toàn diện thay thế hoàn toàn hợp tác kinh tế',
          C: 'Toàn cầu hóa chấm dứt, các quốc gia đóng cửa tự cung tự cấp',
          D: 'Các nước lớn chấm dứt cạnh tranh chiến lược để tập trung nội bộ',
        },
        correctOption: 'A',
        explanation:
          'Xu thế lớn của thế giới hiện nay là hòa bình, hợp tác, phát triển, song đứng trước nhiều thách thức mới.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Khu vực nào tiếp tục là trung tâm phát triển năng động, đồng thời là khu vực trọng điểm cạnh tranh chiến lược giữa các nước lớn?',
        options: {
          A: 'Châu Âu và Bắc Mỹ',
          B: 'Châu Á – Thái Bình Dương và Ấn Độ Dương',
          C: 'Trung Đông và Bắc Phi',
          D: 'Nam Mỹ và khu vực Caribe',
        },
        correctOption: 'B',
        explanation:
          'Châu Á – Thái Bình Dương và Ấn Độ Dương tiếp tục là trung tâm phát triển năng động và là trọng điểm cạnh tranh chiến lược giữa các nước lớn.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong tình hình trong nước hiện nay, nguy cơ bao trùm đối với sự phát triển của đất nước ta được xác định là gì?',
        options: {
          A: 'Nguy cơ thiếu hụt tài nguyên khoáng sản',
          B: 'Nguy cơ tụt hậu, nhất là về công nghệ và rơi vào bẫy thu nhập trung bình',
          C: 'Nguy cơ suy giảm quy mô dân số trong độ tuổi đi học',
          D: 'Nguy cơ mất cân đối trong xuất khẩu nông sản',
        },
        correctOption: 'B',
        explanation:
          'Nguy cơ bao trùm đối với sự phát triển của đất nước ta là nguy cơ tụt hậu, nhất là về công nghệ và rơi vào bẫy thu nhập trung bình.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Lực lượng dân quân tự vệ nước ta hiện nay được xây dựng vững mạnh, rộng khắp ở các ngành, địa phương với tỷ lệ đạt bao nhiêu phần trăm so với quy mô dân số?',
        options: {
          A: '1,05%',
          B: '1,41%',
          C: '2,15%',
          D: '3,00%',
        },
        correctOption: 'B',
        explanation:
          'Lực lượng dân quân tự vệ nước ta hiện nay được xây dựng vững mạnh, rộng khắp đạt tỷ lệ 1,41% so với quy mô dân số.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Trong quá trình điều chỉnh, sắp xếp tổ chức Quân đội nhân dân Việt Nam theo hướng tinh, gọn, mạnh những năm qua, nội dung nào sau đây là ĐÚNG?',
        options: {
          A: 'Sáp nhập Tổng cục Hậu cần và Tổng cục Kỹ thuật thành Tổng cục Hậu cần – Kỹ thuật',
          B: 'Thành lập thêm 4 quân đoàn chủ lực mới trên toàn quốc',
          C: 'Giữ nguyên mô hình Ban chỉ huy quân sự cấp huyện như trước đây',
          D: 'Giải thể Bộ Tư lệnh Pháo binh – Tên lửa',
        },
        correctOption: 'A',
        explanation:
          'Một trong những bước điều chỉnh tổ chức lớn theo hướng tinh, gọn, mạnh là sáp nhập Tổng cục Hậu cần và Tổng cục Kỹ thuật thành Tổng cục Hậu cần – Kỹ thuật.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nghị quyết Đại hội XIV của Đảng đánh giá hạn chế, khuyết điểm khái quát về quốc phòng, an ninh là gì?',
        options: {
          A: 'Cơ chế, chính sách, pháp luật về quốc phòng, an ninh có mặt chưa hoàn thiện',
          B: 'Chưa kết hợp được quốc phòng với đối ngoại',
          C: 'Chưa tham gia hoạt động gìn giữ hòa bình Liên hợp quốc',
          D: 'Chưa xây dựng được lực lượng dự bị động viên',
        },
        correctOption: 'A',
        explanation:
          'Nghị quyết Đại hội XIV đánh giá hạn chế, khuyết điểm khái quát là cơ chế, chính sách, pháp luật về quốc phòng, an ninh có mặt chưa hoàn thiện.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Mục tiêu trọng yếu hàng đầu của quốc phòng, an ninh được Nghị quyết Đại hội XIV của Đảng xác định là gì?',
        options: {
          A: 'Mở rộng tối đa quy mô quân thường trực trong thời bình',
          B: 'Bảo đảm cao nhất lợi ích quốc gia – dân tộc, kiên quyết, kiên trì bảo vệ vững chắc độc lập, chủ quyền, thống nhất, toàn vẹn lãnh thổ của Tổ quốc...',
          C: 'Chỉ tập trung bảo vệ an ninh kinh tế và an ninh mạng',
          D: 'Ưu tiên giải quyết các tranh chấp thương mại quốc tế',
        },
        correctOption: 'B',
        explanation:
          'Mục tiêu trọng yếu hàng đầu là bảo đảm cao nhất lợi ích quốc gia – dân tộc, kiên quyết, kiên trì bảo vệ vững chắc độc lập, chủ quyền, thống nhất, toàn vẹn lãnh thổ của Tổ quốc.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong các tiềm lực của nền quốc phòng toàn dân, an ninh nhân dân, tiềm lực nào là nền tảng, nhân tố cơ bản tạo nên sức mạnh quốc phòng, an ninh?',
        options: {
          A: 'Tiềm lực kinh tế, văn hóa, xã hội',
          B: 'Tiềm lực khoa học công nghệ',
          C: 'Tiềm lực chính trị tinh thần',
          D: 'Tiềm lực quân sự, an ninh',
        },
        correctOption: 'C',
        explanation:
          'Tiềm lực chính trị tinh thần là nền tảng, nhân tố cơ bản tạo nên sức mạnh quốc phòng, an ninh.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Tiềm lực nào là nhân tố cơ bản, đặc trưng, biểu hiện tập trung, trực tiếp sức mạnh quân sự, an ninh của Nhà nước, giữ vai trò nòng cốt bảo vệ Tổ quốc?',
        options: {
          A: 'Tiềm lực quân sự, an ninh',
          B: 'Tiềm lực chính trị tinh thần',
          C: 'Tiềm lực kinh tế, văn hóa, xã hội',
          D: 'Tiềm lực khoa học công nghệ',
        },
        correctOption: 'A',
        explanation:
          'Tiềm lực quân sự, an ninh biểu hiện tập trung, trực tiếp sức mạnh quân sự, an ninh của Nhà nước và giữ vai trò nòng cốt bảo vệ Tổ quốc.',
        difficulty: 'Cơ bản',
      },
      {
        content: 'Quân đội nhân dân Việt Nam thực hiện tốt ba chức năng cơ bản nào?',
        options: {
          A: 'Đội quân chiến đấu, đội quân công tác, đội quân lao động sản xuất',
          B: 'Đội quân chiến đấu, đội quân ngoại giao, đội quân bảo vệ biên giới',
          C: 'Đội quân thường trực, đội quân dự bị, đội quân dân quân tự vệ',
          D: 'Đội quân chiến đấu, đội quân nghiên cứu khoa học, đội quân văn hóa',
        },
        correctOption: 'A',
        explanation:
          'Ba chức năng cơ bản của Quân đội nhân dân Việt Nam là: Đội quân chiến đấu, đội quân công tác và đội quân lao động sản xuất.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Xây dựng lực lượng Công an nhân dân cách mạng, chính quy, tinh nhuệ, hiện đại theo yêu cầu kiện toàn tổ chức bộ máy nào?',
        options: {
          A: 'Bộ gọn, tỉnh mạnh, huyện toàn diện',
          B: 'Bộ tinh, tỉnh toàn diện, xã vững mạnh, bám cơ sở',
          C: 'Trung ương tập trung, địa phương tự chủ hoàn toàn',
          D: 'Tinh giản đầu mối, mở rộng cấp trung gian',
        },
        correctOption: 'B',
        explanation:
          'Tổ chức bộ máy lực lượng Công an nhân dân được kiện toàn theo hướng: Bộ tinh, tỉnh toàn diện, xã vững mạnh, bám cơ sở.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Giải pháp nào vừa là giải pháp, vừa là vấn đề có tính nguyên tắc, có ý nghĩa quyết định đối với sự nghiệp quốc phòng, an ninh, bảo vệ Tổ quốc?',
        options: {
          A: 'Đẩy mạnh công tác tuyên truyền, giáo dục quốc phòng, an ninh',
          B: 'Giữ vững và tăng cường sự lãnh đạo tuyệt đối, trực tiếp về mọi mặt của Đảng, sự quản lý, điều hành tập trung, thống nhất của Nhà nước',
          C: 'Hoàn thiện hệ thống cơ chế, chính sách về quốc phòng, an ninh',
          D: 'Phát triển công nghiệp quốc phòng lưỡng dụng',
        },
        correctOption: 'B',
        explanation:
          'Giữ vững và tăng cường sự lãnh đạo tuyệt đối, trực tiếp về mọi mặt của Đảng, sự quản lý, điều hành tập trung, thống nhất của Nhà nước là nguyên tắc quyết định.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nhân tố nào trực tiếp quyết định việc xây dựng lực lượng vũ trang nhân dân vững mạnh về chính trị, góp phần làm thất bại âm mưu “phi chính trị hóa” lực lượng vũ trang?',
        options: {
          A: 'Nâng cao chất lượng, hiệu lực, hiệu quả công tác đảng, công tác chính trị',
          B: 'Mua sắm vũ khí, trang bị kỹ thuật hiện đại từ nước ngoài',
          C: 'Tăng cường quy mô quân số thường trực',
          D: 'Mở rộng giao lưu thể thao quân sự quốc tế',
        },
        correctOption: 'A',
        explanation:
          'Nâng cao chất lượng, hiệu lực, hiệu quả công tác đảng, công tác chính trị trực tiếp quyết định xây dựng lực lượng vũ trang vững mạnh về chính trị.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong giải pháp phát huy sức mạnh tổng hợp của toàn dân tộc kết hợp với sức mạnh thời đại để củng cố quốc phòng, an ninh, bảo vệ Tổ quốc, yếu tố nào giữ vai trò quyết định?',
        options: {
          A: 'Sức mạnh quốc tế là quyết định, sức mạnh dân tộc là quan trọng',
          B: 'Sức mạnh tổng hợp của cả dân tộc là quyết định, sức mạnh quốc tế là rất quan trọng',
          C: 'Sức mạnh của các tập đoàn kinh tế đa quốc gia',
          D: 'Viện trợ quân sự từ các nước lớn',
        },
        correctOption: 'B',
        explanation:
          'Sức mạnh tổng hợp của cả dân tộc giữ vai trò quyết định, còn sức mạnh quốc tế là rất quan trọng.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Yêu cầu cơ bản, có ý nghĩa quyết định của việc xây dựng “thế trận lòng dân” là gì?',
        options: {
          A: 'Chỉ tập trung phát triển kinh tế ở các đô thị lớn',
          B: 'Khi chưa xảy ra chiến tranh thì toàn dân hăng hái lao động sản xuất, có trách nhiệm xây dựng và bảo vệ Tổ quốc; khi xảy ra chiến tranh thì thực hiện chiến tranh nhân dân “Cả nước một lòng, toàn dân đánh giặc”',
          C: 'Giao toàn bộ nhiệm vụ bảo vệ Tổ quốc cho lực lượng thường trực',
          D: 'Chỉ xây dựng các công trình phòng thủ tại tuyến biên giới',
        },
        correctOption: 'B',
        explanation:
          'Xây dựng “thế trận lòng dân” bảo đảm thời bình toàn dân hăng hái lao động xây dựng và bảo vệ Tổ quốc, thời chiến thực hiện “Cả nước một lòng, toàn dân đánh giặc”.',
        difficulty: 'Cơ bản',
      },
    ],
  },
  {
    title:
      'Bài 2: Bảo vệ chủ quyền biển, đảo và biên giới quốc gia nước Cộng hòa xã hội chủ nghĩa Việt Nam trong tình hình mới',
    sortOrder: 2,
    content: `• Biển Đông rộng khoảng 3,5 triệu km², tiếp giáp 9 nước và 1 vùng lãnh thổ (Đài Loan). Nước ta có đường bờ biển dài trên 3.260 km với 21/34 tỉnh, thành phố có biển; vùng biển Việt Nam rộng trên 1 triệu km² (gấp trên 3 lần diện tích đất liền).
• Theo Luật Biển Việt Nam, vùng biển gồm 5 bộ phận: Nội thủy, lãnh hải (rộng 12 hải lý, ranh giới ngoài là biên giới quốc gia trên biển), vùng tiếp giáp lãnh hải, vùng đặc quyền kinh tế và thềm lục địa.
• Biên giới quốc gia gồm: trên đất liền, trên biển, trong lòng đất và trên không.
• Tuyến biên giới đất liền: Việt Nam – Trung Quốc dài 1.449,566 km (7 tỉnh tiếp giáp); Việt Nam – Lào dài khoảng 2.337,459 km (834 cột mốc, 168 cọc dấu); Việt Nam – Campuchia dài 1.245 km (đã hoàn thành phân giới cắm mốc khoảng 84%).
• Bộ đội Biên phòng là lực lượng chuyên trách bảo vệ biên giới quốc gia, thực hiện phương châm “4 cùng” (cùng ăn, cùng ở, cùng làm, cùng nói tiếng dân tộc).`,
    questions: [
      {
        content:
          'Biển Đông là một biển nửa kín có diện tích khoảng bao nhiêu và tiếp giáp với bao nhiêu quốc gia, vùng lãnh thổ?',
        options: {
          A: 'Khoảng 2,5 triệu km²; 8 nước và 1 vùng lãnh thổ',
          B: 'Khoảng 3,5 triệu km²; 9 nước và 1 vùng lãnh thổ (Đài Loan)',
          C: 'Khoảng 4,5 triệu km²; 10 nước và 2 vùng lãnh thổ',
          D: 'Khoảng 1,5 triệu km²; 7 nước và 1 vùng lãnh thổ',
        },
        correctOption: 'B',
        explanation:
          'Biển Đông có diện tích khoảng 3,5 triệu km², tiếp giáp 9 nước và 1 vùng lãnh thổ (Đài Loan).',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nước ta có đường bờ biển dài trên 3.260 km; trong tổng số 34 tỉnh, thành phố của cả nước hiện nay có bao nhiêu tỉnh, thành phố có biển?',
        options: {
          A: '19 tỉnh, thành phố',
          B: '21 tỉnh, thành phố',
          C: '25 tỉnh, thành phố',
          D: '28 tỉnh, thành phố',
        },
        correctOption: 'B',
        explanation:
          'Trong tổng số 34 tỉnh, thành phố của cả nước hiện nay có 21 tỉnh, thành phố có biển.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Diện tích vùng biển Việt Nam theo Công ước Luật Biển năm 1982 và Luật Biển Việt Nam khoảng bao nhiêu?',
        options: {
          A: 'Khoảng 500.000 km²',
          B: 'Khoảng trên 1 triệu km², gấp trên 3 lần diện tích đất liền, chiếm gần 30% Biển Đông',
          C: 'Khoảng 1,5 triệu km², gấp 5 lần diện tích đất liền',
          D: 'Khoảng 800.000 km², chiếm 20% Biển Đông',
        },
        correctOption: 'B',
        explanation:
          'Vùng biển Việt Nam rộng khoảng trên 1 triệu km², gấp trên 3 lần diện tích đất liền và chiếm gần 30% Biển Đông.',
        difficulty: 'Cơ bản',
      },
      {
        content: 'Theo Luật Biển Việt Nam, vùng biển Việt Nam bao gồm những bộ phận nào?',
        options: {
          A: 'Nội thủy, lãnh hải, vùng đặc quyền kinh tế',
          B: 'Nội thủy, lãnh hải, vùng tiếp giáp lãnh hải, vùng đặc quyền kinh tế và thềm lục địa',
          C: 'Lãnh hải, vùng đặc quyền kinh tế, thềm lục địa và biển cả',
          D: 'Nội thủy, vùng tiếp giáp lãnh hải và vùng biển quốc tế',
        },
        correctOption: 'B',
        explanation:
          'Vùng biển Việt Nam gồm 5 bộ phận: Nội thủy, lãnh hải, vùng tiếp giáp lãnh hải, vùng đặc quyền kinh tế và thềm lục địa.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Đường cơ sở thẳng ven bờ lục địa Việt Nam được Chính phủ tuyên bố năm 1982 gồm bao nhiêu đoạn và nối bao nhiêu điểm?',
        options: {
          A: '8 đoạn nối 9 điểm',
          B: '10 đoạn nối 11 điểm (từ A1 đến A11)',
          C: '11 đoạn nối 12 điểm',
          D: '12 đoạn nối 13 điểm',
        },
        correctOption: 'B',
        explanation:
          'Đường cơ sở thẳng ven bờ lục địa Việt Nam năm 1982 gồm 10 đoạn nối 11 điểm từ A1 đến A11.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Chiều rộng của lãnh hải và ý nghĩa của ranh giới ngoài lãnh hải được quy định như thế nào?',
        options: {
          A: 'Rộng 12 hải lý tính từ đường cơ sở; ranh giới ngoài của lãnh hải là biên giới quốc gia trên biển',
          B: 'Rộng 24 hải lý tính từ đường cơ sở; tàu thuyền nước ngoài không được đi qua',
          C: 'Rộng 200 hải lý tính từ đường cơ sở; là biên giới quốc gia trên biển',
          D: 'Rộng 12 hải lý tính từ bờ biển; có chế độ pháp lý tuyệt đối như nội thủy',
        },
        correctOption: 'A',
        explanation:
          'Lãnh hải rộng 12 hải lý tính từ đường cơ sở và ranh giới ngoài của lãnh hải là biên giới quốc gia trên biển.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong trường hợp mép ngoài của rìa lục địa vượt quá 200 hải lý tính từ đường cơ sở, thềm lục địa Việt Nam được kéo dài tối đa đến đâu?',
        options: {
          A: 'Không quá 250 hải lý tính từ đường cơ sở',
          B: 'Không quá 300 hải lý tính từ đường cơ sở',
          C: 'Không quá 350 hải lý tính từ đường cơ sở hoặc không quá 200 hải lý tính từ đường đẳng sâu 2.500 mét',
          D: 'Không quá 400 hải lý tính từ đường cơ sở',
        },
        correctOption: 'C',
        explanation:
          'Thềm lục địa được kéo dài tối đa không quá 350 hải lý tính từ đường cơ sở hoặc không quá 200 hải lý tính từ đường đẳng sâu 2.500 mét.',
        difficulty: 'Nâng cao',
      },
      {
        content:
          'Biên giới quốc gia của nước Cộng hòa xã hội chủ nghĩa Việt Nam bao gồm những bộ phận nào?',
        options: {
          A: 'Biên giới trên đất liền và biên giới trên biển',
          B: 'Biên giới trên đất liền, trên biển, trong lòng đất và trên không',
          C: 'Biên giới trên đất liền, trên biển và trên không',
          D: 'Biên giới trên đất liền, hải đảo và thềm lục địa',
        },
        correctOption: 'B',
        explanation:
          'Biên giới quốc gia gồm 4 bộ phận: trên đất liền, trên biển, trong lòng đất và trên không.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Tuyến biên giới đất liền Việt Nam – Trung Quốc dài bao nhiêu km và có bao nhiêu tỉnh của Việt Nam tiếp giáp?',
        options: {
          A: 'Dài 1.449,566 km, có 7 tỉnh tiếp giáp',
          B: 'Dài 2.337,459 km, có 9 tỉnh tiếp giáp',
          C: 'Dài 1.245 km, có 8 tỉnh tiếp giáp',
          D: 'Dài 1.137 km, có 6 tỉnh tiếp giáp',
        },
        correctOption: 'A',
        explanation:
          'Tuyến biên giới đất liền Việt Nam – Trung Quốc dài 1.449,566 km với 7 tỉnh tiếp giáp.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Theo Hiệp định phân định Vịnh Bắc Bộ ký ngày 25/12/2000 giữa Việt Nam và Trung Quốc, tỷ lệ diện tích Vịnh thuộc về Việt Nam là bao nhiêu?',
        options: {
          A: '50,00%',
          B: '53,23%',
          C: '46,77%',
          D: '58,50%',
        },
        correctOption: 'B',
        explanation:
          'Theo Hiệp định phân định Vịnh Bắc Bộ ngày 25/12/2000, Việt Nam hưởng 53,23% diện tích Vịnh.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Tuyến biên giới đất liền Việt Nam – Lào dài khoảng bao nhiêu km và hai nước đã hoàn thành xây dựng, tăng dày, tôn tạo bao nhiêu cột mốc, cọc dấu?',
        options: {
          A: 'Dài khoảng 1.449,566 km; 1.971 cột mốc',
          B: 'Dài khoảng 2.337,459 km; 834 cột mốc và 168 cọc dấu',
          C: 'Dài khoảng 1.245 km; 315 cột mốc chính',
          D: 'Dài khoảng 2.067 km; 793 cột mốc',
        },
        correctOption: 'B',
        explanation:
          'Tuyến biên giới đất liền Việt Nam – Lào dài khoảng 2.337,459 km với 834 cột mốc và 168 cọc dấu.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Việt Nam và Campuchia đã hoàn thành phân giới cắm mốc được khoảng bao nhiêu phần trăm khối lượng toàn tuyến biên giới đất liền (1.245 km)?',
        options: {
          A: 'Khoảng 70%',
          B: 'Khoảng 84% (khoảng 1.045 km)',
          C: 'Khoảng 92%',
          D: '100% toàn tuyến',
        },
        correctOption: 'B',
        explanation:
          'Việt Nam và Campuchia đã hoàn thành phân giới cắm mốc khoảng 84% khối lượng toàn tuyến (khoảng 1.045 km).',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Quan điểm của Đảng ta về lực lượng bảo vệ biên giới quốc gia xác định lực lượng nào là lực lượng chuyên trách, lực lượng chiến đấu đầu tiên, bám trụ đến cùng?',
        options: {
          A: 'Lực lượng Dân quân tự vệ',
          B: 'Bộ đội Biên phòng',
          C: 'Cảnh sát biển Việt Nam',
          D: 'Lực lượng Dự bị động viên',
        },
        correctOption: 'B',
        explanation:
          'Bộ đội Biên phòng là lực lượng chuyên trách, lực lượng chiến đấu đầu tiên, bám trụ đến cùng trong bảo vệ biên giới quốc gia.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong phương châm bảo vệ biên giới quốc gia, Bộ đội Biên phòng thực hiện phương châm “4 cùng” với nhân dân gồm những nội dung nào?',
        options: {
          A: 'Cùng học, cùng làm, cùng ăn, cùng canh gác',
          B: 'Cùng ăn, cùng ở, cùng làm, cùng nói tiếng dân tộc',
          C: 'Cùng ăn, cùng ở, cùng tuần tra, cùng sản xuất',
          D: 'Cùng bàn, cùng làm, cùng kiểm tra, cùng hưởng thụ',
        },
        correctOption: 'B',
        explanation:
          'Phương châm “4 cùng” với nhân dân gồm: Cùng ăn, cùng ở, cùng làm, cùng nói tiếng dân tộc.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Phương châm, tư tưởng chỉ đạo khi xử lý tình huống bảo vệ chủ quyền biển, đảo, biên giới là gì?',
        options: {
          A: 'Kiên quyết sử dụng vũ lực ngay khi có dấu hiệu tranh chấp',
          B: 'Tránh xung đột quân sự, tránh bị cô lập kinh tế, ngoại giao, tránh lệ thuộc chính trị; kiên quyết, kiên trì, khôn khéo, không khiêu khích, không mắc mưu khiêu khích, kiềm chế, không nổ súng trước',
          C: 'Nhượng bộ tạm thời để đổi lấy viện trợ kinh tế',
          D: 'Liên minh quân sự với một nước lớn để răn đe',
        },
        correctOption: 'B',
        explanation:
          'Tư tưởng chỉ đạo là tránh xung đột quân sự, cô lập kinh tế/ngoại giao, lệ thuộc chính trị; kiên quyết, kiên trì, khôn khéo, không khiêu khích, không mắc mưu khiêu khích, kiềm chế, không nổ súng trước.',
        difficulty: 'Cơ bản',
      },
    ],
  },
  {
    title:
      'Bài 3: Giữ vững và tăng cường đoàn kết nội bộ, đoàn kết quân dân, đoàn kết quốc tế của Quân đội nhân dân Việt Nam',
    sortOrder: 3,
    content: `• Đoàn kết nội bộ quân đội được xây dựng trên cơ sở tình cảm giai cấp, tình thương yêu con người, tình đồng chí, đồng đội, đặt dưới sự lãnh đạo của cấp ủy, tổ chức đảng; khẩu hiệu trong sáng: “Nhận khó khăn về mình và nhường thuận lợi cho bạn”.
• Đoàn kết quân dân bắt nguồn từ bản chất “Quân đội từ nhân dân mà ra, vì nhân dân mà chiến đấu; quan hệ quân với dân như cá với nước”; chấp hành nghiêm 10 Lời thề danh dự và 12 Điều kỷ luật khi quan hệ với nhân dân; thi đua “Dân vận khéo”, xây dựng “Đơn vị dân vận tốt”.
• Đoàn kết quốc tế thấm nhuần tư tưởng Hồ Chí Minh: “Giúp bạn là tự giúp mình”; Việt Nam đã mở rộng hợp tác quốc phòng với hơn 100 quốc gia, ưu tiên đặc biệt các nước láng giềng có chung biên giới (tích cực giúp đỡ Lào, Campuchia) và tạo “điểm sáng” trong tham gia lực lượng gìn giữ hòa bình Liên hợp quốc.`,
    questions: [
      {
        content: 'Đoàn kết nội bộ quân đội được xây dựng trên cơ sở nào?',
        options: {
          A: 'Tình cảm đồng hương và lợi ích vật chất cá nhân',
          B: 'Tình cảm giai cấp, tình thương yêu con người, tình đồng chí, đồng đội, đặt dưới sự lãnh đạo của cấp ủy, tổ chức đảng...',
          C: 'Sự phân công hành chính thuần túy giữa cấp trên và cấp dưới',
          D: 'Quan hệ bạn bè ngoài xã hội trước khi nhập ngũ',
        },
        correctOption: 'B',
        explanation:
          'Đoàn kết nội bộ dựa trên tình cảm giai cấp, tình thương yêu con người, tình đồng chí, đồng đội dưới sự lãnh đạo của cấp ủy, tổ chức đảng.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Chủ tịch Hồ Chí Minh đã khẳng định về đoàn kết nội bộ trong quân đội như thế nào?',
        options: {
          A: '“Cán bộ và chiến sĩ đoàn kết chặt chẽ, thì chúng ta nhất định vượt được khó khăn, sửa được sai lầm, giành được thắng lợi”',
          B: '“Quân đội mạnh là nhờ vũ khí tối tân nhất”',
          C: '“Kỷ luật chỉ cần thiết trong thời chiến”',
          D: '“Cấp trên chỉ huy, cấp dưới không cần đóng góp ý kiến”',
        },
        correctOption: 'A',
        explanation:
          'Bác Hồ khẳng định: “Cán bộ và chiến sĩ đoàn kết chặt chẽ, thì chúng ta nhất định vượt được khó khăn, sửa được sai lầm, giành được thắng lợi”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Bản chất mối quan hệ đoàn kết quân dân của Quân đội nhân dân Việt Nam là gì?',
        options: {
          A: 'Quan hệ hành chính giữa cơ quan nhà nước và công dân',
          B: 'Quân đội từ nhân dân mà ra, vì nhân dân mà chiến đấu; quan hệ quân với dân như cá với nước',
          C: 'Quan hệ hợp đồng kinh tế hỗ trợ lẫn nhau',
          D: 'Chỉ gắn bó trong các đợt diễn tập phòng chống thiên tai',
        },
        correctOption: 'B',
        explanation:
          'Quân đội từ nhân dân mà ra, vì nhân dân mà chiến đấu; quan hệ quân với dân gắn bó như cá với nước.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Câu nói nào sau đây của Chủ tịch Hồ Chí Minh thể hiện sâu sắc tư tưởng đoàn kết quốc tế của Quân đội ta?',
        options: {
          A: '“Giúp bạn là tự giúp mình” và “Quan sơn muôn dặm một nhà, bốn phương vô sản đều là anh em”',
          B: '“Dĩ bất biến ứng vạn biến”',
          C: '“Không có gì quý hơn độc lập, tự do”',
          D: '“Học, học nữa, học mãi”',
        },
        correctOption: 'A',
        explanation:
          'Tư tưởng đoàn kết quốc tế trong sáng của Chủ tịch Hồ Chí Minh thể hiện qua câu nói “Giúp bạn là tự giúp mình” và “Quan sơn muôn dặm một nhà, bốn phương vô sản đều là anh em”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Hoạt động nào hiện nay được coi là “điểm sáng” của đối ngoại quốc phòng, thể hiện truyền thống đoàn kết quốc tế trong sáng của Quân đội ta?',
        options: {
          A: 'Tham gia có hiệu quả vào các hoạt động của lực lượng gìn giữ hòa bình Liên hợp quốc',
          B: 'Nhập khẩu vũ khí từ nhiều quốc gia',
          C: 'Tổ chức các giải thi đấu thể thao nội bộ',
          D: 'Xây dựng các khu kinh tế – quốc phòng trong nước',
        },
        correctOption: 'A',
        explanation:
          'Tham gia có hiệu quả vào hoạt động gìn giữ hòa bình Liên hợp quốc là “điểm sáng” của đối ngoại quốc phòng Việt Nam.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Khẩu hiệu trong sáng nào thể hiện sự bình đẳng, dân chủ và tinh thần đồng chí, đồng đội trong nội bộ quân đội?',
        options: {
          A: '“Mạnh ai nấy làm”',
          B: '“Nhận khó khăn về mình và nhường thuận lợi cho bạn”',
          C: '“Thành tích thuộc về cá nhân, khuyết điểm thuộc về tập thể”',
          D: '“Dễ làm trước, khó bỏ qua”',
        },
        correctOption: 'B',
        explanation:
          'Khẩu hiệu thể hiện tinh thần đồng chí, đồng đội cao đẹp là “Nhận khó khăn về mình và nhường thuận lợi cho bạn”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Việt Nam đã mở rộng và thiết lập quan hệ, hợp tác quốc phòng với bao nhiêu quốc gia trên thế giới?',
        options: {
          A: 'Hơn 50 quốc gia',
          B: 'Hơn 80 quốc gia',
          C: 'Hơn 100 quốc gia, bao gồm cả 5 nước Ủy viên Thường trực Hội đồng Bảo an Liên hợp quốc',
          D: 'Gần 200 quốc gia',
        },
        correctOption: 'C',
        explanation:
          'Việt Nam đã thiết lập quan hệ, hợp tác quốc phòng với hơn 100 quốc gia, bao gồm cả 5 nước Ủy viên Thường trực Hội đồng Bảo an Liên hợp quốc.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Một trong những hạn chế về đoàn kết nội bộ trong quân đội hiện nay cần kiên quyết khắc phục là gì?',
        options: {
          A: 'Tình trạng vi phạm nguyên tắc tập trung dân chủ, quân phiệt, bè phái, cục bộ địa phương, đoàn kết hình thức “bằng mặt mà không bằng lòng” ở một số nơi',
          B: 'Quân nhân không được tham gia các hoạt động văn hóa, văn nghệ',
          C: 'Các đơn vị không tổ chức hành quân dã ngoại làm công tác dân vận',
          D: 'Không có quy định về chế độ, chính sách hậu phương quân đội',
        },
        correctOption: 'A',
        explanation:
          'Cần kiên quyết khắc phục tình trạng vi phạm nguyên tắc tập trung dân chủ, quân phiệt, bè phái, cục bộ địa phương, đoàn kết hình thức.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Âm mưu, thủ đoạn thâm độc của các thế lực thù địch nhằm phá hoại đoàn kết trong quân đội và quan hệ quân dân là gì?',
        options: {
          A: 'Đẩy mạnh “diễn biến hòa bình”, “tự diễn biến”, “tự chuyển hóa”, thực hiện “phi chính trị hóa” quân đội, chia rẽ nội bộ và chia rẽ quân đội với Đảng, Nhà nước, nhân dân',
          B: 'Tăng cường đầu tư vào các doanh nghiệp quốc phòng',
          C: 'Khuyến khích quân nhân học tập lý luận chính trị',
          D: 'Ủng hộ Việt Nam giữ vững chủ quyền biển, đảo',
        },
        correctOption: 'A',
        explanation:
          'Các thế lực thù địch đẩy mạnh “diễn biến hòa bình”, “tự diễn biến”, “tự chuyển hóa”, “phi chính trị hóa” quân đội nhằm chia rẽ nội bộ và chia rẽ quân – dân.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong các biện pháp xây dựng đoàn kết nội bộ, việc xây dựng đơn vị thành “điểm sáng văn hóa”, mỗi quân nhân là một “chiến sĩ văn hóa” thuộc nội dung nào?',
        options: {
          A: 'Xây dựng văn hóa công vụ',
          B: 'Bảo đảm chế độ chính sách hậu phương quân đội',
          C: 'Kịp thời đấu tranh với quan điểm sai trái',
          D: 'Đa dạng hóa công tác dân vận',
        },
        correctOption: 'A',
        explanation:
          'Xây dựng đơn vị thành “điểm sáng văn hóa”, mỗi quân nhân là một “chiến sĩ văn hóa” thuộc nội dung xây dựng văn hóa công vụ.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Chủ tịch Hồ Chí Minh căn dặn phong cách của những người phụ trách công tác dân vận như thế nào?',
        options: {
          A: '“Óc nghĩ, mắt trông, tai nghe, chân đi, miệng nói tay làm. Chứ không phải chỉ nói suông, chỉ ngồi viết mệnh lệnh”',
          B: '“Chỉ cần ban hành nhiều văn bản chỉ đạo từ cấp trên”',
          C: '“Làm thay hoàn toàn công việc của chính quyền địa phương”',
          D: '“Chỉ tiếp xúc với cán bộ xã, không cần xuống thôn bản”',
        },
        correctOption: 'A',
        explanation:
          'Bác căn dặn người làm công tác dân vận phải “Óc nghĩ, mắt trông, tai nghe, chân đi, miệng nói tay làm”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Phong trào thi đua tiêu biểu của Quân đội trong công tác dân vận hiện nay là gì?',
        options: {
          A: 'Thi đua “Dân vận khéo”, xây dựng “Đơn vị dân vận tốt”',
          B: 'Thi đua “Lao động giỏi, lao động sáng tạo”',
          C: 'Thi đua “Xanh – Sạch – Đẹp”',
          D: 'Thi đua “Dạy tốt, học tốt”',
        },
        correctOption: 'A',
        explanation:
          'Phong trào thi đua tiêu biểu trong công tác dân vận của Quân đội là “Dân vận khéo”, xây dựng “Đơn vị dân vận tốt”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong xây dựng đoàn kết quốc tế, đối ngoại quốc phòng Việt Nam ưu tiên đặc biệt quan hệ với nhóm nước nào?',
        options: {
          A: 'Các nước láng giềng có chung biên giới, tích cực giúp đỡ về mọi mặt với Lào và Campuchia',
          B: 'Chỉ các nước ở khu vực châu Âu',
          C: 'Chỉ các nước có nền công nghiệp quốc phòng lớn nhất',
          D: 'Các nước không thuộc khối ASEAN',
        },
        correctOption: 'A',
        explanation:
          'Đối ngoại quốc phòng Việt Nam ưu tiên đặc biệt các nước láng giềng có chung biên giới, tích cực giúp đỡ về mọi mặt với Lào và Campuchia.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Để xây dựng đoàn kết quân dân, hạ sĩ quan – binh sĩ phải tự giác chấp hành nghiêm quy định nào trong quan hệ với nhân dân?',
        options: {
          A: '10 Lời thề danh dự của quân nhân và 12 Điều kỷ luật khi quan hệ với nhân dân',
          B: 'Chỉ cần chấp hành quy định của địa phương nơi cư trú',
          C: 'Chỉ cần thực hiện tốt khi đi hành quân dã ngoại',
          D: '5 nguyên tắc tổ chức Đảng',
        },
        correctOption: 'A',
        explanation:
          'Mỗi hạ sĩ quan – binh sĩ phải tự giác chấp hành nghiêm 10 Lời thề danh dự của quân nhân và 12 Điều kỷ luật khi quan hệ với nhân dân.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Khi tiếp xúc với tổ chức, cá nhân nước ngoài hoặc người Việt Nam định cư ở nước ngoài, hạ sĩ quan – binh sĩ phải chấp hành nghiêm quy định nào sau đây?',
        options: {
          A: 'Có thể tự do liên lạc và đến nơi ở của người nước ngoài vào ngày nghỉ',
          B: 'Thái độ nghiêm túc, hòa nhã, lịch sự; tuyệt đối giữ bí mật quân sự, bí mật quốc gia; không được tự ý liên lạc hoặc đến cơ quan, chỗ ở của người nước ngoài khi chưa được thủ trưởng các cấp đồng ý',
          C: 'Chia sẻ thoải mái các số liệu nội bộ của đơn vị để tăng cường hiểu biết',
          D: 'Không cần tuân thủ quy định của đơn vị nếu giao tiếp qua mạng xã hội',
        },
        correctOption: 'B',
        explanation:
          'Quân nhân phải giữ thái độ nghiêm túc, hòa nhã, lịch sự; tuyệt đối giữ bí mật quân sự, bí mật quốc gia; không tự ý liên lạc hoặc đến cơ quan, chỗ ở của người nước ngoài khi chưa được phép.',
        difficulty: 'Cơ bản',
      },
    ],
  },
  {
    title:
      'Bài 4: Xây dựng và phát huy giá trị văn hóa, sức mạnh con người Việt Nam và giá trị văn hóa “Bộ đội Cụ Hồ” trong tình hình mới',
    sortOrder: 4,
    content: `• Đảng ta khẳng định văn hóa là nền tảng tinh thần của xã hội, vừa là mục tiêu, vừa là động lực của sự phát triển; lòng yêu nước, ý chí độc lập, tự cường dân tộc là giá trị cốt lõi, xuyên suốt nhất.
• Hệ giá trị tiêu biểu của văn hóa, con người Việt Nam gồm 4 nhóm giá trị cơ bản và là “Lá chắn tinh thần” giúp toàn dân, toàn quân giữ vững bản lĩnh.
• Danh hiệu “Bộ đội Cụ Hồ” là sự ghi nhận tự nhiên, chân thành, trìu mến của nhân dân, kết tinh văn hóa dân tộc Việt Nam với văn hóa quân sự cách mạng Việt Nam.
• Trong 6 giá trị cốt lõi của văn hóa “Bộ đội Cụ Hồ”, hàng đầu là tuyệt đối trung thành với Tổ quốc, Đảng, Nhà nước và nhân dân; chủ nghĩa cá nhân là “kẻ thù bên trong” cần kiên quyết đấu tranh.
• Mỗi chiến sĩ phải thường xuyên “tự soi, tự sửa” và sử dụng mạng xã hội có trách nhiệm để giữ vững phẩm chất “Bộ đội Cụ Hồ” thời kỳ mới.`,
    questions: [
      {
        content:
          'Đảng ta khẳng định vị trí, vai trò của văn hóa đối với xã hội và sự phát triển đất nước như thế nào?',
        options: {
          A: 'Văn hóa là lĩnh vực phụ trợ đứng sau phát triển kinh tế',
          B: 'Văn hóa là nền tảng tinh thần của xã hội, vừa là mục tiêu, vừa là động lực của sự phát triển',
          C: 'Văn hóa chỉ mang ý nghĩa bảo tồn các di tích lịch sử',
          D: 'Văn hóa là yếu tố riêng của ngành giáo dục và nghệ thuật',
        },
        correctOption: 'B',
        explanation:
          'Văn hóa là nền tảng tinh thần của xã hội, vừa là mục tiêu, vừa là động lực của sự phát triển đất nước.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Giá trị nào được xác định là giá trị cốt lõi, xuyên suốt và nổi bật nhất của văn hóa, con người Việt Nam?',
        options: {
          A: 'Truyền thống hiếu học',
          B: 'Lòng yêu nước, ý chí độc lập, tự cường dân tộc',
          C: 'Đức tính cần cù trong lao động',
          D: 'Tình làng nghĩa xóm',
        },
        correctOption: 'B',
        explanation:
          'Lòng yêu nước, ý chí độc lập, tự cường dân tộc là giá trị cốt lõi, xuyên suốt và nổi bật nhất.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Hệ giá trị tiêu biểu của văn hóa và con người Việt Nam được khái quát thành mấy nhóm giá trị cơ bản?',
        options: {
          A: '2 nhóm giá trị',
          B: '3 nhóm giá trị',
          C: '4 nhóm giá trị (yêu nước/độc lập tự cường; đoàn kết/nhân ái/nghĩa tình; cần cù/sáng tạo/dũng cảm/kiên cường; hiếu học/tôn sư trọng đạo/trọng đạo lý)',
          D: '6 nhóm giá trị',
        },
        correctOption: 'C',
        explanation:
          'Hệ giá trị tiêu biểu của văn hóa và con người Việt Nam gồm 4 nhóm giá trị cơ bản.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Trong tình hình mới, giá trị văn hóa và sức mạnh con người Việt Nam được ví như yếu tố gì giúp toàn dân, toàn quân giữ vững bản lĩnh, không bị chia rẽ từ bên trong?',
        options: {
          A: '“Lá chắn tinh thần”',
          B: '“Công cụ hành chính”',
          C: '“Biện pháp tình thế”',
          D: '“Hàng rào kỹ thuật”',
        },
        correctOption: 'A',
        explanation:
          'Giá trị văn hóa và sức mạnh con người Việt Nam được ví như “Lá chắn tinh thần” giúp giữ vững bản lĩnh, không bị chia rẽ từ bên trong.',
        difficulty: 'Cơ bản',
      },
      {
        content: 'Danh hiệu cao quý “Bộ đội Cụ Hồ” có nguồn gốc ra đời từ đâu?',
        options: {
          A: 'Do Quốc hội ban hành nghị quyết phong tặng năm 1945',
          B: 'Không phải do bất kỳ tổ chức nào phong tặng, mà là sự ghi nhận tự nhiên, chân thành, trìu mến của nhân dân đối với Quân đội ta',
          C: 'Do Bộ Quốc phòng trao tặng sau Chiến dịch Điện Biên Phủ',
          D: 'Do các tổ chức quốc tế bình chọn',
        },
        correctOption: 'B',
        explanation:
          '“Bộ đội Cụ Hồ” là sự ghi nhận tự nhiên, chân thành, trìu mến của nhân dân đối với Quân đội ta.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Về mặt bản chất văn hóa, danh hiệu “Bộ đội Cụ Hồ” là sự kết tinh cao đẹp của những yếu tố nào?',
        options: {
          A: 'Văn hóa dân tộc Việt Nam với văn hóa quân sự cách mạng Việt Nam',
          B: 'Văn hóa truyền thống với văn hóa phương Tây',
          C: 'Văn hóa công nghiệp với nghệ thuật chiến tranh cổ đại',
          D: 'Văn hóa vùng miền với kỷ luật hành chính',
        },
        correctOption: 'A',
        explanation:
          'Danh hiệu “Bộ đội Cụ Hồ” là sự kết tinh cao đẹp giữa văn hóa dân tộc Việt Nam với văn hóa quân sự cách mạng Việt Nam.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong 6 giá trị cốt lõi của văn hóa “Bộ đội Cụ Hồ”, giá trị cốt lõi hàng đầu là gì?',
        options: {
          A: 'Đạo đức trong sáng, lối sống giản dị',
          B: 'Tuyệt đối trung thành với Tổ quốc, với Đảng, Nhà nước và nhân dân',
          C: 'Tinh thần đoàn kết, thương yêu đồng chí, đồng đội',
          D: 'Dũng cảm trong chiến đấu, kiên cường vượt qua gian khổ',
        },
        correctOption: 'B',
        explanation:
          'Giá trị cốt lõi hàng đầu là tuyệt đối trung thành với Tổ quốc, với Đảng, Nhà nước và nhân dân.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nội dung nào sau đây KHÔNG thuộc 6 giá trị cốt lõi của văn hóa “Bộ đội Cụ Hồ”?',
        options: {
          A: 'Tinh thần kỷ luật tự giác, nghiêm minh, tác phong chính quy, ý thức tổ chức cao',
          B: 'Gắn bó máu thịt với nhân dân, vì nhân dân phục vụ',
          C: 'Đạo đức trong sáng, lối sống giản dị, cần, kiệm, liêm, chính',
          D: 'Đề cao lợi ích cá nhân, theo đuổi lối sống thực dụng, phô trương',
        },
        correctOption: 'D',
        explanation:
          'Đề cao lợi ích cá nhân, lối sống thực dụng, phô trương đi ngược lại hoàn toàn giá trị văn hóa “Bộ đội Cụ Hồ”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong ý nghĩa xây dựng và phát huy giá trị văn hóa “Bộ đội Cụ Hồ”, yếu tố nào được ví là “kẻ thù bên trong” làm suy yếu kỷ luật, phá hoại đoàn kết?',
        options: {
          A: 'Chủ nghĩa cá nhân',
          B: 'Khó khăn về điều kiện thời tiết',
          C: 'Sự thay đổi của công nghệ thông tin',
          D: 'Áp lực huấn luyện cường độ cao',
        },
        correctOption: 'A',
        explanation:
          'Chủ nghĩa cá nhân được ví là “kẻ thù bên trong” làm suy yếu kỷ luật và phá hoại đoàn kết đơn vị.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Xây dựng và phát huy giá trị văn hóa “Bộ đội Cụ Hồ” trong tình hình mới có ý nghĩa giữ vững điều gì của quân đội cách mạng?',
        options: {
          A: 'Giữ vững “cái gốc”, “cái hồn” của quân đội cách mạng',
          B: 'Chỉ nhằm mục đích tuyên truyền đối ngoại',
          C: 'Thay thế cho công tác huấn luyện kỹ, chiến thuật',
          D: 'Giảm bớt yêu cầu rèn luyện kỷ luật',
        },
        correctOption: 'A',
        explanation:
          'Phát huy giá trị văn hóa “Bộ đội Cụ Hồ” có ý nghĩa giữ vững “cái gốc”, “cái hồn” của quân đội cách mạng.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong 6 nội dung trách nhiệm của người chiến sĩ về xây dựng, phát huy giá trị văn hóa, sức mạnh con người Việt Nam và giá trị văn hóa “Bộ đội Cụ Hồ”, trách nhiệm đầu tiên và có ý nghĩa nền tảng là gì?',
        options: {
          A: 'Tự giác nghiên cứu, học tập, quán triệt sâu sắc giá trị văn hóa, sức mạnh con người Việt Nam và giá trị văn hóa “Bộ đội Cụ Hồ”',
          B: 'Chỉ tập trung rèn luyện thể lực hằng ngày',
          C: 'Tham gia các phong trào văn nghệ quần chúng',
          D: 'Sử dụng thành thạo mạng xã hội',
        },
        correctOption: 'A',
        explanation:
          'Trách nhiệm đầu tiên, có ý nghĩa nền tảng là tự giác nghiên cứu, học tập, quán triệt sâu sắc các giá trị văn hóa và phẩm chất “Bộ đội Cụ Hồ”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong sinh hoạt hằng ngày tại đơn vị, chủ nghĩa cá nhân thường bắt đầu từ những biểu hiện nào?',
        options: {
          A: 'Ngại khó, ngại khổ; làm việc cầm chừng, đối phó; thiếu tinh thần trách nhiệm; vi phạm kỷ luật; thờ ơ, vô cảm; đặt lợi ích cá nhân lên trên lợi ích tập thể',
          B: 'Tích cực tự học tập ngoài giờ hành chính',
          C: 'Mạnh dạn góp ý xây dựng đồng đội trong sinh hoạt tổ, tiểu đội',
          D: 'Giữ gìn vệ sinh cá nhân gọn gàng, ngăn nắp',
        },
        correctOption: 'A',
        explanation:
          'Chủ nghĩa cá nhân thường bắt đầu từ sự ngại khó, ngại khổ, làm việc cầm chừng, thiếu trách nhiệm, vi phạm kỷ luật, đặt lợi ích cá nhân lên trên tập thể.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong yêu cầu thường xuyên “tự soi, tự sửa” của người chiến sĩ để xứng danh “Bộ đội Cụ Hồ” thời kỳ mới, khái niệm “tự soi” được hiểu như thế nào?',
        options: {
          A: 'Chỉ tìm kiếm khuyết điểm của đồng đội để phê bình',
          B: 'Quá trình mỗi người chủ động nhìn nhận, đối chiếu bản thân với các chuẩn mực về phẩm chất chính trị, đạo đức, lối sống và kỷ luật của “Bộ đội Cụ Hồ”',
          C: 'Chờ đợi cấp trên kiểm điểm mới nhận khuyết điểm',
          D: 'Tự đánh giá cao thành tích của bản thân trước tập thể',
        },
        correctOption: 'B',
        explanation:
          '“Tự soi” là quá trình mỗi người chủ động nhìn nhận, đối chiếu bản thân với các chuẩn mực phẩm chất chính trị, đạo đức, lối sống và kỷ luật của “Bộ đội Cụ Hồ”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Để xứng danh “Bộ đội Cụ Hồ” thời kỳ mới, người quân nhân cần kết hợp hài hòa những yếu tố nào?',
        options: {
          A: 'Giữa phẩm chất đạo đức cách mạng với tri thức, kỷ luật và tác phong hiện đại; giữa tinh thần dũng cảm với ý thức trách nhiệm và tính chuyên nghiệp',
          B: 'Chỉ cần dũng cảm, không cần học tập nâng cao trình độ khoa học kỹ thuật',
          C: 'Chỉ cần giỏi công nghệ, không cần rèn luyện bản lĩnh chính trị',
          D: 'Chỉ tập trung giữ gìn truyền thống quá khứ, không cần thích ứng với yêu cầu mới',
        },
        correctOption: 'A',
        explanation:
          'Người quân nhân cần kết hợp hài hòa phẩm chất đạo đức cách mạng với tri thức, kỷ luật, tác phong hiện đại, tinh thần dũng cảm, trách nhiệm và tính chuyên nghiệp.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Khi tham gia không gian mạng, người chiến sĩ cần thực hiện trách nhiệm gì để giữ gìn hình ảnh “Bộ đội Cụ Hồ”?',
        options: {
          A: 'Sử dụng mạng xã hội có trách nhiệm, chấp hành nghiêm quy định của quân đội; không chia sẻ, bình luận thông tin sai trái, xấu, độc',
          B: 'Tự do đăng tải hình ảnh doanh trại, vũ khí trang bị lên trang cá nhân',
          C: 'Thoải mái tranh luận, công kích cá nhân trên các diễn đàn mạng',
          D: 'Chia sẻ mọi tin tức nóng chưa qua kiểm chứng để cảnh báo bạn bè',
        },
        correctOption: 'A',
        explanation:
          'Chiến sĩ phải sử dụng mạng xã hội có trách nhiệm, chấp hành nghiêm quy định của quân đội và không chia sẻ, bình luận thông tin sai trái, xấu, độc.',
        difficulty: 'Cơ bản',
      },
    ],
  },
];

export const LESSONS_5_TO_8: SeedLesson[] = [
  {
    title: 'Bài 5: Xây dựng Quân đội nhân dân Việt Nam cách mạng, chính quy, tinh nhuệ, hiện đại',
    sortOrder: 1,
    content: `• Đại hội XIV của Đảng xác định mục tiêu xây dựng Quân đội nhân dân Việt Nam cách mạng, chính quy, tinh nhuệ, hiện đại với 8 tiêu chí cơ bản.
• Bản chất giai cấp công nhân là yếu tố cốt lõi, nền tảng, quyết định; sự tinh nhuệ trước hết là tinh nhuệ về chính trị và trình độ tác chiến; tổ chức biên chế “tinh, gọn, mạnh” theo quan điểm “người trước, súng sau”.
• Chỉ tiêu chủ yếu (Nghị quyết Đại hội Đảng bộ Quân đội lần thứ XII): Tỷ lệ vi phạm kỷ luật thông thường dưới 0,2%/năm; trên 90% tổ chức đảng, cán bộ, đảng viên hoàn thành tốt và xuất sắc nhiệm vụ; từ 70% đơn vị trở lên đạt tiêu chuẩn huấn luyện giỏi; quân số khỏe trên 98,5%; 100% vũ khí trang bị có nhà che.
• Phương châm huấn luyện: “Cơ bản, thiết thực, vững chắc” và “Chất lượng đào tạo của nhà trường là khả năng sẵn sàng chiến đấu của đơn vị”.`,
    questions: [
      {
        content:
          'Đại hội XIV của Đảng xác định mục tiêu xây dựng Quân đội nhân dân Việt Nam như thế nào?',
        options: {
          A: 'Cách mạng, chính quy, tinh nhuệ, từng bước hiện đại',
          B: 'Cách mạng, chính quy, tinh nhuệ, hiện đại',
          C: 'Chính quy, hiện đại, chuyên nghiệp hóa hoàn toàn',
          D: 'Tinh gọn, cơ động, tập trung phòng thủ bờ biển',
        },
        correctOption: 'B',
        explanation:
          'Đại hội XIV của Đảng xác định mục tiêu xây dựng Quân đội nhân dân Việt Nam cách mạng, chính quy, tinh nhuệ, hiện đại.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong bản chất cách mạng của Quân đội ta (gồm bản chất giai cấp công nhân, tính nhân dân và tính dân tộc), yếu tố nào là cốt lõi, nền tảng, quyết định?',
        options: {
          A: 'Tính nhân dân',
          B: 'Tính dân tộc',
          C: 'Bản chất giai cấp công nhân',
          D: 'Tính quần chúng địa phương',
        },
        correctOption: 'C',
        explanation:
          'Bản chất giai cấp công nhân là yếu tố cốt lõi, nền tảng, quyết định bản chất cách mạng của Quân đội ta.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong xây dựng Quân đội nhân dân chính quy, toàn quân phấn đấu tỷ lệ vi phạm kỷ luật thông thường hằng năm ở mức nào?',
        options: {
          A: 'Dưới 2%',
          B: 'Dưới 1%',
          C: 'Dưới 0,5%',
          D: 'Dưới 0,2%',
        },
        correctOption: 'D',
        explanation:
          'Toàn quân phấn đấu tỷ lệ vi phạm kỷ luật thông thường hằng năm dưới 0,2%.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Sự tinh nhuệ của Quân đội ta được cấu thành bởi nhiều yếu tố, nhưng trước hết và quan trọng nhất là tinh nhuệ về mặt nào?',
        options: {
          A: 'Tinh nhuệ về thể lực và khả năng hành quân',
          B: 'Tinh nhuệ về chính trị và trình độ tác chiến',
          C: 'Tinh nhuệ về ngoại ngữ và tin học',
          D: 'Tinh nhuệ về công tác hậu cần',
        },
        correctOption: 'B',
        explanation:
          'Trước hết và quan trọng nhất là tinh nhuệ về chính trị và trình độ tác chiến.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nghị quyết nào của Quân ủy Trung ương quy định về nâng cao chất lượng huấn luyện giai đoạn 2023 – 2030 và những năm tiếp theo?',
        options: {
          A: 'Nghị quyết số 1659-NQ/QUTW ngày 20/12/2022',
          B: 'Nghị quyết số 08-NQ/TW ngày 26/01/2022',
          C: 'Nghị quyết số 44-NQ/TW ngày 24/11/2023',
          D: 'Nghị quyết số 2662-NQ/QUTW ngày 26/02/2024',
        },
        correctOption: 'A',
        explanation:
          'Nghị quyết số 1659-NQ/QUTW ngày 20/12/2022 của Quân ủy Trung ương về nâng cao chất lượng huấn luyện giai đoạn 2023 – 2030 và những năm tiếp theo.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Xây dựng Quân đội nhân dân Việt Nam cách mạng, chính quy, tinh nhuệ, hiện đại trong tình hình mới gồm bao nhiêu tiêu chí cơ bản?',
        options: {
          A: '5 tiêu chí',
          B: '6 tiêu chí',
          C: '8 tiêu chí',
          D: '10 tiêu chí',
        },
        correctOption: 'C',
        explanation:
          'Xây dựng Quân đội nhân dân Việt Nam cách mạng, chính quy, tinh nhuệ, hiện đại gồm 8 tiêu chí cơ bản.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Theo Nghị quyết Đại hội Đảng bộ Quân đội lần thứ XII, chỉ tiêu hằng năm về tổ chức đảng, cán bộ, đảng viên hoàn thành tốt và xuất sắc nhiệm vụ là bao nhiêu?',
        options: {
          A: 'Trên 75%',
          B: 'Trên 80%',
          C: 'Trên 85%',
          D: 'Trên 90%',
        },
        correctOption: 'D',
        explanation:
          'Chỉ tiêu hằng năm về tổ chức đảng, cán bộ, đảng viên hoàn thành tốt và xuất sắc nhiệm vụ là trên 90%.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Trong tiêu chí tổ chức biên chế “tinh, gọn, mạnh”, cần quán triệt quan điểm nào và ưu tiên yếu tố nào mang ý nghĩa quyết định?',
        options: {
          A: 'Quan điểm “súng trước, người sau”; ưu tiên mua sắm vũ khí',
          B: 'Quan điểm “người trước, súng sau”; ưu tiên xây dựng, phát triển nguồn nhân lực chất lượng cao',
          C: 'Quan điểm tăng quân số thường trực, giảm lực lượng dự bị',
          D: 'Quan điểm tập trung toàn bộ lực lượng vào một quân chủng',
        },
        correctOption: 'B',
        explanation:
          'Cần quán triệt quan điểm “người trước, súng sau”, ưu tiên xây dựng, phát triển nguồn nhân lực chất lượng cao.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Theo tiêu chí về huấn luyện – đào tạo (Nghị quyết Đại hội Đảng bộ Quân đội lần thứ XII), toàn quân phấn đấu bao nhiêu phần trăm đơn vị đạt tiêu chuẩn huấn luyện giỏi?',
        options: {
          A: 'Từ 50% trở lên',
          B: 'Từ 60% trở lên',
          C: 'Từ 70% trở lên',
          D: 'Từ 85% trở lên',
        },
        correctOption: 'C',
        explanation:
          'Toàn quân phấn đấu từ 70% trở lên đơn vị đạt tiêu chuẩn huấn luyện giỏi.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Theo tiêu chí về công tác hậu cần – kỹ thuật, tỷ lệ quân số khỏe và chỉ tiêu sản xuất vật tư kỹ thuật đến năm 2030 được xác định như thế nào?',
        options: {
          A: 'Quân số khỏe trên 95%; sản xuất 20% vật tư đặc chủng, 40% vật tư thông dụng',
          B: 'Quân số khỏe trên 98,5%; sản xuất 30% vật tư kỹ thuật đặc chủng, 60% vật tư kỹ thuật thông dụng; 100% vũ khí trang bị có nhà che',
          C: 'Quân số khỏe trên 99%; sản xuất 50% vật tư đặc chủng, 80% vật tư thông dụng',
          D: 'Quân số khỏe trên 96%; 80% vũ khí trang bị có nhà che',
        },
        correctOption: 'B',
        explanation:
          'Quân số khỏe trên 98,5%; sản xuất 30% vật tư kỹ thuật đặc chủng, 60% vật tư kỹ thuật thông dụng; 100% vũ khí trang bị có nhà che.',
        difficulty: 'Nâng cao',
      },
      {
        content:
          'Chỉ thị số 2423-CT/QUTW ngày 09/11/2023 của Thường vụ Quân ủy Trung ương đề cập đến nội dung trọng tâm nào?',
        options: {
          A: '“Đổi mới, nâng cao chất lượng công tác giáo dục chính trị trong giai đoạn mới”',
          B: '“Đẩy mạnh phát triển công nghiệp quốc phòng đến năm 2030”',
          C: '“Tăng cường công tác đối ngoại quốc phòng”',
          D: '“Xây dựng lực lượng dự bị động viên hùng hậu”',
        },
        correctOption: 'A',
        explanation:
          'Chỉ thị số 2423-CT/QUTW ngày 09/11/2023 về “Đổi mới, nâng cao chất lượng công tác giáo dục chính trị trong giai đoạn mới”.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Phương châm huấn luyện cơ bản của Quân đội ta và phương châm gắn nhà trường với đơn vị là gì?',
        options: {
          A: '“Cơ bản, thiết thực, vững chắc” và “Chất lượng đào tạo của nhà trường là khả năng sẵn sàng chiến đấu của đơn vị”',
          B: '“Nhanh, mạnh, gọn” và “Học đi đôi với hành”',
          C: '“Tập trung, thống nhất, đơn giản” và “Đơn vị tự đào tạo”',
          D: '“Cơ bản, toàn diện, ngắn gọn” và “Lý thuyết là chủ yếu”',
        },
        correctOption: 'A',
        explanation:
          'Phương châm huấn luyện là “Cơ bản, thiết thực, vững chắc” và gắn nhà trường với đơn vị theo phương châm “Chất lượng đào tạo của nhà trường là khả năng sẵn sàng chiến đấu của đơn vị”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nghị quyết số 08-NQ/TW ngày 26/01/2022 của Bộ Chính trị xác định chủ trương chiến lược về lĩnh vực nào?',
        options: {
          A: 'Đẩy mạnh phát triển công nghiệp quốc phòng đến năm 2030 và những năm tiếp theo',
          B: 'Chiến lược bảo vệ biên giới quốc gia',
          C: 'Cải cách chế độ tiền lương trong lực lượng vũ trang',
          D: 'Hội nhập quốc tế và đối ngoại quốc phòng',
        },
        correctOption: 'A',
        explanation:
          'Nghị quyết số 08-NQ/TW ngày 26/01/2022 của Bộ Chính trị về đẩy mạnh phát triển công nghiệp quốc phòng đến năm 2030 và những năm tiếp theo.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Phương châm triển khai công tác hội nhập quốc tế và đối ngoại quốc phòng được xác định là gì?',
        options: {
          A: '“Chủ động, linh hoạt, thực chất, hiệu quả”',
          B: '“Thận trọng, khép kín, từng bước”',
          C: '“Mở rộng tối đa, không giới hạn”',
          D: '“Ưu tiên song phương, hạn chế đa phương”',
        },
        correctOption: 'A',
        explanation:
          'Phương châm hội nhập quốc tế và đối ngoại quốc phòng là “Chủ động, linh hoạt, thực chất, hiệu quả”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong xây dựng Quân đội cách mạng, chính quy, tinh nhuệ, hiện đại, trách nhiệm hàng đầu của hạ sĩ quan – binh sĩ về chính trị, đạo đức là gì?',
        options: {
          A: 'Không ngừng rèn luyện bản lĩnh chính trị vững vàng, phẩm chất đạo đức cách mạng trong sáng, tuyệt đối trung thành với Tổ quốc, Đảng, Nhà nước và nhân dân',
          B: 'Chỉ cần hoàn thành bài bắn súng và điều lệnh đội ngũ',
          C: 'Chờ đến khi ra quân mới rèn luyện tác phong chính quy',
          D: 'Không cần quan tâm đến các nghị quyết của Đảng và Quân ủy Trung ương',
        },
        correctOption: 'A',
        explanation:
          'Trách nhiệm hàng đầu của hạ sĩ quan – binh sĩ là không ngừng rèn luyện bản lĩnh chính trị vững vàng, đạo đức cách mạng trong sáng, tuyệt đối trung thành với Tổ quốc, Đảng, Nhà nước và nhân dân.',
        difficulty: 'Cơ bản',
      },
    ],
  },
  {
    title: 'Bài 6: Xây dựng Nhà nước pháp quyền xã hội chủ nghĩa Việt Nam hiện nay',
    sortOrder: 2,
    content: `• Kỳ họp thứ nhất Quốc hội khóa VI (24/6 – 03/7/1976) đổi tên nước thành Cộng hòa xã hội chủ nghĩa Việt Nam.
• Bản chất Nhà nước ta là Nhà nước của nhân dân, do nhân dân, vì nhân dân, nền tảng là liên minh giai cấp công nhân – nông dân – trí thức do ĐCSVN lãnh đạo (bản chất giai cấp công nhân là hạt nhân cốt lõi).
• Quyền lực Nhà nước là thống nhất, có sự phân công, phối hợp và kiểm soát chặt chẽ giữa các cơ quan lập pháp, hành pháp, tư pháp; vận hành theo cơ chế “Đảng lãnh đạo, Nhà nước quản lý, nhân dân làm chủ”.
• Quốc hội là cơ quan đại biểu cao nhất của nhân dân, cơ quan quyền lực Nhà nước cao nhất (nhiệm kỳ 5 năm, họp 2 kỳ/năm); cơ cấu Chính phủ hiện nay gồm 14 bộ, 3 cơ quan ngang bộ và 8 cơ quan trực thuộc Chính phủ.
• Đẩy mạnh phân cấp, phân quyền chính quyền địa phương 2 cấp theo phương châm “Địa phương quyết, địa phương làm, địa phương chịu trách nhiệm”.`,
    questions: [
      {
        content:
          'Quốc hội khóa VI tại kỳ họp thứ nhất (từ ngày 24/6 đến ngày 03/7/1976) đã quyết định sự kiện lịch sử quan trọng nào?',
        options: {
          A: 'Thông qua Hiến pháp đầu tiên của nước ta',
          B: 'Đổi tên nước Việt Nam Dân chủ Cộng hòa thành nước Cộng hòa xã hội chủ nghĩa Việt Nam',
          C: 'Ban hành Luật Tổ chức Chính phủ',
          D: 'Thành lập Mặt trận Tổ quốc Việt Nam',
        },
        correctOption: 'B',
        explanation:
          'Quốc hội khóa VI tại kỳ họp thứ nhất (1976) đã quyết định đổi tên nước thành nước Cộng hòa xã hội chủ nghĩa Việt Nam.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Bản chất của Nhà nước Cộng hòa xã hội chủ nghĩa Việt Nam được xác định như thế nào?',
        options: {
          A: 'Nhà nước của nhân dân, do nhân dân, vì nhân dân, tất cả quyền lực nhà nước thuộc về nhân dân, nền tảng là liên minh giai cấp công nhân với giai cấp nông dân và đội ngũ trí thức do ĐCSVN lãnh đạo',
          B: 'Nhà nước tam quyền phân lập tuyệt đối giữa các đảng phái đối lập',
          C: 'Nhà nước chỉ đại diện cho lợi ích của giai cấp công nhân, không mang tính dân tộc',
          D: 'Nhà nước quản lý xã hội hoàn toàn bằng mệnh lệnh hành chính',
        },
        correctOption: 'A',
        explanation:
          'Nhà nước CHXHCN Việt Nam là Nhà nước của nhân dân, do nhân dân, vì nhân dân, tất cả quyền lực thuộc về nhân dân trên nền tảng liên minh công – nông – trí thức do Đảng lãnh đạo.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong các yếu tố cấu thành bản chất Nhà nước Cộng hòa xã hội chủ nghĩa Việt Nam, yếu tố nào giữ vị trí cốt lõi, là hạt nhân chính trị sâu sắc?',
        options: {
          A: 'Tính dân tộc',
          B: 'Tính nhân dân',
          C: 'Bản chất giai cấp công nhân',
          D: 'Tính thời đại',
        },
        correctOption: 'C',
        explanation:
          'Bản chất giai cấp công nhân giữ vị trí cốt lõi, là hạt nhân chính trị sâu sắc của Nhà nước ta.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Xét phạm vi tác động của quyền lực Nhà nước ở tầm vĩ mô, Nhà nước Cộng hòa xã hội chủ nghĩa Việt Nam có hai chức năng cơ bản nào?',
        options: {
          A: 'Chức năng lập pháp và chức năng hành pháp',
          B: 'Chức năng đối nội và chức năng đối ngoại',
          C: 'Chức năng quản lý kinh tế và chức năng bảo vệ môi trường',
          D: 'Chức năng giáo dục và chức năng quốc phòng',
        },
        correctOption: 'B',
        explanation:
          'Xét ở tầm vĩ mô, Nhà nước ta có hai chức năng cơ bản là chức năng đối nội và chức năng đối ngoại.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nhà nước Cộng hòa xã hội chủ nghĩa Việt Nam triển khai hoạt động đối ngoại đồng bộ, toàn diện, hiệu quả trên 3 trụ cột nào?',
        options: {
          A: 'Đối ngoại Đảng, ngoại giao Nhà nước, đối ngoại nhân dân',
          B: 'Đối ngoại kinh tế, đối ngoại văn hóa, đối ngoại giáo dục',
          C: 'Đối ngoại song phương, đối ngoại đa phương, đối ngoại khu vực',
          D: 'Đối ngoại quốc phòng, đối ngoại công an, đối ngoại địa phương',
        },
        correctOption: 'A',
        explanation:
          'Ba trụ cột đối ngoại là: Đối ngoại Đảng, ngoại giao Nhà nước và đối ngoại nhân dân.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong Nhà nước pháp quyền XHCN Việt Nam, quyền lực Nhà nước được tổ chức theo nguyên tắc nào?',
        options: {
          A: 'Phân chia quyền lực tách biệt hoàn toàn giữa các cơ quan',
          B: 'Quyền lực Nhà nước là thống nhất, có sự phân công, phối hợp và kiểm soát chặt chẽ giữa các cơ quan Nhà nước trong việc thực hiện các quyền lập pháp, hành pháp và tư pháp',
          C: 'Tập trung toàn bộ quyền lập pháp, hành pháp, tư pháp vào Chính phủ',
          D: 'Trao toàn bộ quyền lực nhà nước cho chính quyền địa phương',
        },
        correctOption: 'B',
        explanation:
          'Quyền lực Nhà nước là thống nhất, có sự phân công, phối hợp và kiểm soát chặt chẽ giữa các cơ quan lập pháp, hành pháp và tư pháp.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Theo Hiến pháp năm 2013, cơ quan nào là cơ quan đại biểu dân cử cao nhất của nhân dân, cơ quan quyền lực Nhà nước cao nhất của nước Cộng hòa XHCN Việt Nam?',
        options: {
          A: 'Chính phủ',
          B: 'Quốc hội',
          C: 'Chủ tịch nước',
          D: 'Tòa án nhân dân tối cao',
        },
        correctOption: 'B',
        explanation:
          'Quốc hội là cơ quan đại biểu cao nhất của nhân dân, cơ quan quyền lực Nhà nước cao nhất.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nhiệm kỳ của mỗi khóa Quốc hội là bao lâu và Quốc hội họp công khai mỗi năm mấy kỳ?',
        options: {
          A: 'Nhiệm kỳ 4 năm, mỗi năm họp 1 kỳ',
          B: 'Nhiệm kỳ 5 năm, mỗi năm họp 2 kỳ',
          C: 'Nhiệm kỳ 5 năm, mỗi năm họp 4 kỳ',
          D: 'Nhiệm kỳ 6 năm, mỗi năm họp 2 kỳ',
        },
        correctOption: 'B',
        explanation: 'Mỗi khóa Quốc hội có nhiệm kỳ 5 năm và họp công khai mỗi năm 2 kỳ.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Cơ cấu tổ chức của Chính phủ nước Cộng hòa xã hội chủ nghĩa Việt Nam hiện nay gồm bao nhiêu bộ, cơ quan ngang bộ và cơ quan trực thuộc Chính phủ?',
        options: {
          A: '18 bộ, 4 cơ quan ngang bộ và 8 cơ quan trực thuộc Chính phủ',
          B: '14 bộ, 3 cơ quan ngang bộ và 8 cơ quan trực thuộc Chính phủ',
          C: '15 bộ, 4 cơ quan ngang bộ và 6 cơ quan trực thuộc Chính phủ',
          D: '12 bộ, 3 cơ quan ngang bộ và 10 cơ quan trực thuộc Chính phủ',
        },
        correctOption: 'B',
        explanation:
          'Cơ cấu Chính phủ hiện nay gồm 14 bộ, 3 cơ quan ngang bộ và 8 cơ quan trực thuộc Chính phủ.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Trong bộ máy Nhà nước ta, cơ quan nào thực hành quyền công tố, kiểm sát hoạt động tư pháp?',
        options: {
          A: 'Tòa án nhân dân',
          B: 'Viện kiểm sát nhân dân',
          C: 'Kiểm toán nhà nước',
          D: 'Bộ Tư pháp',
        },
        correctOption: 'B',
        explanation:
          'Viện kiểm sát nhân dân thực hành quyền công tố và kiểm sát hoạt động tư pháp.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Cơ quan nào do Quốc hội thành lập, hoạt động độc lập và chỉ tuân theo pháp luật, thực hiện kiểm toán việc quản lý, sử dụng tài chính, tài sản công?',
        options: {
          A: 'Thanh tra Chính phủ',
          B: 'Bộ Tài chính',
          C: 'Kiểm toán nhà nước',
          D: 'Hội đồng bầu cử quốc gia',
        },
        correctOption: 'C',
        explanation:
          'Kiểm toán nhà nước do Quốc hội thành lập, hoạt động độc lập và chỉ tuân theo pháp luật.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Mô hình Nhà nước pháp quyền XHCN Việt Nam vận hành theo cơ chế tổng quát nào?',
        options: {
          A: '“Đảng lãnh đạo, Nhà nước quản lý, nhân dân làm chủ”',
          B: '“Nhà nước lãnh đạo, Đảng quản lý, nhân dân giám sát”',
          C: '“Chính phủ quyết định, Quốc hội chấp hành”',
          D: '“Địa phương tự quyết, Trung ương hỗ trợ”',
        },
        correctOption: 'A',
        explanation:
          'Cơ chế vận hành tổng quát là “Đảng lãnh đạo, Nhà nước quản lý, nhân dân làm chủ”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong phương hướng xây dựng và hoàn thiện chính quyền địa phương 2 cấp hiện nay, việc đẩy mạnh phân cấp, phân quyền thực hiện theo phương châm nào?',
        options: {
          A: '“Trung ương quyết, địa phương làm”',
          B: '“Địa phương quyết, địa phương làm, địa phương chịu trách nhiệm”',
          C: '“Cấp trên làm thay cấp dưới”',
          D: '“Tập trung toàn bộ thẩm quyền về các bộ, ngành”',
        },
        correctOption: 'B',
        explanation:
          'Phân cấp, phân quyền thực hiện theo phương châm “Địa phương quyết, địa phương làm, địa phương chịu trách nhiệm”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nghị quyết Đại hội XIV của Đảng xác định lấy yếu tố nào làm thước đo và mục tiêu phấn đấu của mọi chủ trương, chính sách của Đảng và Nhà nước?',
        options: {
          A: 'Tốc độ tăng trưởng xuất khẩu hằng năm',
          B: 'Việc tôn trọng, bảo đảm, bảo vệ quyền con người, quyền công dân, hạnh phúc và sự hài lòng của nhân dân',
          C: 'Số lượng văn bản pháp luật được ban hành mỗi năm',
          D: 'Quy mô trụ sở cơ quan hành chính các cấp',
        },
        correctOption: 'B',
        explanation:
          'Lấy việc tôn trọng, bảo đảm, bảo vệ quyền con người, quyền công dân, hạnh phúc và sự hài lòng của nhân dân làm thước đo và mục tiêu phấn đấu.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong trách nhiệm xây dựng và hoàn thiện Nhà nước pháp quyền XHCN Việt Nam, hạ sĩ quan – binh sĩ cần thực hiện Quy chế dân chủ cơ sở gắn với yêu cầu nào?',
        options: {
          A: 'Thực hiện dân chủ không cần gắn với kỷ luật',
          B: 'Thực hiện dân chủ đi đôi với tăng cường kỷ luật, chấp hành nghiêm pháp luật Nhà nước, kỷ luật quân đội, mệnh lệnh người chỉ huy; kiên quyết đấu tranh ngăn ngừa tham nhũng, lãng phí, tiêu cực',
          C: 'Chỉ thực hiện dân chủ trong phạm vi cá nhân, không tham gia đóng góp cho đơn vị',
          D: 'Chỉ tuyên truyền pháp luật cho người thân sau khi xuất ngũ',
        },
        correctOption: 'B',
        explanation:
          'Thực hiện dân chủ cơ sở phải đi đôi với tăng cường kỷ luật, chấp hành nghiêm pháp luật Nhà nước, kỷ luật quân đội, mệnh lệnh chỉ huy và kiên quyết chống tham nhũng, lãng phí, tiêu cực.',
        difficulty: 'Cơ bản',
      },
    ],
  },
  {
    title: 'Bài 7: Quan điểm, chính sách dân tộc, tôn giáo của Đảng và Nhà nước ta hiện nay',
    sortOrder: 3,
    content: `• Việt Nam là quốc gia thống nhất gồm 54 dân tộc (53 dân tộc thiểu số chiếm 14,7% dân số; đông nhất là dân tộc Tày 1,85 triệu người, ít nhất là Ơ Đu 428 người), cư trú xen kẽ nhau; miền núi chiếm 3/4 diện tích tự nhiên cả nước.
• Điều 5 Hiến pháp năm 2013 khẳng định các dân tộc bình đẳng, đoàn kết, tôn trọng và giúp nhau cùng phát triển; vấn đề dân tộc là vấn đề chiến lược cơ bản, lâu dài, đồng thời cấp bách hiện nay.
• Hiện nay Việt Nam có 43 tổ chức thuộc 16 tôn giáo được Nhà nước công nhận, hành đạo theo phương châm “tốt đời, đẹp đạo”, đồng hành cùng dân tộc; Việt Nam đã 4 lần tổ chức thành công Đại lễ Vesak (2008, 2014, 2019, 2025).
• Nội dung cốt lõi của công tác tôn giáo là công tác vận động quần chúng; Luật Tín ngưỡng, tôn giáo năm 2016 điều chỉnh lĩnh vực này.
• Nghiêm cấm mọi hoạt động truyền giáo trong quân đội; quân nhân phải tôn trọng phong tục, tín ngưỡng của đồng bào nơi đóng quân.`,
    questions: [
      {
        content:
          'Việt Nam là quốc gia dân tộc thống nhất gồm bao nhiêu dân tộc và tỷ lệ dân số các dân tộc thiểu số chiếm khoảng bao nhiêu phần trăm?',
        options: {
          A: '54 dân tộc (53 dân tộc thiểu số chiếm 14,7% dân số cả nước)',
          B: '54 dân tộc (53 dân tộc thiểu số chiếm 25% dân số cả nước)',
          C: '52 dân tộc (51 dân tộc thiểu số chiếm 10% dân số cả nước)',
          D: '56 dân tộc (55 dân tộc thiểu số chiếm 18% dân số cả nước)',
        },
        correctOption: 'A',
        explanation:
          'Việt Nam có 54 dân tộc, trong đó 53 dân tộc thiểu số chiếm 14,7% dân số cả nước.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong 53 dân tộc thiểu số ở nước ta (theo số liệu Tổng điều tra dân số năm 2019), dân tộc nào có dân số đông nhất và dân tộc nào có dân số thấp nhất?',
        options: {
          A: 'Đông nhất là dân tộc Thái; thấp nhất là dân tộc Si La',
          B: 'Đông nhất là dân tộc Tày (1,85 triệu người); thấp nhất là dân tộc Ơ Đu (428 người)',
          C: 'Đông nhất là dân tộc Mường; thấp nhất là dân tộc Brâu',
          D: 'Đông nhất là dân tộc Khơ Me; thấp nhất là dân tộc Rơ Măm',
        },
        correctOption: 'B',
        explanation:
          'Theo Tổng điều tra dân số 2019, dân tộc thiểu số đông nhất là Tày (1,85 triệu người) và thấp nhất là Ơ Đu (428 người).',
        difficulty: 'Trung bình',
      },
      {
        content: 'Đặc điểm cư trú cơ bản của các dân tộc ở Việt Nam là gì?',
        options: {
          A: 'Mỗi dân tộc có vùng lãnh thổ và chế độ xã hội riêng biệt',
          B: 'Các dân tộc có quy mô dân số khác nhau, cư trú xen kẽ nhau, không có sự phân chia lãnh thổ và chế độ xã hội riêng',
          C: 'Các dân tộc thiểu số chỉ cư trú tập trung tại vùng Tây Nguyên',
          D: 'Không có sự giao lưu văn hóa giữa các dân tộc',
        },
        correctOption: 'B',
        explanation:
          'Các dân tộc Việt Nam có quy mô dân số khác nhau, cư trú xen kẽ nhau, không có sự phân chia lãnh thổ và chế độ xã hội riêng.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Miền núi – nơi sinh sống lâu đời của phần lớn các dân tộc thiểu số – chiếm tỷ lệ bao nhiêu diện tích tự nhiên của cả nước?',
        options: {
          A: '1/2 diện tích tự nhiên',
          B: '2/3 diện tích tự nhiên',
          C: '3/4 diện tích tự nhiên',
          D: '1/3 diện tích tự nhiên',
        },
        correctOption: 'C',
        explanation: 'Miền núi chiếm 3/4 diện tích tự nhiên của cả nước.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Quyền bình đẳng, đoàn kết, tôn trọng và giúp nhau cùng phát triển giữa các dân tộc được khẳng định tại điều nào của Hiến pháp năm 2013?',
        options: {
          A: 'Điều 2, Hiến pháp năm 2013',
          B: 'Điều 5, Hiến pháp năm 2013',
          C: 'Điều 14, Hiến pháp năm 2013',
          D: 'Điều 24, Hiến pháp năm 2013',
        },
        correctOption: 'B',
        explanation:
          'Điều 5 Hiến pháp năm 2013 khẳng định các dân tộc bình đẳng, đoàn kết, tôn trọng và giúp nhau cùng phát triển.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Quyết định số 1719/QĐ-TTg ngày 14/10/2021 của Thủ tướng Chính phủ phê duyệt chương trình lớn nào?',
        options: {
          A: 'Chương trình mục tiêu quốc gia phát triển kinh tế – xã hội vùng đồng bào dân tộc thiểu số và miền núi giai đoạn 2021 – 2030',
          B: 'Chương trình phát triển công nghiệp quốc phòng đến năm 2030',
          C: 'Chương trình cải cách hành chính nhà nước giai đoạn 2021 – 2030',
          D: 'Chương trình chuyển đổi số quốc gia',
        },
        correctOption: 'A',
        explanation:
          'Quyết định số 1719/QĐ-TTg phê duyệt Chương trình mục tiêu quốc gia phát triển KT–XH vùng đồng bào dân tộc thiểu số và miền núi giai đoạn 2021 – 2030.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Theo quan điểm của Đảng ta, vấn đề dân tộc và đoàn kết dân tộc có vị trí như thế nào trong cách mạng Việt Nam?',
        options: {
          A: 'Là vấn đề mang tính thời điểm trước mắt',
          B: 'Là vấn đề chiến lược cơ bản, lâu dài, đồng thời cũng là vấn đề cấp bách hiện nay của cách mạng Việt Nam',
          C: 'Là nhiệm vụ riêng của các tỉnh miền núi phía Bắc và Tây Nguyên',
          D: 'Là nhiệm vụ riêng của Ủy ban Dân tộc',
        },
        correctOption: 'B',
        explanation:
          'Vấn đề dân tộc và đoàn kết dân tộc là vấn đề chiến lược cơ bản, lâu dài, đồng thời là vấn đề cấp bách hiện nay.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Hiện nay, Việt Nam có bao nhiêu tổ chức thuộc bao nhiêu tôn giáo được Nhà nước công nhận và cấp đăng ký hoạt động?',
        options: {
          A: '36 tổ chức thuộc 14 tôn giáo',
          B: '43 tổ chức thuộc 16 tôn giáo',
          C: '45 tổ chức thuộc 18 tôn giáo',
          D: '40 tổ chức thuộc 15 tôn giáo',
        },
        correctOption: 'B',
        explanation:
          'Hiện nay Việt Nam có 43 tổ chức thuộc 16 tôn giáo được Nhà nước công nhận và cấp đăng ký hoạt động.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Đường hướng hành đạo tốt đẹp của các tổ chức tôn giáo được Nhà nước công nhận ở Việt Nam hiện nay là gì?',
        options: {
          A: 'Hành đạo trong khuôn khổ Hiến pháp, pháp luật, sống “tốt đời, đẹp đạo”, gắn bó đồng hành cùng dân tộc',
          B: 'Tách rời hoàn toàn đời sống xã hội và pháp luật quốc gia',
          C: 'Chỉ hoạt động theo quy định của các tổ chức tôn giáo nước ngoài',
          D: 'Thành lập các tổ chức chính trị đối lập',
        },
        correctOption: 'A',
        explanation:
          'Các tổ chức tôn giáo hành đạo trong khuôn khổ Hiến pháp, pháp luật, sống “tốt đời, đẹp đạo”, gắn bó đồng hành cùng dân tộc.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Tính đến năm 2025, Việt Nam đã đăng cai tổ chức thành công Đại lễ Phật đản Liên hợp quốc (Vesak) bao nhiêu lần?',
        options: {
          A: '2 lần (2008, 2014)',
          B: '3 lần (2008, 2014, 2019)',
          C: '4 lần (2008, 2014, 2019, 2025)',
          D: '5 lần',
        },
        correctOption: 'C',
        explanation:
          'Tính đến năm 2025, Việt Nam đã đăng cai tổ chức thành công Đại lễ Vesak 4 lần (2008, 2014, 2019, 2025).',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Theo quan điểm của Đảng và Nhà nước ta, tín ngưỡng, tôn giáo được nhìn nhận như thế nào trong quá trình xây dựng chủ nghĩa xã hội?',
        options: {
          A: 'Sẽ nhanh chóng xóa bỏ bằng mệnh lệnh hành chính',
          B: 'Là nhu cầu tinh thần của một bộ phận nhân dân, đang và sẽ tồn tại cùng dân tộc trong quá trình xây dựng chủ nghĩa xã hội ở nước ta',
          C: 'Chỉ tồn tại ở khu vực nông thôn, miền núi',
          D: 'Không liên quan đến khối đại đoàn kết toàn dân tộc',
        },
        correctOption: 'B',
        explanation:
          'Tín ngưỡng, tôn giáo là nhu cầu tinh thần của một bộ phận nhân dân, đang và sẽ tồn tại cùng dân tộc trong quá trình xây dựng CNXH.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nội dung cốt lõi của công tác tôn giáo theo quan điểm của Đảng và Nhà nước ta là gì?',
        options: {
          A: 'Công tác xử phạt hành chính',
          B: 'Công tác vận động quần chúng',
          C: 'Công tác kiểm tra cơ sở thờ tự',
          D: 'Công tác đối ngoại tôn giáo',
        },
        correctOption: 'B',
        explanation:
          'Nội dung cốt lõi của công tác tôn giáo là công tác vận động quần chúng.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Văn bản pháp luật chuyên ngành điều chỉnh hoạt động tín ngưỡng, tôn giáo ở nước ta hiện nay là luật nào?',
        options: {
          A: 'Luật Tín ngưỡng, tôn giáo năm 2016',
          B: 'Luật Tôn giáo năm 2010',
          C: 'Pháp lệnh Tín ngưỡng năm 2020',
          D: 'Luật Văn hóa và Tôn giáo năm 2018',
        },
        correctOption: 'A',
        explanation:
          'Luật Tín ngưỡng, tôn giáo năm 2016 là văn bản pháp luật chuyên ngành điều chỉnh lĩnh vực này.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Đối với hạ sĩ quan – binh sĩ có đạo trong thời gian phục vụ tại ngũ, quy định về hoạt động truyền giáo trong quân đội như thế nào?',
        options: {
          A: 'Được phép tổ chức truyền giáo cho đồng đội vào giờ nghỉ',
          B: 'Nghiêm cấm các hoạt động truyền giáo dưới bất kỳ hình thức nào trong quân đội',
          C: 'Được lập điểm nhóm sinh hoạt tôn giáo trong doanh trại',
          D: 'Được phép không chấp hành điều lệnh nếu trùng ngày lễ tôn giáo',
        },
        correctOption: 'B',
        explanation:
          'Nghiêm cấm các hoạt động truyền giáo dưới bất kỳ hình thức nào trong quân đội.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Khi đóng quân ở địa bàn có đồng bào dân tộc thiểu số và đồng bào có đạo, hạ sĩ quan – binh sĩ cần thực hiện thái độ ứng xử nào?',
        options: {
          A: 'Tìm hiểu phong tục, tập quán, tôn trọng tự do tín ngưỡng của nhân dân; không kỳ thị, mặc cảm, không xâm phạm đồ thờ cúng, nơi thờ tự của đồng bào',
          B: 'Hạn chế tiếp xúc với nhân dân để tránh va chạm',
          C: 'Chê bai các phong tục tập quán khác biệt với quê hương mình',
          D: 'Tự ý tham gia vào các hội, nhóm tôn giáo chưa được cấp phép tại địa phương',
        },
        correctOption: 'A',
        explanation:
          'Quân nhân cần tìm hiểu phong tục tập quán, tôn trọng tự do tín ngưỡng, không kỳ thị và không xâm phạm đồ thờ cúng, nơi thờ tự của đồng bào.',
        difficulty: 'Cơ bản',
      },
    ],
  },
  {
    title: 'Bài 8: Đường lối, chính sách đối ngoại của Đảng và Nhà nước ta hiện nay',
    sortOrder: 4,
    content: `• Việt Nam đã thiết lập quan hệ ngoại giao với 194 quốc gia và vùng lãnh thổ; quan hệ kinh tế – thương mại – đầu tư với 224 thị trường (nhóm 32 nền kinh tế lớn nhất và top 20 thương mại, thu hút FDI); 02 nhiệm kỳ Ủy viên không thường trực HĐBA LHQ (2008–2009, 2020–2021); cử hơn 1.300 lượt sĩ quan tham gia GGHB LHQ (đến 10/2025).
• Mục tiêu tối thượng: Bảo đảm cao nhất lợi ích quốc gia – dân tộc trên cơ sở luật pháp quốc tế và Hiến chương LHQ.
• Đường lối đối ngoại nhất quán: Độc lập, tự chủ, tự cường, hòa bình, hữu nghị, hợp tác và phát triển, đa phương hóa, đa dạng hóa; tăng cường QP-AN và đẩy mạnh đối ngoại, hội nhập quốc tế là nhiệm vụ “trọng yếu, thường xuyên”.
• Ưu tiên hàng đầu các nước láng giềng; đối ngoại đa phương chuyển từ “tham gia” sang “dẫn dắt, định hình” luật chơi; đối ngoại quốc phòng theo phương châm “Tích cực, chủ động, chắc chắn, linh hoạt, hiệu quả”.`,
    questions: [
      {
        content:
          'Việt Nam hiện nay đã thiết lập quan hệ ngoại giao với bao nhiêu quốc gia và vùng lãnh thổ trên thế giới?',
        options: {
          A: '189 quốc gia và vùng lãnh thổ',
          B: '194 quốc gia và vùng lãnh thổ',
          C: '198 quốc gia và vùng lãnh thổ',
          D: '175 quốc gia và vùng lãnh thổ',
        },
        correctOption: 'B',
        explanation:
          'Việt Nam hiện đã thiết lập quan hệ ngoại giao với 194 quốc gia và vùng lãnh thổ.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Đến tháng 10/2025, Việt Nam đã cử bao nhiêu lượt sĩ quan quân đội, công an tham gia hoạt động gìn giữ hòa bình của Liên hợp quốc?',
        options: {
          A: 'Hơn 500 lượt',
          B: 'Hơn 800 lượt',
          C: 'Hơn 1.300 lượt',
          D: 'Hơn 2.500 lượt',
        },
        correctOption: 'C',
        explanation:
          'Đến tháng 10/2025, Việt Nam đã cử hơn 1.300 lượt sĩ quan quân đội, công an tham gia hoạt động gìn giữ hòa bình Liên hợp quốc.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Việt Nam đã đảm nhiệm vai trò Ủy viên không thường trực Hội đồng Bảo an Liên hợp quốc bao nhiêu nhiệm kỳ?',
        options: {
          A: '01 nhiệm kỳ (2020 – 2021)',
          B: '02 nhiệm kỳ (2008 – 2009 và 2020 – 2021)',
          C: '03 nhiệm kỳ',
          D: 'Chưa từng đảm nhiệm',
        },
        correctOption: 'B',
        explanation:
          'Việt Nam đã 02 lần đảm nhiệm Ủy viên không thường trực HĐBA LHQ các nhiệm kỳ 2008 – 2009 và 2020 – 2021.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Về thành tựu hội nhập kinh tế quốc tế, hiện nay Việt Nam có quan hệ kinh tế, thương mại, đầu tư với bao nhiêu thị trường và nằm trong nhóm bao nhiêu nền kinh tế lớn nhất thế giới?',
        options: {
          A: '180 thị trường; nhóm 40 nền kinh tế lớn nhất',
          B: '224 thị trường; nhóm 32 nền kinh tế lớn nhất thế giới và 20 nền kinh tế hàng đầu về thương mại, thu hút FDI',
          C: '150 thị trường; nhóm 50 nền kinh tế lớn nhất',
          D: '200 thị trường; nhóm 10 nền kinh tế lớn nhất',
        },
        correctOption: 'B',
        explanation:
          'Việt Nam có quan hệ với 224 thị trường, nằm trong nhóm 32 nền kinh tế lớn nhất thế giới và 20 nền kinh tế hàng đầu về thương mại, thu hút FDI.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Quan điểm nhất quán của Đảng và Nhà nước ta đối với cộng đồng người Việt Nam ở nước ngoài là gì?',
        options: {
          A: 'Là bộ phận tách rời, chỉ hợp tác về mặt kinh tế',
          B: 'Là một bộ phận không tách rời của cộng đồng dân tộc Việt Nam',
          C: 'Chỉ hỗ trợ những người còn giữ hộ chiếu Việt Nam',
          D: 'Không thuộc phạm vi công tác đối ngoại của Nhà nước',
        },
        correctOption: 'B',
        explanation:
          'Cộng đồng người Việt Nam ở nước ngoài là một bộ phận không tách rời của cộng đồng dân tộc Việt Nam.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Mục tiêu tối thượng của công tác đối ngoại được Văn kiện Đại hội lần thứ XIV của Đảng khẳng định là gì?',
        options: {
          A: 'Bảo đảm cao nhất lợi ích quốc gia – dân tộc trên cơ sở các nguyên tắc cơ bản của luật pháp quốc tế và Hiến chương Liên hợp quốc, hợp tác, bình đẳng, cùng có lợi',
          B: 'Chỉ tập trung thu hút vốn đầu tư trực tiếp nước ngoài',
          C: 'Liên minh chặt chẽ với một khối quân sự duy nhất',
          D: 'Mở rộng tối đa số lượng cơ quan đại diện ngoại giao',
        },
        correctOption: 'A',
        explanation:
          'Mục tiêu tối thượng là bảo đảm cao nhất lợi ích quốc gia – dân tộc trên cơ sở luật pháp quốc tế, Hiến chương LHQ, hợp tác bình đẳng, cùng có lợi.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong quan điểm chỉ đạo công tác đối ngoại (Đại hội XIV), vai trò của việc tăng cường quốc phòng, an ninh và đẩy mạnh đối ngoại, hội nhập quốc tế được xác định ở tầm mức nào?',
        options: {
          A: 'Nhiệm vụ bổ trợ',
          B: 'Nhiệm vụ trọng yếu, thường xuyên',
          C: 'Nhiệm vụ ngắn hạn',
          D: 'Nhiệm vụ mang tính tình thế',
        },
        correctOption: 'B',
        explanation:
          'Tăng cường quốc phòng, an ninh và đẩy mạnh đối ngoại, hội nhập quốc tế là nhiệm vụ trọng yếu, thường xuyên.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Đường lối đối ngoại nhất quán của Đảng và Nhà nước ta hiện nay là gì?',
        options: {
          A: 'Độc lập, tự chủ, tự cường, hòa bình, hữu nghị, hợp tác và phát triển, đa phương hóa, đa dạng hóa quan hệ đối ngoại',
          B: 'Khép kín, tự cung tự cấp, hạn chế hội nhập quốc tế',
          C: 'Chỉ ưu tiên quan hệ với các nước có cùng chế độ chính trị',
          D: 'Liên kết quân sự để đối phó với các nước khác',
        },
        correctOption: 'A',
        explanation:
          'Đường lối đối ngoại nhất quán là độc lập, tự chủ, tự cường, hòa bình, hữu nghị, hợp tác và phát triển, đa phương hóa, đa dạng hóa.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong các nguyên tắc, phương châm chỉ đạo đối ngoại, phương châm “Dĩ bất biến ứng vạn biến” thể hiện tinh thần gì?',
        options: {
          A: 'Thay đổi mục tiêu chiến lược tùy theo yêu cầu của đối tác',
          B: 'Kiên định về nguyên tắc, mục tiêu chiến lược; linh hoạt về sách lược; tích cực, chủ động, không để bị động, bất ngờ, cô lập, lệ thuộc, đối đầu',
          C: 'Cứng nhắc trong mọi tình huống ngoại giao',
          D: 'Nhượng bộ nguyên tắc để đổi lấy lợi ích kinh tế trước mắt',
        },
        correctOption: 'B',
        explanation:
          '“Dĩ bất biến ứng vạn biến” là kiên định nguyên tắc, mục tiêu chiến lược; linh hoạt sách lược; tích cực, chủ động, không bị động, bất ngờ.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong phát triển quan hệ đối ngoại với các nước hiện nay, Việt Nam xác định ưu tiên hàng đầu quan hệ với nhóm nước nào?',
        options: {
          A: 'Các nước láng giềng, củng cố vành đai an ninh và phát triển liền kề',
          B: 'Các nước châu Mỹ Latinh',
          C: 'Các nước châu Phi',
          D: 'Các đảo quốc Thái Bình Dương',
        },
        correctOption: 'A',
        explanation:
          'Việt Nam ưu tiên hàng đầu quan hệ với các nước láng giềng nhằm củng cố vành đai an ninh và phát triển liền kề.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trong nâng tầm đối ngoại đa phương, Đảng ta xác định chuyển mạnh tư duy theo hướng nào?',
        options: {
          A: 'Từ “dẫn dắt” sang “quan sát”',
          B: 'Từ “tham gia” sang “dẫn dắt, định hình” luật chơi',
          C: 'Từ “đa phương” về thuần túy “song phương”',
          D: 'Hạn chế đề xuất sáng kiến tại các diễn đàn quốc tế',
        },
        correctOption: 'B',
        explanation:
          'Chuyển mạnh tư duy đối ngoại đa phương từ “tham gia” sang “dẫn dắt, định hình” luật chơi.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Nghị quyết số 59-NQ/TW ngày 24/01/2025 của Bộ Chính trị ban hành về nội dung gì?',
        options: {
          A: '“Về hội nhập quốc tế trong tình hình mới”',
          B: '“Về chiến lược phát triển kinh tế biển”',
          C: '“Về công tác người Việt Nam ở nước ngoài”',
          D: '“Về cải cách tiền lương lực lượng vũ trang”',
        },
        correctOption: 'A',
        explanation:
          'Nghị quyết số 59-NQ/TW ngày 24/01/2025 của Bộ Chính trị là “Về hội nhập quốc tế trong tình hình mới”.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Nghị quyết số 2662-NQ/QUTW ngày 26/02/2024 của Quân ủy Trung ương đề cập trực tiếp đến lĩnh vực nào?',
        options: {
          A: '“Về hội nhập quốc tế và đối ngoại quốc phòng đến năm 2030 và những năm tiếp theo”',
          B: '“Về nâng cao chất lượng huấn luyện giai đoạn 2023 – 2030”',
          C: '“Về đổi mới công tác giáo dục chính trị”',
          D: '“Về xây dựng lực lượng dự bị động viên”',
        },
        correctOption: 'A',
        explanation:
          'Nghị quyết số 2662-NQ/QUTW ngày 26/02/2024 của Quân ủy Trung ương về hội nhập quốc tế và đối ngoại quốc phòng đến năm 2030 và những năm tiếp theo.',
        difficulty: 'Trung bình',
      },
      {
        content:
          'Phương châm thực hiện nhiệm vụ đối ngoại quốc phòng trong tình hình mới là gì?',
        options: {
          A: '“Tích cực, chủ động, chắc chắn, linh hoạt, hiệu quả”',
          B: '“Nhanh chóng, quyết liệt, toàn diện”',
          C: '“Kín đáo, thận trọng, hạn chế mở rộng”',
          D: '“Ưu tiên viện trợ, giảm hợp tác đào tạo”',
        },
        correctOption: 'A',
        explanation:
          'Phương châm đối ngoại quốc phòng trong tình hình mới là “Tích cực, chủ động, chắc chắn, linh hoạt, hiệu quả”.',
        difficulty: 'Cơ bản',
      },
      {
        content:
          'Trách nhiệm của hạ sĩ quan – binh sĩ trong thực hiện đường lối, chính sách đối ngoại của Đảng và Nhà nước là gì?',
        options: {
          A: 'Quán triệt sâu sắc đường lối đối ngoại, học tập nâng cao trình độ, rèn luyện bản lĩnh chính trị vững vàng, đặt lợi ích quốc gia – dân tộc lên trên hết, cảnh giác trước âm mưu “diễn biến hòa bình” và quảng bá hình ảnh tốt đẹp của đất nước, quân đội',
          B: 'Đối ngoại là việc riêng của Bộ Ngoại giao và Cục Đối ngoại, chiến sĩ không cần tìm hiểu',
          C: 'Chỉ cần học ngoại ngữ, không cần quan tâm đến quan điểm chính trị',
          D: 'Tự do phát ngôn về quan hệ quốc tế trên mạng xã hội theo cảm tính cá nhân',
        },
        correctOption: 'A',
        explanation:
          'Hạ sĩ quan – binh sĩ cần quán triệt đường lối đối ngoại, rèn luyện bản lĩnh chính trị, đặt lợi ích quốc gia – dân tộc lên trên hết, cảnh giác trước âm mưu chống phá và quảng bá hình ảnh tốt đẹp của đất nước, quân đội.',
        difficulty: 'Cơ bản',
      },
    ],
  },
];
