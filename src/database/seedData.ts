import type { OptionLabel } from '../types/domain';

export interface SeedCategory {
  name: string;
  description: string;
  sortOrder: number;
  lessons: Array<{
    title: string;
    content: string;
    sortOrder: number;
    questions: Array<{
      content: string;
      options: Record<OptionLabel, string>;
      correctOption: OptionLabel;
      explanation: string;
      difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
    }>;
  }>;
}

export const SAMPLE_POLITICAL_DATA: SeedCategory[] = [
  {
    name: 'Nhận thức về Đảng, Tổ quốc và Quân đội',
    description:
      'Những vấn đề cơ bản về bản chất giai cấp công nhân, truyền thống vẻ vang của Quân đội nhân dân Việt Nam và nhiệm vụ bảo vệ Tổ quốc trong tình hình mới.',
    sortOrder: 1,
    lessons: [
      {
        title: 'Bài 1: Bản chất, truyền thống Quân đội nhân dân Việt Nam',
        sortOrder: 1,
        content: `1. Sự lãnh đạo tuyệt đối, trực tiếp về mọi mặt của Đảng Cộng sản Việt Nam đối với Quân đội nhân dân Việt Nam là nguyên tắc bất di bất dịch, nhân tố quyết định sự trưởng thành và chiến thắng của Quân đội ta.

2. Quân đội nhân dân Việt Nam mang bản chất giai cấp công nhân, đồng thời có tính nhân dân và tính dân tộc sâu sắc. Từ nhân dân mà ra, vì nhân dân mà chiến đấu.

3. Lời dạy của Chủ tịch Hồ Chí Minh đối với Quân đội: "Quân đội ta trung với Đảng, hiếu với dân, sẵn sàng chiến đấu hy sinh vì độc lập, tự do của Tổ quốc, vì chủ nghĩa xã hội. Nhiệm vụ nào cũng hoàn thành, khó khăn nào cũng vượt qua, kẻ thù nào cũng đánh thắng."

4. Chức năng cơ bản của Quân đội nhân dân Việt Nam gồm 3 chức năng: Đội quân chiến đấu, Đội quân công tác và Đội quân lao động sản xuất.`,
        questions: [
          {
            content:
              'Nguyên tắc cơ bản, bất di bất dịch trong xây dựng Quân đội nhân dân Việt Nam về chính trị là gì?',
            options: {
              A: 'Đảng Cộng sản Việt Nam lãnh đạo tuyệt đối, trực tiếp về mọi mặt đối với Quân đội',
              B: 'Quân đội tự chủ hoàn toàn về công tác tổ chức cán bộ',
              C: 'Thực hiện cơ chế lãnh đạo gián tiếp thông qua các tổ chức xã hội',
              D: 'Chỉ tập trung huấn luyện kỹ thuật chiến đấu, tách rời công tác chính trị',
            },
            correctOption: 'A',
            explanation:
              'Đảng Cộng sản Việt Nam lãnh đạo tuyệt đối, trực tiếp về mọi mặt đối với Quân đội là nguyên tắc hiến định và là nhân tố quyết định bản chất cách mạng, sức mạnh chiến đấu của Quân đội nhân dân Việt Nam.',
            difficulty: 'Cơ bản',
          },
          {
            content: 'Quân đội nhân dân Việt Nam có mấy chức năng cơ bản?',
            options: {
              A: '2 chức năng',
              B: '3 chức năng',
              C: '4 chức năng',
              D: '5 chức năng',
            },
            correctOption: 'B',
            explanation:
              'Quân đội nhân dân Việt Nam có 3 chức năng cơ bản: Đội quân chiến đấu (chức năng cơ bản nhất), Đội quân công tác và Đội quân lao động sản xuất.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Ngày thành lập Quân đội nhân dân Việt Nam (tiền thân là Đội Việt Nam Tuyên truyền Giải phóng quân) là ngày nào?',
            options: {
              A: '19/8/1945',
              B: '02/9/1945',
              C: '22/12/1944',
              D: '07/5/1954',
            },
            correctOption: 'C',
            explanation:
              'Ngày 22/12/1944, tại khu rừng giữa hai tổng Hoàng Hoa Thám và Trần Hưng Đạo (Cao Bằng), Đội Việt Nam Tuyên truyền Giải phóng quân được thành lập theo chỉ thị của Lãnh tụ Hồ Chí Minh.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Trong câu khen ngợi của Chủ tịch Hồ Chí Minh: "Quân đội ta trung với Đảng, hiếu với dân...", cụm từ tiếp theo chính xác là gì?',
            options: {
              A: 'Quyết tâm bảo vệ biên cương của Tổ quốc',
              B: 'Sẵn sàng chiến đấu hy sinh vì độc lập, tự do của Tổ quốc, vì chủ nghĩa xã hội',
              C: 'Ra sức thi đua rèn đức luyện tài trong thời kỳ mới',
              D: 'Đoàn kết quân dân một ý chí, vượt mọi thử thách',
            },
            correctOption: 'B',
            explanation:
              'Lời khen bất hủ của Bác Hồ nhân kỷ niệm 20 năm thành lập QĐND Việt Nam (22/12/1964): "Quân đội ta trung với Đảng, hiếu với dân, sẵn sàng chiến đấu hy sinh vì độc lập, tự do của Tổ quốc, vì chủ nghĩa xã hội..."',
            difficulty: 'Trung bình',
          },
        ],
      },
      {
        title: 'Bài 2: Chiến lược bảo vệ Tổ quốc trong tình hình mới',
        sortOrder: 2,
        content: `1. Quan điểm chỉ đạo bảo vệ Tổ quốc: Kiên định mục tiêu độc lập dân tộc gắn liền với chủ nghĩa xã hội; giữ vững sự lãnh đạo của Đảng, quản lý thống nhất của Nhà nước.

2. Kết hợp chặt chẽ hai nhiệm vụ chiến lược: Xây dựng chủ nghĩa xã hội và Bảo vệ Tổ quốc Việt Nam xã hội chủ nghĩa.

3. Phương châm xử lý các tình huống quốc phòng - an ninh: "Giữ vững môi trường hòa bình, ổn định để phát triển đất nước", bảo vệ Tổ quốc "từ sớm, từ xa", kiên quyết, kiên trì đấu tranh bảo vệ vững chắc độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ.

4. Xây dựng nền quốc phòng toàn dân gắn với thế trận an ninh nhân dân vững chắc, đặc biệt coi trọng "thế trận lòng dân".`,
        questions: [
          {
            content:
              'Phương châm chủ động bảo vệ Tổ quốc trong tình hình mới được Đảng ta xác định là gì?',
            options: {
              A: 'Chỉ ứng phó khi có xung đột xảy ra trực tiếp',
              B: 'Chủ động bảo vệ Tổ quốc từ sớm, từ xa, giữ nước từ khi nước chưa nguy',
              C: 'Phụ thuộc hoàn toàn vào liên minh quân sự khu vực',
              D: 'Ưu tiên phát triển kinh tế, tạm gác nhiệm vụ quốc phòng',
            },
            correctOption: 'B',
            explanation:
              'Nghị quyết Trung ương về Chiến lược bảo vệ Tổ quốc trong tình hình mới khẳng định phương châm chủ động phòng ngừa, bảo vệ Tổ quốc từ sớm, từ xa, từ khi nước chưa nguy.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Trong xây dựng nền quốc phòng toàn dân, yếu tố nào được coi là nền tảng cốt lõi nhất?',
            options: {
              A: 'Trang bị vũ khí hiện đại đơn thuần',
              B: 'Thế trận lòng dân vững chắc',
              C: 'Hệ thống công trình phòng thủ biên giới',
              D: 'Ngân sách chi tiêu quốc phòng thường xuyên',
            },
            correctOption: 'B',
            explanation:
              '"Thế trận lòng dân" là nền tảng vững chắc nhất của nền quốc phòng toàn dân và an ninh nhân dân, tạo sức mạnh tổng hợp bảo vệ Tổ quốc.',
            difficulty: 'Trung bình',
          },
          {
            content:
              'Hai nhiệm vụ chiến lược xuyên suốt của cách mạng Việt Nam hiện nay là gì?',
            options: {
              A: 'Công nghiệp hóa và hiện đại hóa nông thôn',
              B: 'Xây dựng chủ nghĩa xã hội và bảo vệ Tổ quốc Việt Nam xã hội chủ nghĩa',
              C: 'Mở rộng đối ngoại và hội nhập kinh tế quốc tế',
              D: 'Đổi mới giáo dục và phát triển khoa học công nghệ',
            },
            correctOption: 'B',
            explanation:
              'Xây dựng chủ nghĩa xã hội và bảo vệ Tổ quốc Việt Nam xã hội chủ nghĩa là hai nhiệm vụ chiến lược có quan hệ biện chứng, gắn bó mật thiết với nhau.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Chính sách quốc phòng của Việt Nam nhất quán thực hiện nguyên tắc "Bốn không". Nội dung nào sau đây KHÔNG thuộc nguyên tắc này?',
            options: {
              A: 'Không tham gia liên minh quân sự',
              B: 'Không liên kết với nước này để chống nước kia',
              C: 'Không hiện đại hóa lực lượng vũ trang nhân dân',
              D: 'Không sử dụng vũ lực hoặc đe dọa sử dụng vũ lực trong quan hệ quốc tế',
            },
            correctOption: 'C',
            explanation:
              'Chính sách quốc phòng "4 không" gồm: không tham gia liên minh quân sự; không liên kết với nước này để chống nước kia; không cho nước ngoài đặt căn cứ quân sự hoặc sử dụng lãnh thổ chống nước khác; không sử dụng vũ lực hoặc đe dọa sử dụng vũ lực trong quan hệ quốc tế. Việt Nam vẫn xây dựng Quân đội cách mạng, chính quy, tinh nhuệ, hiện đại để tự vệ.',
            difficulty: 'Nâng cao',
          },
        ],
      },
    ],
  },
  {
    name: 'Điều lệnh quản lý bộ đội và Kỷ luật Quân đội',
    description:
      'Nắm vững quy định về lễ tiết tác phong quân nhân, chế độ sinh hoạt học tập công tác trong ngày, trong tuần và ý thức chấp hành kỷ luật tự giác, nghiêm minh.',
    sortOrder: 2,
    lessons: [
      {
        title: 'Bài 3: Lễ tiết tác phong quân nhân và xưng hô chào hỏi',
        sortOrder: 1,
        content: `1. Quân nhân khi gặp nhau phải chào theo điều lệnh: Cấp dưới chào cấp trên trước, người được chào phải chào đáp lễ; cùng cấp thì người nhìn thấy trước chào trước.

2. Cách xưng hô trong Quân đội: Dùng từ "Đồng chí" trước cấp bậc, chức vụ hoặc họ tên; khi báo cáo cấp trên xưng "Tôi" và gọi cấp trên là "Thủ trưởng" hoặc "Đồng chí" kèm chức vụ/cấp bậc.

3. Tác phong quân nhân: Trang phục chỉnh tề, đúng quy định, đầu tóc gọn gàng, đi đứng chững chạc, nói năng ngắn gọn, rõ ràng, trung thực, giữ gìn bí mật quân sự.

4. Khi làm nhiệm vụ trong đội hình hoặc đang điều khiển phương tiện cơ giới, người chỉ huy đại diện chào hoặc thực hiện theo quy định an toàn.`,
        questions: [
          {
            content:
              'Theo Điều lệnh quản lý bộ đội, khi hai quân nhân khác cấp bậc gặp nhau thì thực hiện chào hỏi như thế nào?',
            options: {
              A: 'Ai đi nhanh hơn thì chào trước',
              B: 'Cấp dưới phải chào cấp trên trước, cấp trên chào đáp lễ',
              C: 'Chỉ cần gật đầu chào khi đang mặc quân phục dã chiến',
              D: 'Cấp trên luôn chào cấp dưới trước để nêu gương',
            },
            correctOption: 'B',
            explanation:
              'Theo Điều lệnh quản lý bộ đội, cấp dưới phải chào cấp trên trước và cấp trên có trách nhiệm chào đáp lễ thể hiện sự tôn trọng và kỷ luật quân đội.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Trong giao tiếp công tác hằng ngày của quân nhân, cách xưng hô chuẩn mực theo điều lệnh là gì?',
            options: {
              A: 'Gọi nhau bằng "Anh/Em" trong mọi cuộc họp chính thức',
              B: 'Dùng từ "Đồng chí" kết hợp cấp bậc, chức vụ hoặc họ tên; báo cáo cấp trên xưng "Tôi"',
              C: 'Chỉ gọi tên riêng để tạo không khí thân mật',
              D: 'Dùng đại từ "Bạn" trong văn bản và báo cáo trực tiếp',
            },
            correctOption: 'B',
            explanation:
              'Quân nhân xưng hô với nhau bằng "Đồng chí" (có thể kèm cấp bậc, chức vụ, họ tên). Khi báo cáo cấp trên xưng "Tôi" và gọi "Thủ trưởng" hoặc "Đồng chí" kèm chức vụ.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Quân nhân KHÔNG thực hiện động tác đưa tay chào trong trường hợp nào sau đây?',
            options: {
              A: 'Khi đang đứng gác và mang súng theo quy định bồng súng/vác súng',
              B: 'Khi đang đi bộ trong doanh trại gặp chỉ huy đơn vị',
              C: 'Khi vào báo cáo trong phòng làm việc của Thủ trưởng',
              D: 'Khi dự lễ chào cờ tại sân vận động đơn vị',
            },
            correctOption: 'A',
            explanation:
              'Khi đang mang súng ở tư thế bồng súng hoặc vác súng, hoặc đang trực tiếp điều khiển phương tiện giao thông, quân nhân thực hiện động tác nhìn về phía người được chào hoặc chào bằng ánh mắt/lời nói theo đúng quy định điều lệnh.',
            difficulty: 'Trung bình',
          },
          {
            content:
              'Một trong những chuẩn mực cốt lõi về tác phong người quân nhân cách mạng là gì?',
            options: {
              A: 'Tự do phát ngôn về thông tin nội bộ đơn vị trên mạng xã hội',
              B: 'Nói đi đôi với làm, trung thực, khẩn trương, chính xác và giữ nghiêm bí mật quân sự',
              C: 'Làm việc theo cảm hứng cá nhân, không cần báo cáo tiến độ',
              D: 'Chỉ mặc quân phục chỉnh tề khi có đoàn kiểm tra cấp trên',
            },
            correctOption: 'B',
            explanation:
              'Tác phong quân nhân chính quy đòi hỏi nói đi đôi với làm, trung thực, khẩn trương, chính xác, chấp hành nghiêm quy định bảo mật và lễ tiết mọi lúc mọi nơi.',
            difficulty: 'Cơ bản',
          },
        ],
      },
      {
        title: 'Bài 4: Chế độ trong ngày, trong tuần và giữ gìn kỷ luật',
        sortOrder: 2,
        content: `1. Chế độ trong ngày của đơn vị bộ đội gồm 11 chế độ cơ bản (từ treo quốc kỳ, thức dậy, thể dục sáng, kiểm tra sáng, học tập, ăn uống, bảo quản vũ khí trang bị, thể thao tăng gia, đọc báo nghe tin, điểm danh điểm quân số đến ngủ nghỉ).

2. Chế độ trong tuần gồm 3 chế độ: Chào cờ duyệt đội ngũ (thứ Hai), Thông báo chính trị và Ngày kỹ thuật/Tổng vệ sinh doanh trại.

3. Kỷ luật quân đội là "kỷ luật tự giác, nghiêm minh", là sức mạnh của Quân đội. Mọi quân nhân đều bình đẳng trước pháp luật Nhà nước và kỷ luật Quân đội.

4. Tuyệt đối chấp hành "10 lời thề danh dự của quân nhân" và "12 điều kỷ luật khi quan hệ với nhân dân".`,
        questions: [
          {
            content: 'Theo Điều lệnh quản lý bộ đội, có bao nhiêu chế độ trong ngày?',
            options: {
              A: '9 chế độ',
              B: '10 chế độ',
              C: '11 chế độ',
              D: '12 chế độ',
            },
            correctOption: 'C',
            explanation:
              'Điều lệnh quản lý bộ đội quy định 11 chế độ sinh hoạt, học tập, công tác trong ngày tại đơn vị cơ sở.',
            difficulty: 'Trung bình',
          },
          {
            content:
              'Bản chất đặc trưng của kỷ luật Quân đội nhân dân Việt Nam được xác định là gì?',
            options: {
              A: 'Kỷ luật cưỡng bức hành chính thuần túy',
              B: 'Kỷ luật tự giác, nghiêm minh',
              C: 'Kỷ luật linh hoạt tùy theo hoàn cảnh từng cá nhân',
              D: 'Kỷ luật chỉ áp dụng đối với hạ sĩ quan, binh sĩ',
            },
            correctOption: 'B',
            explanation:
              'Kỷ luật của Quân đội ta là kỷ luật tự giác trên cơ sở giác ngộ chính trị sâu sắc và nghiêm minh, thống nhất từ trên xuống dưới.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Trong lời thề danh dự của quân nhân Quân đội nhân dân Việt Nam có tất cả bao nhiêu lời thề?',
            options: {
              A: '5 lời thề',
              B: '8 lời thề',
              C: '10 lời thề',
              D: '12 lời thề',
            },
            correctOption: 'C',
            explanation:
              'Quân nhân Quân đội nhân dân Việt Nam tuyên thệ dưới Quân kỳ Quyết thắng với 10 lời thề danh dự của quân nhân.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Khi thực hiện nhiệm vụ đóng quân hoặc công tác tại địa phương, quân nhân phải chấp hành nghiêm văn bản quy định nào trong quan hệ với nhân dân?',
            options: {
              A: '10 lời thề danh dự',
              B: '12 điều kỷ luật khi quan hệ với nhân dân',
              C: 'Quy chế chi tiêu nội bộ',
              D: 'Điều lệ công đoàn cơ sở',
            },
            correctOption: 'B',
            explanation:
              '12 điều kỷ luật khi quan hệ với nhân dân là quy định bắt buộc giúp quân nhân giữ vững phẩm chất Bộ đội Cụ Hồ và gắn bó máu thịt với nhân dân.',
            difficulty: 'Cơ bản',
          },
        ],
      },
    ],
  },
  {
    name: 'Tư tưởng, đạo đức, phong cách Hồ Chí Minh',
    description:
      'Phát huy phẩm chất cao đẹp "Bộ đội Cụ Hồ", kiên quyết chống chủ nghĩa cá nhân, rèn luyện đạo đức cách mạng cần, kiệm, liêm, chính, chí công vô tư.',
    sortOrder: 3,
    lessons: [
      {
        title: 'Bài 5: Chuẩn mực đạo đức cách mạng của quân nhân theo tư tưởng Hồ Chí Minh',
        sortOrder: 1,
        content: `1. Chủ tịch Hồ Chí Minh khẳng định: Đạo đức là "cái gốc" của người cách mạng. Người có đức mà không có tài thì làm việc gì cũng khó, người có tài mà không có đức là người vô dụng.

2. Bốn đức tính nền tảng của người cách mạng theo Bác Hồ là: Cần, Kiệm, Liêm, Chính. Bốn đức tính ấy thiếu một đức thì không thành người hoàn chỉnh, cũng như trời có bốn mùa, đất có bốn phương.

3. "Chí công vô tư" là đặt lợi ích của Đảng, của Tổ quốc, của nhân dân lên trên hết, trước hết; kiên quyết đấu tranh chống chủ nghĩa cá nhân, tham ô, lãng phí, quan liêu.

4. Đối với quân nhân, học tập và làm theo Bác thể hiện cụ thể qua Cuộc vận động "Phát huy truyền thống, cống hiến tài năng, xứng danh Bộ đội Cụ Hồ" thời kỳ mới.`,
        questions: [
          {
            content:
              'Theo Chủ tịch Hồ Chí Minh, yếu tố nào được ví như "cái gốc" của người cách mạng?',
            options: {
              A: 'Trình độ chuyên môn kỹ thuật',
              B: 'Đạo đức cách mạng',
              C: 'Kinh nghiệm công tác lâu năm',
              D: 'Mối quan hệ xã hội rộng rãi',
            },
            correctOption: 'B',
            explanation:
              'Trong tác phẩm "Đạo đức cách mạng" và nhiều bài nói chuyện, Chủ tịch Hồ Chí Minh khẳng định đạo đức là gốc của người cách mạng, như gốc của cây, nguồn của sông.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Chủ tịch Hồ Chí Minh ví bốn đức tính "Cần, Kiệm, Liêm, Chính" với hình ảnh nào?',
            options: {
              A: 'Bốn mùa của trời và bốn phương của đất',
              B: 'Bốn trụ cột của một ngôi nhà lớn',
              C: 'Bốn bánh xe của cỗ xe chiến đấu',
              D: 'Bốn dòng sông lớn đổ ra biển',
            },
            correctOption: 'A',
            explanation:
              'Trong tác phẩm "Cần, Kiệm, Liêm, Chính" (1949), Bác viết: "Trời có bốn mùa: Xuân, Hạ, Thu, Đông. Đất có bốn phương: Đông, Tây, Nam, Bắc. Người có bốn đức: Cần, Kiệm, Liêm, Chính."',
            difficulty: 'Trung bình',
          },
          {
            content:
              'Nội dung cốt lõi của phẩm chất "Chí công vô tư" theo tư tưởng Hồ Chí Minh là gì?',
            options: {
              A: 'Đặt lợi ích chung của Đảng, Tổ quốc và nhân dân lên trên lợi ích riêng của cá nhân',
              B: 'Không quan tâm đến đời sống vật chất tinh thần của đồng đội',
              C: 'Chỉ nhận nhiệm vụ dễ dàng, an toàn cho bản thân',
              D: 'Giữ thái độ trung lập trước các biểu hiện sai trái',
            },
            correctOption: 'A',
            explanation:
              'Chí công vô tư là luôn đặt lợi ích của cách mạng, của Tổ quốc và nhân dân lên trên hết, trước hết, chống chủ nghĩa cá nhân.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Trong Quân đội nhân dân Việt Nam, việc học tập và làm theo tư tưởng, đạo đức, phong cách Hồ Chí Minh gắn liền với cuộc vận động lớn nào?',
            options: {
              A: 'Phát huy truyền thống, cống hiến tài năng, xứng danh Bộ đội Cụ Hồ',
              B: 'Toàn dân đoàn kết xây dựng đời sống văn hóa mới',
              C: 'Thanh niên lập nghiệp trên mọi miền đất nước',
              D: 'Xây dựng môi trường làm việc không giấy tờ',
            },
            correctOption: 'A',
            explanation:
              'Cuộc vận động "Phát huy truyền thống, cống hiến tài năng, xứng danh Bộ đội Cụ Hồ" là phong trào trọng tâm cụ thể hóa việc học tập và làm theo Bác trong toàn quân.',
            difficulty: 'Cơ bản',
          },
        ],
      },
      {
        title: 'Bài 6: Phong cách làm việc khoa học, dân chủ và nêu gương',
        sortOrder: 2,
        content: `1. Phong cách làm việc của Chủ tịch Hồ Chí Minh là phong cách khoa học, dân chủ, sâu sát thực tiễn, nói ít làm nhiều, gắn bó mật thiết với quần chúng.

2. Trong đơn vị quân đội, cán bộ các cấp phải thực hiện tốt phương châm "Trên làm gương mẫu mực, dưới tích cực làm theo", dám nghĩ, dám làm, dám chịu trách nhiệm.

3. Thực hành dân chủ rộng rãi đi đôi với giữ nghiêm kỷ luật: Phát huy trí tuệ tập thể trong sinh hoạt chi bộ, hội đồng quân nhân; lắng nghe tâm tư nguyện vọng chính đáng của chiến sĩ.

4. Chống bệnh hình thức, báo cáo không trung thực, quan liêu xa rời thực tế bộ đội.`,
        questions: [
          {
            content:
              'Đặc điểm nổi bật trong phong cách nêu gương của cán bộ, đảng viên theo tư tưởng Hồ Chí Minh là gì?',
            options: {
              A: 'Chỉ nhắc nhở cấp dưới bằng văn bản hành chính',
              B: '"Một tấm gương sống còn có giá trị hơn một trăm bài diễn văn tuyên truyền"',
              C: 'Chỉ nêu gương trong các hội nghị sơ kết cuối năm',
              D: 'Ưu tiên hình thức bề ngoài hơn hiệu quả công việc thực tế',
            },
            correctOption: 'B',
            explanation:
              'Chủ tịch Hồ Chí Minh nhấn mạnh phương châm nêu gương bằng hành động thực tiễn hằng ngày: "Một tấm gương sống còn có giá trị hơn một trăm bài diễn văn tuyên truyền".',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Trong chỉ huy quản lý bộ đội, việc thực hành dân chủ phải đi đôi với yêu cầu nào?',
            options: {
              A: 'Tùy nghi thay đổi mệnh lệnh cấp trên',
              B: 'Giữ vững nguyên tắc tập trung dân chủ và kỷ luật nghiêm minh của Quân đội',
              C: 'Bỏ qua chế độ kiểm tra, đôn đốc thực hiện',
              D: 'Giải quyết mọi việc theo số đông cảm tính',
            },
            correctOption: 'B',
            explanation:
              'Dân chủ trong Quân đội luôn gắn liền với kỷ luật tự giác, nghiêm minh và nguyên tắc tập trung dân chủ, bảo đảm sự thống nhất ý chí và hành động.',
            difficulty: 'Trung bình',
          },
          {
            content:
              'Biểu hiện nào sau đây đi ngược lại phong cách làm việc khoa học, trung thực theo tư tưởng Hồ Chí Minh?',
            options: {
              A: 'Bám sát thao trường, nắm chắc chất lượng huấn luyện từng chiến sĩ',
              B: 'Báo cáo thành tích không đúng thực chất, chạy theo bệnh hình thức',
              C: 'Chuẩn bị giáo án kỹ lưỡng trước khi lên lớp chính trị',
              D: 'Tự phê bình và phê bình thẳng thắn, mang tính xây dựng',
            },
            correctOption: 'B',
            explanation:
              'Bệnh thành tích, báo cáo thiếu trung thực và hình thức chủ nghĩa là những biểu hiện trái ngược hoàn toàn với phong cách khoa học, trung thực của Chủ tịch Hồ Chí Minh.',
            difficulty: 'Cơ bản',
          },
          {
            content:
              'Phong cách quần chúng, sâu sát bộ đội của người cán bộ chính trị đòi hỏi điều gì?',
            options: {
              A: 'Nghe, hiểu, chia sẻ và kịp thời giải quyết khó khăn chính đáng của chiến sĩ',
              B: 'Chỉ tiếp xúc với chiến sĩ khi có vi phạm kỷ luật',
              C: 'Giao toàn bộ công tác nắm tư tưởng cho chiến sĩ tự quản',
              D: 'Giữ khoảng cách tuyệt đối để tạo uy quyền',
            },
            correctOption: 'A',
            explanation:
              'Người cán bộ phải thực sự gần gũi, thương yêu chiến sĩ như người anh, người bạn, kịp thời nắm bắt tư tưởng và giúp bộ đội tháo gỡ khó khăn.',
            difficulty: 'Cơ bản',
          },
        ],
      },
    ],
  },
];
