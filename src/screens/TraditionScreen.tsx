import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, BookOpen, Shield } from 'lucide-react';
import { playTapSound } from '../utils/soundEffects';

type TraditionTabId = 'brigade' | 'region' | 'army';

interface TraditionSection {
  id: TraditionTabId;
  tabLabel: string;
  title: string;
}

const BRIGADE_HIGHLIGHTS = [
  {
    label: 'Ngày thành lập',
    value: '17/7/1957',
    detail: 'Đồi Bảo Sơn, Vĩnh Yên, Vĩnh Phúc',
    cardClass: 'from-[#8B1111] via-[#A61717] to-[#6B0D0D] border-[#F2C94C]',
    labelClass: 'text-[#FFE082]',
  },
  {
    label: 'Truyền thống',
    value: 'Đoàn kết – Hiệp đồng',
    detail: 'Lập công xuất sắc',
    cardClass: 'from-[#92400E] via-[#B45309] to-[#78350F] border-[#FDE68A]',
    labelClass: 'text-[#FEF08A]',
  },
  {
    label: 'Thành tích chống Mỹ',
    value: '4.339 trận đánh',
    detail: '187 máy bay (65 tại chỗ)',
    cardClass: 'from-[#14532D] via-[#166534] to-[#0D3820] border-[#F2C94C]',
    labelClass: 'text-[#BBF7D0]',
  },
  {
    label: 'Danh hiệu cao quý',
    value: 'Đơn vị Anh hùng LLVTND',
    detail: '(18/6/1969)',
    cardClass: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554] border-[#FDE68A]',
    labelClass: 'text-[#BFDBFE]',
  },
];

const BRIGADE_TIMELINE_NAMES = [
  {
    time: '17/7/1957',
    name: 'Trung đoàn 214',
    detail:
      'Trực thuộc Sư đoàn 351 – Binh chủng Pháo binh; thành lập tại đồi Bảo Sơn, TX Vĩnh Yên, Vĩnh Phúc.',
  },
  {
    time: '12/1960',
    name: '“Đoàn Tam Đảo”',
    detail:
      'Thiếu tướng Lê Thiết Hùng – Tư lệnh Binh chủng Pháo binh 351 đặt tên; đóng tại Vĩnh Yên (Vĩnh Phúc), vừa huấn luyện, chiến đấu vừa làm gạch, lấy gỗ xây dựng doanh trại.',
  },
  {
    time: '10/1962',
    name: 'Trung đoàn 214',
    detail:
      'Chuyển trực thuộc Bộ Tư lệnh Phòng không 361 theo quyết định của Bộ Quốc phòng; tiếp tục xây dựng, huấn luyện và sẵn sàng chiến đấu.',
  },
  {
    time: '22/3/1963',
    name: '“Trung đoàn Trường Giang”',
    detail:
      'Hành quân 393 km qua 7 tỉnh tăng cường cho Quân khu 4; trở thành trung đoàn pháo cao xạ mũi nhọn của Quân khu 4, đóng quân tại Đồi Si, Đô Lương, Nghệ An.',
  },
  {
    time: '08/3/1965',
    name: '“Trung đoàn Phong Thành”',
    detail:
      'Cơ động bảo vệ TP Vinh (từ 05/8/1964). Tư lệnh Quân khu 4 ký Lệnh số 140 sáp nhập Trung đoàn 214 và Trung đoàn 280 thành Trung đoàn Phong Thành.',
  },
  {
    time: 'Giữa 1975 – 9/1975',
    name: '“Đoàn Sông Gianh”',
    detail:
      'Ghi dấu những chiến công hào hùng trên đất Quảng Bình và bến phà Gianh. Tháng 9/1975, Quân khu 4 sáp nhập Tiểu đoàn 14 (Tiểu đoàn Nguyễn Viết Xuân) vào đội hình Trung đoàn.',
  },
  {
    time: '05/3/1979',
    name: 'Trung đoàn 214',
    detail:
      'Thừa lệnh Bộ Quốc phòng, Bộ Tư lệnh Quân khu 4 giao nhiệm vụ cơ động và chiến đấu ở mặt trận Đông Bắc Tổ quốc.',
  },
  {
    time: '02/10/1979',
    name: 'Lữ đoàn 214',
    detail:
      'Bộ Quốc phòng quyết định chuyển Trung đoàn 214 thành Lữ đoàn 214 trực thuộc Đặc khu Quảng Ninh, đóng quân tại Tiên Yên, Quảng Ninh.',
  },
  {
    time: '25/12/1987 – nay',
    name: 'Lữ đoàn Phòng không 214',
    detail:
      'Đặc khu Quảng Ninh sáp nhập với Quân khu 3; Lữ đoàn Phòng không 214 biên chế trong đội hình Quân khu 3 (Quân khu đồng bằng sông Hồng).',
  },
];

const BRIGADE_BATTLES = [
  {
    time: '26/02/1965 (và tháng 2/1965)',
    battle: 'Trận Đèo Ngang (Quảng Bình)',
    result:
      'Từ 13h30–16h30 ngày 26/02/1965, Đại đội 14,5 ly đánh trả 20 lần chiếc, bắn rơi 02 máy bay Mỹ. Cả tháng 02/1965 bắn rơi 04 máy bay (02 chiếc rơi tại chỗ).',
  },
  {
    time: '19/3/1965',
    battle: 'Trận Đồi Si (Đô Lương, Nghệ An)',
    result:
      'Từ 12h00, suốt 03 giờ liền đánh trả 144 lần chiếc máy bay Mỹ, Đại đội 13 bắn rơi 01 máy bay địch.',
  },
  {
    time: '17 – 19/8/1965',
    battle: 'Trận Núi Quyết (Bảo vệ TP Vinh)',
    result:
      'Không quân địch đánh phá liên tục suốt 3 ngày vào trận địa K6; dù pháo hỏng, người thương vong, toàn K6 vẫn giữ vững trận địa như một “pháo đài thép”.',
  },
  {
    time: '15/5 – 20/6/1966*',
    battle: 'Bảo vệ Bến phà Xuân Sơn (Quảng Bình)',
    result:
      'Ba Tiểu đoàn 1, 2, 7 chiến đấu dai dẳng suốt 37 ngày đêm (có ngày 17 trận). Riêng ngày 01/6/1966, Tiểu đoàn 1 đánh trả 48 lần chiếc trong 3 giờ, dồn người dồn pháo, lái xe/quân khí/y tá thay pháo thủ. Kết quả: bắn rơi 09 máy bay (05 chiếc rơi tại chỗ), giữ vững bến phà.',
  },
  {
    time: '01/9/1966',
    battle: 'Bảo vệ Bến phà Long Đại (Quảng Bình)',
    result: 'Các Tiểu đoàn 1, 2, 3, 7 chiến đấu liên tục suốt 03 giờ, bắn rơi 04 máy bay địch.',
  },
  {
    time: '26 – 30/12/1971',
    battle: 'Bảo vệ Phà Gianh (Quảng Bình)',
    result:
      'Địch lợi dụng sương mù đánh ồ ạt theo tốp 10–12 chiếc, giãn cách 30 phút rồi chuyển sang tốp nhỏ 2–4 chiếc bắn tên lửa Sơ-rai. Trung đoàn đánh bật các đợt tập kích quy mô lớn, bảo vệ an toàn phà Gianh (bắn rơi 03 chiếc, bắn bị thương 01 chiếc).',
  },
  {
    time: '17/5/1972',
    battle: 'Bảo vệ Cảng Gianh (Quảng Bình)',
    result:
      'Địch kết hợp không quân, pháo hạm và bom la-de đánh vào trận địa Tiểu đoàn 2; dù mất liên lạc, người bị thương, pháo tắc, bộ đội nêu cao khí phách “Còn người, còn pháo, còn chiến đấu”, đánh trả hơn 4 giờ, giữ vững bến phà.',
  },
  {
    time: '06/4 – 23/5/1972',
    battle: 'Đợt chiến đấu cao điểm (Quảng Bình)',
    result:
      'Toàn Trung đoàn chiến đấu 133 trận (có trận đối đầu 10–30 chiếc máy bay địch), bắn rơi 08 máy bay, bảo vệ vững chắc các mục tiêu trọng yếu (phà Gianh, Quán Hầu, Long Đại...).',
  },
];

const BRIGADE_REWARDS = [
  {
    period: 'Kháng chiến chống Mỹ, cứu nước (1957 – 1975)',
    collective: [
      'Danh hiệu Đơn vị Anh hùng LLVTND (18/6/1969).',
      '23 Huân chương Quân công (3 hạng Nhất, 3 hạng Nhì, 17 hạng Ba).',
      '152 Huân chương Chiến công (có 4 HC Chiến công Giải phóng).',
      '03 lẵng hoa của Chủ tịch nước (Chủ tịch Hồ Chí Minh, Tôn Đức Thắng, Nguyễn Hữu Thọ).',
      '178 cờ thưởng các loại.',
      '144 lượt đơn vị Quyết thắng; 244 lượt tập thể được tặng Bằng khen.',
    ],
    individual: [
      '02 Anh hùng LLVTND (Nguyễn Văn Mão, Lê Văn Long).',
      '747 lượt cán bộ, chiến sĩ nhận Huân chương Chiến công (có 2 HC Chiến công Giải phóng).',
      '204 lượt Chiến sĩ Quyết thắng.',
      '1.026 lượt Chiến sĩ Thi đua.',
      '1.934 lượt nhận Bằng khen, Giấy khen.',
    ],
  },
  {
    period: 'Xây dựng và bảo vệ Tổ quốc (1976 – 2020)',
    collective: [
      '01 Huân chương Quân công hạng Ba.',
      '07 Huân chương Chiến công (2 hạng Nhất, 4 hạng Hai, 1 hạng Ba).',
      '13 cờ thưởng các loại (1 của Hội đồng Bộ trưởng, 5 của Bộ Quốc phòng, 3 của BTL Quân khu 3, 3 của BTL Quân chủng PK-KQ & Chủ nhiệm PK toàn quân).',
      '36 Bằng khen (1 của Thủ tướng Chính phủ, 1 của Bộ Văn hóa, 34 của BTL Quân khu 3).',
    ],
    individual: [
      'Tiếp nối truyền thống vẻ vang, nhiều thế hệ cán bộ, chiến sĩ hoàn thành xuất sắc nhiệm vụ huấn luyện, sẵn sàng chiến đấu, xây dựng đơn vị vững mạnh toàn diện.',
    ],
  },
];

const BRIGADE_COMMANDERS = [
  { stt: 1, role: 'Lữ đoàn trưởng', name: 'Đại tá Phạm Quốc Huy' },
  { stt: 2, role: 'Chính ủy', name: 'Đại tá Nguyễn Duy Toản' },
  { stt: 3, role: 'Phó Lữ đoàn trưởng – Tham mưu trưởng', name: 'Thượng tá Trịnh Văn Du' },
  { stt: 4, role: 'Phó Lữ đoàn trưởng', name: 'Thượng tá Nguyễn Văn Hùng' },
  { stt: 5, role: 'Phó Chính ủy', name: 'Thượng tá Phạm Văn Dương' },
  { stt: 6, role: 'Phó Chính ủy', name: 'Thượng tá Nguyễn Quang Huy' },
];

const BRIGADE_DEPARTMENTS = [
  {
    dept: 'Phòng Tham mưu',
    officers: [
      'Trung tá Nguyễn Sĩ Hà – Phó Tham mưu trưởng',
      'Trung tá Trương Công Hiếu – Phó Tham mưu trưởng',
    ],
  },
  {
    dept: 'Phòng Chính trị',
    officers: [
      'Thượng tá Nguyễn Văn Hà – Chủ nhiệm Chính trị',
      'Thượng tá Đặng Thế Dư – Phó Chủ nhiệm Chính trị',
    ],
  },
  {
    dept: 'Phòng Hậu cần – Kỹ thuật',
    officers: [
      'Trung tá Phạm Đình Thủy – Chủ nhiệm Hậu cần – Kỹ thuật',
      'Thiếu tá Bùi Văn Sở – Phó Chủ nhiệm Hậu cần – Kỹ thuật',
    ],
  },
];

const BRIGADE_BATTALIONS = [
  { unit: 'Tiểu đoàn 1', org: '03 Đại đội (1, 2, 3) và 01 Trung đội TTQSM' },
  { unit: 'Tiểu đoàn 2', org: '02 Đại đội (4, 6)' },
  { unit: 'Tiểu đoàn 3', org: '03 Đại đội (7, 8, 9) và 01 Trung đội TTQSM' },
  { unit: 'Tiểu đoàn 4', org: '02 Đại đội (10, 12) và 01 Trung đội Tên lửa A72' },
];

const ARMY_HIGHLIGHTS = [
  {
    label: 'Ngày thành lập',
    value: '22/12/1944',
    detail: 'Khu rừng Trần Hưng Đạo, xã Tam Kim, huyện Nguyên Bình, tỉnh Cao Bằng',
    cardClass: 'from-[#8B1111] via-[#A61717] to-[#6B0D0D] border-[#F2C94C]',
    labelClass: 'text-[#FFE082]',
  },
  {
    label: 'Đội hình ban đầu',
    value: '34 chiến sĩ',
    detail: '3 tiểu đội · Chi bộ Đảng lãnh đạo',
    cardClass: 'from-[#92400E] via-[#B45309] to-[#78350F] border-[#FDE68A]',
    labelClass: 'text-[#FEF08A]',
  },
  {
    label: '',
    value: '9 nét truyền thống',
    detail: 'Quân đội nhân dân Việt Nam',
    cardClass: 'from-[#14532D] via-[#166534] to-[#0D3820] border-[#F2C94C]',
    labelClass: 'text-[#BBF7D0]',
  },
  {
    label: 'Phát huy truyền thống',
    value: '5 chuẩn mực',
    detail: 'Xứng danh “Bộ đội Cụ Hồ”',
    cardClass: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554] border-[#FDE68A]',
    labelClass: 'text-[#BFDBFE]',
  },
];

const ARMY_DEVELOPMENT_STAGES = [
  {
    period: 'Kháng chiến chống thực dân Pháp',
    badgeClass: 'from-[#7F1D1D] to-[#9E1616]',
    detail:
      'Quân đội ta vừa chiến đấu, vừa xây dựng lực lượng, phát triển từ trang bị thô sơ lên các đại đoàn chủ lực và binh chủng kỹ thuật (Đại đoàn 304, 308, 316, 325, Đại đoàn công pháo 351), lập nhiều chiến công oanh liệt mà đỉnh cao là Chiến dịch Điện Biên Phủ.',
  },
  {
    period: 'Kháng chiến chống Mỹ, cứu nước',
    badgeClass: 'from-[#92400E] to-[#B45309]',
    detail:
      'Trưởng thành vững mạnh toàn diện cả về chính trị, tư tưởng và tổ chức với ba thứ quân (bộ đội chủ lực, bộ đội địa phương, dân quân du kích); thành lập các quân đoàn chủ lực (Quân đoàn 1, 2, 3, 4 và Đoàn 232); làm nên Chiến dịch Hồ Chí Minh lịch sử, thống nhất đất nước.',
  },
  {
    period: 'Thời kỳ xây dựng và bảo vệ Tổ quốc',
    badgeClass: 'from-[#14532D] to-[#166534]',
    detail:
      'Đẩy mạnh xây dựng Quân đội cách mạng, chính quy, tinh nhuệ, từng bước hiện đại theo hướng tinh, gọn, mạnh. Thực hiện tốt chức năng tham mưu chiến lược, làm nòng cốt trong xây dựng nền quốc phòng toàn dân, xung kích đi đầu trong phòng chống thiên tai, dịch bệnh, cứu hộ cứu nạn và đẩy mạnh đối ngoại quốc phòng.',
  },
];

const ARMY_NINE_TRADITIONS = [
  {
    num: 1,
    title: 'Trung thành vô hạn với Tổ quốc Việt Nam xã hội chủ nghĩa, với Đảng, Nhà nước và nhân dân',
    points: [
      'Kiên định mục tiêu độc lập dân tộc gắn liền với chủ nghĩa xã hội, tuyệt đối tin tưởng và phục tùng sự lãnh đạo của Đảng, sự quản lý của Nhà nước.',
      'Luôn gắn bó máu thịt với nhân dân, cảnh giác trước âm mưu chống phá của các thế lực thù địch, sẵn sàng chiến đấu bảo vệ vững chắc độc lập, chủ quyền, toàn vẹn lãnh thổ và giữ vững môi trường hòa bình để phát triển đất nước.',
    ],
  },
  {
    num: 2,
    title: 'Quyết chiến, quyết thắng, biết đánh và biết thắng',
    points: [
      'Trong thời chiến: Khắc phục mọi khó khăn gian khổ, mưu trí sáng tạo, nghĩ ra nhiều cách đánh độc đáo của chiến tranh nhân dân để đánh bại kẻ thù có vũ khí hiện đại hơn.',
      'Trong thời bình: Sẵn sàng chiến đấu bảo vệ chủ quyền biên giới, biển đảo; là lực lượng nòng cốt, xung kích trong phòng chống thiên tai, dịch bệnh, cứu hộ cứu nạn; không ngừng học tập, làm chủ vũ khí trang bị và khoa học công nghệ hiện đại, không để bị động, bất ngờ.',
    ],
  },
  {
    num: 3,
    title: 'Gắn bó máu thịt với nhân dân, quân với dân một ý chí',
    points: [
      'Quân đội từ nhân dân mà ra, vì nhân dân mà chiến đấu; luôn tôn trọng, giúp đỡ, tuyên truyền vận động nhân dân thực hiện chủ trương của Đảng, pháp luật của Nhà nước và giữ nghiêm kỷ luật quan hệ quân dân.',
      'Tích cực giúp nhân dân phát triển kinh tế, xóa đói giảm nghèo, xây dựng nông thôn mới, khắc phục hậu quả thiên tai và thực hiện tốt phong trào thi đua “Dân vận khéo”.',
    ],
  },
  {
    num: 4,
    title:
      'Đoàn kết nội bộ, cán bộ, chiến sĩ bình đẳng về quyền lợi và nghĩa vụ, thương yêu giúp đỡ nhau, trên dưới đồng lòng, thống nhất ý chí và hành động',
    points: [
      'Đoàn kết trên cơ sở thống nhất về mục tiêu, lý tưởng và nhiệm vụ cách mạng.',
      'Mọi quân nhân bình đẳng về quyền lợi và nghĩa vụ, thương yêu giúp đỡ nhau như ruột thịt lúc thường cũng như lúc ra trận.',
      'Phát huy dân chủ, đoàn kết hiệp đồng, lập công tập thể; cán bộ chăm lo cho chiến sĩ, cấp dưới tôn trọng và phục tùng mệnh lệnh cấp trên, toàn quân thành một khối thống nhất.',
    ],
  },
  {
    num: 5,
    title: 'Kỷ luật tự giác, nghiêm minh',
    points: [
      'Tự giác cao trong thực hiện nhiệm vụ, chức trách, điều lệnh, điều lệ, chế độ quy định của quân đội và pháp luật của Nhà nước.',
      'Tuyệt đối phục tùng, chấp hành nhanh chóng và chính xác mọi chỉ thị, mệnh lệnh của cấp trên trong bất kỳ hoàn cảnh nào.',
      'Xây dựng nếp sống có kỷ luật trở thành thói quen và kiên quyết đấu tranh chống mọi hành vi vô tổ chức, vô kỷ luật.',
    ],
  },
  {
    num: 6,
    title:
      'Độc lập tự chủ, tự lực, tự cường, cần kiệm xây dựng quân đội, xây dựng đất nước, tôn trọng và bảo vệ của công',
    points: [
      'Chắt chiu, cần kiệm, coi vũ khí trang bị và cơ sở vật chất là tài sản của Nhà nước và nhân dân giao cho; thực hiện giữ tốt, dùng bền, an toàn, tiết kiệm, không tham nhũng, lãng phí.',
      'Tích cực lao động, tăng gia sản xuất, xây dựng kinh tế nâng cao đời sống và góp phần phát triển kinh tế xã hội đất nước.',
    ],
  },
  {
    num: 7,
    title: 'Lối sống trong sạch, lành mạnh, có văn hóa, trung thực, khiêm tốn, giản dị, lạc quan',
    points: [
      'Xây dựng nếp sống tự giác, khẩn trương, chính xác, có tổ chức trong sinh hoạt, học tập, lao động và chiến đấu.',
      'Sống trung thực, khiêm tốn, giản dị, quý trọng công sức lao động, biết tự trọng, bảo vệ lẽ phải, đấu tranh với thói hư tật xấu và luôn lạc quan tin tưởng vào sự lãnh đạo của Đảng.',
      'Chú trọng xây dựng môi trường văn hóa quân sự lành mạnh, phòng chống văn hóa xấu độc.',
    ],
  },
  {
    num: 8,
    title: 'Luôn luôn nêu cao tinh thần ham học, cầu tiến bộ, nhạy cảm, tinh tế trong cuộc sống',
    points: [
      'Chủ động khắc phục thiếu thốn, tranh thủ mọi điều kiện để học tập, rèn luyện bền bỉ nhằm nâng cao phẩm chất chính trị, bản lĩnh chiến đấu và năng lực công tác.',
      'Nhạy cảm về chính trị, tinh tế tiếp thu cái mới tiến bộ, bài trừ cái lạc hậu; nâng cao cảnh giác trước âm mưu diễn biến hòa bình, phi chính trị hóa quân đội của các thế lực thù địch.',
    ],
  },
  {
    num: 9,
    title: 'Đoàn kết quốc tế trong sáng, thủy chung, chí nghĩa, chí tình',
    points: [
      'Củng cố tình đoàn kết với các nước láng giềng, khu vực và thế giới, kết hợp sức mạnh dân tộc với sức mạnh thời đại vì hòa bình và tiến bộ nhân loại.',
      'Đẩy mạnh công tác đối ngoại quốc phòng theo phương châm tích cực, chủ động, chắc chắn, linh hoạt, hiệu quả; tích cực tham gia các hoạt động gìn giữ hòa bình Liên hợp quốc, nâng cao uy tín và vị thế của Quân đội và đất nước.',
    ],
  },
];

const ARMY_FIVE_STANDARDS = [
  'Bản lĩnh chính trị vững vàng, động cơ trong sáng, trách nhiệm cao.',
  'Đạo đức, lối sống trong sạch, lành mạnh.',
  'Có văn hóa, tri thức khoa học, trình độ quân sự, năng lực, phương pháp, tác phong công tác và sức khỏe tốt đáp ứng yêu cầu nhiệm vụ.',
  'Thực hành dân chủ, kỷ luật tự giác, nghiêm minh.',
  'Chăm lo xây dựng đoàn kết nội bộ tốt; tôn trọng, giúp đỡ, gắn bó máu thịt với nhân dân; có tinh thần quốc tế trong sáng.',
];

const ARMY_TEN_OATHS = [
  'Hy sinh tất cả vì Tổ quốc Việt Nam; dưới sự lãnh đạo của Đảng Cộng sản Việt Nam, phấn đấu thực hiện một nước Việt Nam hòa bình, độc lập và xã hội chủ nghĩa.',
  'Tuyệt đối phục tùng mệnh lệnh cấp trên; khi nhận bất cứ nhiệm vụ gì đều tận tâm, tận lực thi hành nhanh chóng và chính xác.',
  'Không ngừng nâng cao tinh thần yêu nước xã hội chủ nghĩa, tinh thần quốc tế vô sản, rèn luyện ý chí chiến đấu kiên quyết và bền bỉ.',
  'Ra sức học tập nâng cao trình độ chính trị, quân sự, văn hóa, khoa học kỹ thuật, nghiệp vụ, triệt để chấp hành điều lệnh, điều lệ.',
  'Nêu cao tinh thần làm chủ tập thể xã hội chủ nghĩa, làm tròn nhiệm vụ chiến đấu bảo vệ Tổ quốc, xây dựng chủ nghĩa xã hội.',
  'Luôn luôn cảnh giác, tuyệt đối giữ bí mật quân sự và bí mật quốc gia.',
  'Thực hiện đoàn kết chặt chẽ với nhau như ruột thịt trên tình thương yêu giai cấp; hết lòng giúp đỡ nhau lúc thường cũng như lúc ra trận.',
  'Ra sức giữ gìn vũ khí trang bị, quyết không để hư hỏng hoặc rơi vào tay quân thù.',
  'Khi tiếp xúc với nhân dân làm đúng ba điều nên (Kính trọng dân, Giúp đỡ dân, Bảo vệ dân) và ba điều răn (Không lấy của dân, Không dọa nạt dân, Không quấy nhiễu dân).',
  'Giữ vững phẩm chất tốt đẹp và truyền thống quyết chiến, quyết thắng của Quân đội nhân dân.',
];

const ARMY_TWELVE_RULES = [
  'Không lấy cái kim, sợi chỉ của nhân dân.',
  'Mua bán công bằng.',
  'Mượn cái gì của nhân dân phải hỏi, dùng xong phải trả, làm hỏng làm mất phải đền.',
  'Đóng quân nhà dân không được gây phiền nhiễu cho nhân dân, phải giữ gìn nhà cửa sạch sẽ.',
  'Phải nghiêm chỉnh chấp hành chính sách dân tộc, tôn trọng tự do, tín ngưỡng, phong tục tập quán của nhân dân.',
  'Phải đoàn kết chặt chẽ với nhân dân, kính già, yêu trẻ, đứng đắn với phụ nữ.',
  'Không được dọa nạt, đánh mắng nhân dân.',
  'Phải bảo vệ tính mạng, tài sản của tập thể và Nhà nước.',
  'Phải đoàn kết, tôn trọng và ủng hộ các cơ quan dân, chính, đảng, các lực lượng vũ trang địa phương.',
  'Phải gương mẫu chấp hành mọi đường lối, chủ trương của Đảng và chính sách, pháp luật của Nhà nước.',
  'Phải tích cực tuyên truyền, vận động và giúp đỡ nhân dân thực hiện mọi đường lối, chủ trương của Đảng, chính sách, pháp luật của Nhà nước.',
  'Phải giữ bí mật và vận động nhân dân giữ bí mật của Nhà nước và Quân đội.',
];

const ARMY_QUICK_JUMPS = [
  { id: 'army-sec-1', label: 'I. Ra đời & Phát triển' },
  { id: 'army-sec-2', label: 'II. 9 Nét truyền thống' },
  { id: 'army-sec-3', label: 'III. Trách nhiệm quân nhân' },
  { id: 'army-sec-4', label: 'IV. 10 Lời thề & 12 Điều kỷ luật' },
];

const REGION_HIGHLIGHTS = [
  {
    label: 'Ngày truyền thống',
    value: '31/10/1945',
    detail: 'Hơn 80 năm xây dựng, chiến đấu',
    cardClass: 'from-[#8B1111] via-[#A61717] to-[#6B0D0D] border-[#F2C94C]',
    labelClass: 'text-[#FFE082]',
  },
  {
    label: 'Địa bàn hành chính',
    value: '04 tỉnh, thành phố',
    detail: 'Quảng Ninh, Hải Phòng, Hưng Yên, Ninh Bình',
    cardClass: 'from-[#92400E] via-[#B45309] to-[#78350F] border-[#FDE68A]',
    labelClass: 'text-[#FEF08A]',
  },
  {
    label: 'Chiến công chống Mỹ',
    value: '1.526 máy bay Mỹ',
    detail: '39.450 trận · Tháo gỡ gần 69.000 bom mìn',
    cardClass: 'from-[#14532D] via-[#166534] to-[#0D3820] border-[#F2C94C]',
    labelClass: 'text-[#BBF7D0]',
  },
  {
    label: 'Danh hiệu cao quý',
    value: '928 tập thể, 390 cá nhân',
    detail: 'Anh hùng LLVTND · 20.642 Mẹ VNAH',
    cardClass: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554] border-[#FDE68A]',
    labelClass: 'text-[#BFDBFE]',
  },
];

const REGION_HISTORY_MILESTONES = [
  {
    time: 'Trước CMT8 1945',
    event: 'Hình thành Chiến khu Quang Trung (03/02/1945) và Chiến khu Trần Hưng Đạo hay Chiến khu Đông Triều (08/06/1945).',
  },
  {
    time: 'Ngày 31/10/1945',
    event: 'Theo quyết định của Chính phủ, các chiến khu (Chiến khu 2, Chiến khu 3, Chiến khu 11) được thành lập — Ngày thành lập (Ngày truyền thống) LLVT Quân khu 3.',
  },
  {
    time: 'Ngày 25/01/1948',
    event: 'Chủ tịch Hồ Chí Minh ký Sắc lệnh số 120-SL thành lập Liên khu 3 trên cơ sở hợp nhất Khu 2 và Khu 3.',
  },
  {
    time: 'Tháng 5/1952',
    event: 'Liên khu 3 chia tách thành Khu 3 và Khu Tả Ngạn.',
  },
  {
    time: 'Tháng 11/1955',
    event: 'Trên cơ sở Khu 3 và Khu Tả Ngạn, thành lập Quân khu Hữu Ngạn và Quân khu Tả Ngạn.',
  },
  {
    time: 'Tháng 5/1976',
    event: 'Hợp nhất Quân khu Tả Ngạn và Quân khu Hữu Ngạn thành Quân khu 3.',
  },
  {
    time: 'Năm 1987',
    event: 'Hợp nhất Đặc khu Quảng Ninh (thành lập năm 1979) với Quân khu 3.',
  },
];

const REGION_COMMANDERS = [
  { stt: 1, name: 'Trung tướng Lương Văn Kiểm', role: 'Tư lệnh Quân khu' },
  { stt: 2, name: 'Trung tướng Nguyễn Đức Hưng', role: 'Bí thư Đảng ủy, Chính ủy Quân khu' },
  { stt: 3, name: 'Thiếu tướng Nguyễn Đức Dũng', role: 'Phó Tư lệnh, Tham mưu trưởng Quân khu' },
  { stt: 4, name: 'Thiếu tướng Khúc Thành Dư', role: 'Phó Chính ủy Quân khu' },
  { stt: 5, name: 'Thiếu tướng Lê Văn Long', role: 'Phó Tư lệnh Quân khu' },
  { stt: 6, name: 'Thiếu tướng Hà Tất Đạt', role: 'Phó Tư lệnh Quân khu' },
  { stt: 7, name: 'Thiếu tướng Tô Thành Quyết', role: 'Phó Tư lệnh Quân khu' },
];

const REGION_DEPARTMENTS = [
  {
    dept: 'Bộ Tham mưu',
    officers: [
      'Thiếu tướng Phạm Hoàng Long – Phó Tham mưu trưởng Quân khu',
      'Thiếu tướng Vũ Hồng Anh – Phó Tham mưu trưởng Quân khu',
      'Đại tá Đinh Đình Trường – Phó Tham mưu trưởng Quân khu',
      'Đại tá Nguyễn Bá Thịnh – Phó Tham mưu trưởng Quân khu',
      'Đại tá Trần Ngọc Yên – Phó Tham mưu trưởng Quân khu',
    ],
  },
  {
    dept: 'Cục Chính trị',
    officers: [
      'Thiếu tướng Nguyễn Nam Tiến – Chủ nhiệm Chính trị Quân khu',
      'Thiếu tướng Đoàn Hoài Nam – Phó Chủ nhiệm Chính trị Quân khu',
      'Đại tá Vũ Văn Hoài – Phó Chủ nhiệm Chính trị Quân khu',
      'Đại tá Ngô Quốc Bảo – Phó Chủ nhiệm Chính trị Quân khu',
      'Đại tá Hồ Sỹ Nguyện – Phó Chủ nhiệm Chính trị Quân khu',
    ],
  },
  {
    dept: 'Cục Hậu cần – Kỹ thuật',
    officers: [
      'Đại tá Nguyễn Đức Huy – Chủ nhiệm',
      'Đại tá Đặng Công Chiến – Chính ủy',
      'Đại tá An Thanh Quang – Phó Chủ nhiệm',
      'Đại tá Nguyễn Minh Tâm – Phó Chủ nhiệm',
      'Đại tá Nguyễn Đức Cảnh – Phó Chủ nhiệm',
    ],
  },
];

const REGION_QUICK_JUMPS = [
  { id: 'region-sec-1', label: 'I. Địa bàn & Lịch sử' },
  { id: 'region-sec-2', label: 'II. Nhiệm vụ & Thành tích' },
  { id: 'region-sec-3', label: 'III. Thủ trưởng Bộ Tư lệnh & Cơ quan' },
];

const TRADITION_SECTIONS: TraditionSection[] = [
  {
    id: 'brigade',
    tabLabel: 'Truyền thống Lữ đoàn Phòng không 214',
    title: 'TRUYỀN THỐNG LỮ ĐOÀN PHÒNG KHÔNG 214',
  },
  {
    id: 'region',
    tabLabel: 'Truyền thống Quân khu 3',
    title: 'TRUYỀN THỐNG QUÂN KHU 3',
  },
  {
    id: 'army',
    tabLabel: 'Truyền thống QĐND Việt Nam',
    title: 'TRUYỀN THỐNG QĐND VIỆT NAM',
  },
];

const BRIGADE_QUICK_JUMPS = [
  { id: 'sec-1', label: 'I. Khái quát & Ra đời' },
  { id: 'sec-2', label: 'II. Tên gọi & Phiên hiệu' },
  { id: 'sec-3', label: 'III. Trận đánh tiêu biểu' },
  { id: 'sec-4', label: 'IV. Danh hiệu & Phần thưởng' },
  { id: 'sec-5', label: 'V. Chức năng, nhiệm vụ' },
  { id: 'sec-6', label: 'VI. Tổ chức biên chế' },
];

export const TraditionScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TraditionTabId>('brigade');

  const currentSection =
    TRADITION_SECTIONS.find((s) => s.id === activeTab) ?? TRADITION_SECTIONS[0];

  const scrollToSection = (sectionId: string) => {
    playTapSound();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Ceremonial Imperial Crimson & Antique Gold Header Card */}
      <section className="relative overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-br from-[#690D0D] via-[#9E1414] to-[#540A0A] p-4 text-white shadow-[0_14px_34px_rgba(127,29,29,0.28)] ring-1 ring-[#FDE68A]/35 ring-inset sm:p-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-44 w-96 -translate-x-1/2 rounded-full bg-[#FDE047]/15 blur-2xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <img
            src="/assets/aistudio/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png"
            alt="Logo Quân đội nhân dân Việt Nam"
            className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] sm:h-16 sm:w-16"
          />

          <div className="min-w-0 flex-1 text-center">
            <h1
              className="text-base font-extrabold leading-snug tracking-wide text-[#FFFDF2] sm:text-2xl"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.38)' }}
            >
              {currentSection.title}
            </h1>
          </div>

          <img
            src="/assets/aistudio/image_32338283.png"
            alt="Logo Lữ đoàn 214"
            className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] sm:h-16 sm:w-16"
          />
        </div>
      </section>

      {/* Distinctive Ceremonial Segmented Tabs */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E5CE8B] bg-[#FBF5E4] p-2 shadow-xs sm:grid-cols-3">
        {TRADITION_SECTIONS.map((sec) => {
          const isActive = activeTab === sec.id;
          const activeStyles =
            sec.id === 'brigade'
              ? 'bg-gradient-to-r from-[#8B1111] to-[#B41818] text-[#FFE898] shadow-md'
              : sec.id === 'region'
                ? 'bg-gradient-to-r from-[#14532D] to-[#166534] text-[#FFE898] shadow-md'
                : 'bg-gradient-to-r from-[#92400E] to-[#B45309] text-[#FFE898] shadow-md';

          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                playTapSound();
                setActiveTab(sec.id);
              }}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
                isActive
                  ? activeStyles
                  : 'bg-white/80 text-[#3B2F23] hover:bg-white hover:text-[#8B1111]'
              }`}
            >
              {sec.id === 'brigade' && <Shield className="h-4 w-4 shrink-0" />}
              {sec.id === 'region' && <Award className="h-4 w-4 shrink-0" />}
              {sec.id === 'army' && <BookOpen className="h-4 w-4 shrink-0" />}
              <span className="truncate">{sec.tabLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Warm Parchment Reader Body */}
      <motion.section
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-[#E6D39A] bg-gradient-to-b from-[#FFFDF7] to-[#FCF7E8] p-4 shadow-sm sm:p-6"
      >
        {activeTab === 'brigade' ? (
          /* ==================== RICH OFFICIAL BRIGADE 214 DOCUMENT ==================== */
          <div className="space-y-7 text-[15px] leading-[1.74] text-[#231D17] sm:text-[15.5px]">
            {/* 4 Jewel-Tone Ceremonial Highlights Strip */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {BRIGADE_HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl border-2 bg-gradient-to-br p-3.5 text-center text-white shadow-md ${item.cardClass}`}
                >
                  <p className={`text-[11px] font-bold tracking-wider uppercase ${item.labelClass}`}>
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold tabular-nums text-[#FFFDF5] sm:text-base">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-white/85">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* Quick Section Jump Controls */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E6D39A] bg-[#F7ECD0]/80 p-2.5">
              {BRIGADE_QUICK_JUMPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="min-h-[38px] rounded-xl border border-[#DEC47C] bg-white px-3 py-1.5 text-xs font-bold text-[#7F1D1D] shadow-2xs transition hover:bg-[#8B1111] hover:text-[#FFE898]"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* I. KHÁI QUÁT CHUNG VÀ HOÀN CẢNH RA ĐỜI */}
            <section id="sec-1" className="scroll-mt-20 space-y-3.5">
              <h2 className="rounded-xl bg-gradient-to-r from-[#7F1D1D] via-[#9E1616] to-[#7F1D1D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                I. KHÁI QUÁT CHUNG VÀ HOÀN CẢNH RA ĐỜI
              </h2>
              <p>
                Lữ đoàn Phòng không 214 (tiền thân là Trung đoàn 214) là một trong những đơn vị
                pháo cao xạ đầu tiên của Quân đội nhân dân Việt Nam. Hiện nay, đơn vị đóng quân trên
                địa bàn tỉnh Hải Dương, là đơn vị pháo phòng không chủ lực của Quân khu 3, có
                nhiệm vụ chính trị trọng tâm là huấn luyện, sẵn sàng chiến đấu, quản lý tốt vùng
                trời và các mục tiêu được giao; nhiều năm liền giữ vững danh hiệu đơn vị huấn luyện
                giỏi và là một trong những lá cờ đầu trong phong trào Thi đua Quyết thắng của Quân
                khu.
              </p>

              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">
                  1. Quá trình hình thành tiền thân và ngày thành lập
                </h3>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong>Giai đoạn 1947 – đầu 1954:</strong> Từ phong trào kháng chiến chống thực
                    dân Pháp, các đại đội bộ đội địa phương ba tỉnh Hà Đông, Sơn Tây, Nam Định ra
                    đời và nhanh chóng trưởng thành, sau đó tập trung thành lập 3 tiểu đoàn bộ đội
                    địa phương: Tiểu đoàn 79 (Hà Đông, tháng 01/1954), Tiểu đoàn 66 (Nam Định, tháng
                    02/1954) và Tiểu đoàn 76 (Sơn Tây, cùng thời gian).
                  </li>
                  <li>
                    <strong>Mùa xuân – tháng 9/1954:</strong> Sau chiến thắng Điện Biên Phủ, các
                    Tiểu đoàn 79, 66, 76 tiến về tiếp quản 3 thị xã Hà Đông, Nam Định, Sơn Tây.
                    Tháng 9/1954, tại Vĩnh Trụ (Hà Nam), Bộ Quốc phòng quyết định thành lập Trung
                    đoàn 139 (thuộc Khu Hữu Ngạn) gồm Tiểu đoàn 79, 66, 76 và Tiểu đoàn hỏa lực 73
                    (Hà Nam).
                  </li>
                  <li>
                    <strong>Cuối tháng 12/1954:</strong> Trung đoàn 139 chia làm hai để chuyển binh
                    chủng thành hai Trung đoàn pháo cao xạ 214 và 218. Trung đoàn 214 gồm Tiểu đoàn
                    79, Tiểu đoàn 66, 01 đại đội hỏa lực của Tiểu đoàn 73 cùng một số cán bộ, chiến
                    sĩ Tiểu đoàn 76 Sơn Tây.
                  </li>
                  <li>
                    <strong>Ngày 17/7/1957 (Ngày thành lập chính thức):</strong> Tại đồi Bảo Sơn,
                    thị xã Vĩnh Yên, tỉnh Vĩnh Phúc, Trung đoàn 214 chính thức được thành lập, trực
                    thuộc Bộ Tư lệnh Pháo binh 351. Đồng chí Lê Thiết Hùng – Tư lệnh Sư đoàn 351
                    trực tiếp giao nhiệm vụ. Trung đoàn 214 cùng các Trung đoàn 218, 224, 228 là
                    những đơn vị đầu lòng của lực lượng pháo cao xạ.
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">
                  2. Tổ chức biên chế và cán bộ khung buổi đầu
                </h3>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong>Biên chế ban đầu:</strong> Gồm 06 đại đội (03 đại đội pháo cao xạ 90 ly,
                    02 đại đội pháo cao xạ 37 ly, 01 đại đội súng máy 14,5 ly).
                  </li>
                  <li>
                    <strong>Cán bộ chỉ huy đầu tiên:</strong> Chính ủy: đồng chí Phạm Kính; Tham mưu
                    trưởng: đồng chí Nguyễn Văn Hương; Phó Chính ủy: đồng chí Phạm Thanh Nhã; Tham
                    mưu phó (sau là Trung đoàn trưởng): đồng chí Nghiêm Phú Thạch.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D9A726] bg-gradient-to-br from-[#FEF9E7] via-[#FDF2CC] to-[#FCEBB6] p-4 shadow-xs">
                <p className="font-extrabold text-[#8B1111]">
                  Huấn thị của Đại tướng Võ Nguyên Giáp (tháng 12/1957)
                </p>
                <p className="mt-1.5 italic text-[#2B2118]">
                  “Trung đoàn có nhiệm vụ chiến đấu cơ động với tư tưởng tác chiến là chủ động tích
                  cực tiến công tiêu diệt địch, bảo vệ mục tiêu... Trung đoàn 214 học pháo 90 ly có
                  từ Đại chiến thế giới lần thứ hai, tuy pháo chưa hiện đại lắm nhưng trước hết phải
                  quen dần với kỹ thuật hiện đại, phải biết yêu quý, giữ gìn nó để sau này có vũ khí
                  mới sẽ đỡ bỡ ngỡ hơn.”
                </p>
              </div>
            </section>

            {/* II. CÁC TÊN GỌI VÀ PHIÊN HIỆU QUA CÁC THỜI KỲ */}
            <section id="sec-2" className="scroll-mt-20 space-y-3.5">
              <h2 className="rounded-xl bg-gradient-to-r from-[#14532D] via-[#166534] to-[#14532D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                II. CÁC TÊN GỌI VÀ PHIÊN HIỆU QUA CÁC THỜI KỲ
              </h2>
              <p>
                Trải qua hơn 65 năm xây dựng, chiến đấu và trưởng thành, gắn với từng giai đoạn cách
                mạng và nhiệm vụ chiến đấu khác nhau, Lữ đoàn 214 đã mang nhiều tên gọi và phiên
                hiệu vẻ vang:
              </p>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto rounded-xl border border-[#DEC47C] shadow-2xs md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#7F1D1D] text-[#FFE898]">
                      <th className="w-36 px-3.5 py-2.5 font-bold">Thời gian</th>
                      <th className="w-48 px-3.5 py-2.5 font-bold">Tên gọi / Phiên hiệu</th>
                      <th className="px-3.5 py-2.5 font-bold">
                        Đơn vị trực thuộc, địa bàn và nhiệm vụ nổi bật
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE0B4]">
                    {BRIGADE_TIMELINE_NAMES.map((row, idx) => (
                      <tr key={row.time + row.name} className={idx % 2 === 1 ? 'bg-[#FDF8E8]' : 'bg-white'}>
                        <td className="px-3.5 py-2.5 font-mono text-xs font-bold tabular-nums text-[#8B1111]">
                          {row.time}
                        </td>
                        <td className="px-3.5 py-2.5 font-bold text-[#1B3B2B]">{row.name}</td>
                        <td className="px-3.5 py-2.5 text-[#2B2118]">{row.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-2.5 md:hidden">
                {BRIGADE_TIMELINE_NAMES.map((row) => (
                  <div
                    key={row.time + row.name}
                    className="rounded-xl border border-[#E5CE8B] bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-bold text-[#14532D]">{row.name}</span>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#8B1111]">
                        {row.time}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#332A20]">{row.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* III. NHỮNG TRẬN ĐÁNH TIÊU BIỂU */}
            <section id="sec-3" className="scroll-mt-20 space-y-3.5">
              <h2 className="rounded-xl bg-gradient-to-r from-[#8B1111] via-[#B91C1C] to-[#7F1D1D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                III. NHỮNG TRẬN ĐÁNH TIÊU BIỂU TRONG HAI CUỘC CHỐNG CHIẾN TRANH PHÁ HOẠI CỦA KHÔNG QUÂN MỸ
              </h2>
              <p>
                Là trung đoàn pháo cao xạ cơ động dã chiến, trong hai cuộc chống chiến tranh phá
                hoại của đế quốc Mỹ, Trung đoàn 214 luôn có mặt tại những tọa độ lửa ác liệt nhất,
                bám trụ kiên cường bảo vệ yếu địa và mạch máu giao thông chi viện cho các chiến
                trường. Tổng kết hai cuộc chiến đấu, đơn vị đã đánh{' '}
                <strong className="tabular-nums text-[#8B1111]">4.339 trận</strong>, bắn rơi{' '}
                <strong className="tabular-nums text-[#8B1111]">187 máy bay Mỹ</strong> (trong đó{' '}
                <strong className="tabular-nums text-[#8B1111]">65 chiếc rơi tại chỗ</strong>) — là
                một trong những đơn vị chủ lực bắn rơi máy bay đầu tiên của Bộ Quốc phòng và là đơn
                vị bắn rơi nhiều máy bay Mỹ nhất Quân khu 4.
              </p>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto rounded-xl border border-[#DEC47C] shadow-2xs md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#7F1D1D] text-[#FFE898]">
                      <th className="w-36 px-3.5 py-2.5 font-bold">Thời gian</th>
                      <th className="w-48 px-3.5 py-2.5 font-bold">Trận đánh / Mục tiêu</th>
                      <th className="px-3.5 py-2.5 font-bold">
                        Diễn biến nổi bật và kết quả chiến đấu
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE0B4]">
                    {BRIGADE_BATTLES.map((row, idx) => (
                      <tr key={row.time + row.battle} className={idx % 2 === 1 ? 'bg-[#FDF8E8]' : 'bg-white'}>
                        <td className="px-3.5 py-2.5 font-mono text-xs font-bold tabular-nums text-[#8B1111]">
                          {row.time}
                        </td>
                        <td className="px-3.5 py-2.5 font-bold text-[#142018]">{row.battle}</td>
                        <td className="px-3.5 py-2.5 text-[#2B2118]">{row.result}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-2.5 md:hidden">
                {BRIGADE_BATTLES.map((row) => (
                  <div
                    key={row.time + row.battle}
                    className="rounded-xl border border-[#E5CE8B] bg-white p-3.5 shadow-2xs"
                  >
                    <p className="font-mono text-xs font-bold tabular-nums text-[#8B1111]">
                      {row.time}
                    </p>
                    <h3 className="mt-0.5 font-bold text-[#142018]">{row.battle}</h3>
                    <p className="mt-1.5 text-sm text-[#332A20]">{row.result}</p>
                  </div>
                ))}
              </div>

              <p className="text-xs italic text-[#6B5439]">
                *Ghi chú: Trong văn bản giáo án gốc có lỗi đánh máy năm 1956 ở mốc bắt đầu trận Xuân
                Sơn, đã được hiệu chỉnh thống nhất theo mốc ngày 01/6/1966 ngay trong nội dung trận
                đánh.
              </p>
            </section>

            {/* IV. TRUYỀN THỐNG VẺ VANG, DANH HIỆU VÀ PHẦN THƯỞNG CAO QUÝ */}
            <section id="sec-4" className="scroll-mt-20 space-y-3.5">
              <h2 className="rounded-xl bg-gradient-to-r from-[#92400E] via-[#B45309] to-[#78350F] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFFDF2] shadow-xs sm:text-base">
                IV. TRUYỀN THỐNG VẺ VANG, DANH HIỆU VÀ PHẦN THƯỞNG CAO QUÝ
              </h2>

              <div className="rounded-2xl border-2 border-[#D9A726] bg-gradient-to-br from-[#FEF9E7] via-[#FDF2CC] to-[#FCEBB6] p-4 text-center shadow-xs">
                <p className="text-xs font-bold text-[#78350F]">
                  Truyền thống vẻ vang của Lữ đoàn Phòng không 214
                </p>
                <p className="mt-1 text-base font-extrabold tracking-wide text-[#8B1111] sm:text-lg">
                  “ĐOÀN KẾT – HIỆP ĐỒNG – LẬP CÔNG XUẤT SẮC”
                </p>
                <p className="mt-1 text-xs italic text-[#5B4631]">
                  Biểu tượng sáng ngời về ý chí quyết đánh, quyết thắng của “Đoàn Sông Gianh” Anh
                  hùng.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-[#142018]">
                  1. Danh hiệu cao quý nhất của Đảng và Nhà nước
                </h3>
                <ul className="list-disc space-y-2.5 pl-5">
                  <li>
                    <strong>Đơn vị Anh hùng Lực lượng vũ trang nhân dân:</strong> Ngày 18/6/1969,
                    Chủ tịch Hồ Chí Minh ký Quyết định số 05/LCT tuyên dương danh hiệu “Đơn vị Anh
                    hùng LLVT nhân dân” cho Trung đoàn pháo cao xạ 214 (một trong hai Trung đoàn đầu
                    tiên trong toàn quân được phong tặng). Lễ đón nhận tổ chức trọng thể tại Hội
                    trường làng Sen Bàng, Bố Trạch, Quảng Bình. Công trạng nổi bật: chiến đấu ngay
                    từ ngày đầu ở những nơi ác liệt nhất Quân khu 4, bắn rơi 162 máy bay (63 chiếc
                    tại chỗ), phối hợp bắn rơi 44 chiếc khác; tự lực sửa chữa vũ khí xe cộ; 100% đại
                    đội đạt danh hiệu “Quyết thắng”.
                  </li>
                  <li>
                    <strong>
                      02 cá nhân Anh hùng Lực lượng vũ trang nhân dân (Quyết định ngày 25/8/1970 của
                      Chủ tịch nước Tôn Đức Thắng):
                    </strong>
                    <ul className="mt-1.5 list-none space-y-1.5 pl-2">
                      <li>
                        – <strong>Thượng sĩ Nguyễn Văn Mão</strong> (Tiểu đội trưởng nuôi quân):
                        Nuôi quân giỏi, chiến đấu giỏi; nhiều lần vượt bom đạn đưa cơm nước tới trận
                        địa; tham gia chiến đấu và 03 lần bị thương vẫn cùng đồng đội lập công.
                      </li>
                      <li>
                        – <strong>Trung sĩ Lê Văn Long</strong> (Pháo thủ số 1, Đại đội 4): 4 năm
                        đánh trên 600 trận; 02 lần bị bom nổ ngất tỉnh dậy tiếp tục chiến đấu; 02
                        lần lấy thân mình bảo vệ máy nạp đạn khỏi cháy; có 02 trận một mình đảm
                        nhiệm nhiệm vụ của cả 03 số pháo thủ.
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-[#142018]">
                  2. Tổng hợp các phần thưởng cao quý qua các thời kỳ
                </h3>
                <div className="space-y-3">
                  {BRIGADE_REWARDS.map((item) => (
                    <div
                      key={item.period}
                      className="overflow-hidden rounded-xl border border-[#DEC47C] shadow-2xs"
                    >
                      <div className="bg-gradient-to-r from-[#7F1D1D] to-[#9E1616] px-4 py-2.5 text-sm font-bold text-[#FFE898]">
                        {item.period}
                      </div>
                      <div className="grid grid-cols-1 divide-y divide-[#EFE0B4] bg-white md:grid-cols-2 md:divide-x md:divide-y-0">
                        <div className="p-4">
                          <p className="text-xs font-extrabold tracking-wide text-[#14532D] uppercase">
                            Phần thưởng dành cho tập thể
                          </p>
                          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[#2B2118]">
                            {item.collective.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-4">
                          <p className="text-xs font-extrabold tracking-wide text-[#92400E] uppercase">
                            Phần thưởng dành cho cá nhân
                          </p>
                          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[#2B2118]">
                            {item.individual.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* V. CHỨC NĂNG, NHIỆM VỤ CỦA QUÂN ĐỘI, QUÂN KHU VÀ ĐƠN VỊ */}
            <section id="sec-5" className="scroll-mt-20 space-y-3.5">
              <h2 className="rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#172554] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                V. CHỨC NĂNG, NHIỆM VỤ CỦA QUÂN ĐỘI, QUÂN KHU VÀ ĐƠN VỊ
              </h2>
              <ul className="list-disc space-y-2.5 pl-5">
                <li>
                  <strong>Quân đội nhân dân Việt Nam:</strong> Thực hiện 03 chức năng cơ bản (Đội
                  quân chiến đấu, Đội quân công tác, Đội quân lao động sản xuất) và 05 nhiệm vụ cơ
                  bản: (1) Sẵn sàng chiến đấu và chiến đấu thắng lợi (nhiệm vụ chính trị hàng đầu);
                  (2) Huấn luyện, xây dựng đơn vị vững mạnh toàn diện; (3) Tích cực tham gia lao
                  động sản xuất, phát triển kinh tế – xã hội; (4) Thực hiện tốt công tác vận động
                  nhân dân; (5) Củng cố, phát triển quan hệ đoàn kết hữu nghị quốc tế.
                </li>
                <li>
                  <strong>Quân khu 3:</strong> Quản lý, chỉ huy, huấn luyện, xây dựng khu vực phòng
                  thủ bảo vệ vững chắc phía Đông Bắc của Tổ quốc.
                </li>
                <li>
                  <strong>Lữ đoàn Phòng không 214:</strong> (1) Huấn luyện, sẵn sàng chiến đấu, làm
                  nhiệm vụ A2 và sẵn sàng cơ động khi có lệnh của trên; (2) Xây dựng nền nếp chính
                  quy, rèn luyện kỷ luật, xây dựng đơn vị vững mạnh toàn diện; (3) Phối hợp với
                  chính quyền địa phương giữ vững an ninh chính trị, trật tự an toàn xã hội.
                </li>
                <li>
                  <strong>Tiểu đoàn &amp; Đại đội:</strong> Tiểu đoàn thực hiện huấn luyện, sẵn sàng
                  chiến đấu và chiến đấu; xây dựng nền nếp chính quy, rèn luyện kỷ luật, xây dựng
                  đơn vị vững mạnh toàn diện; phối hợp địa phương giữ vững ANCT, TTATXH. Đại đội tập
                  trung thực hiện nhiệm vụ huấn luyện, sẵn sàng chiến đấu và chiến đấu.
                </li>
              </ul>
            </section>

            {/* VI. TỔ CHỨC, BIÊN CHẾ CỦA LỮ ĐOÀN */}
            <section id="sec-6" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#115E59] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                VI. TỔ CHỨC, BIÊN CHẾ CỦA LỮ ĐOÀN (THEO TÀI LIỆU GIÁO ÁN)
              </h2>

              {/* 1. Chỉ huy Lữ đoàn */}
              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">1. Chỉ huy Lữ đoàn (06 đồng chí)</h3>
                <div className="overflow-x-auto rounded-xl border border-[#DEC47C] shadow-2xs">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-[#7F1D1D] text-[#FFE898]">
                        <th className="w-14 px-3 py-2 text-center font-bold">STT</th>
                        <th className="px-3 py-2 font-bold">Chức vụ</th>
                        <th className="px-3 py-2 font-bold">Cấp bậc, Họ và tên</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE0B4]">
                      {BRIGADE_COMMANDERS.map((cmd, idx) => (
                        <tr key={cmd.stt} className={idx % 2 === 1 ? 'bg-[#FDF8E8]' : 'bg-white'}>
                          <td className="px-3 py-2 text-center font-mono font-bold tabular-nums text-[#8B1111]">
                            {cmd.stt}
                          </td>
                          <td className="px-3 py-2 text-[#2B2118]">{cmd.role}</td>
                          <td className="px-3 py-2 font-bold text-[#142018]">{cmd.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. Ba cơ quan Lữ đoàn */}
              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">2. Ba cơ quan Lữ đoàn</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {BRIGADE_DEPARTMENTS.map((d) => (
                    <div
                      key={d.dept}
                      className="overflow-hidden rounded-xl border border-[#DEC47C] bg-white shadow-2xs"
                    >
                      <div className="bg-gradient-to-r from-[#7F1D1D] to-[#9E1616] px-3.5 py-2 text-xs font-bold text-[#FFE898]">
                        {d.dept}
                      </div>
                      <ul className="list-disc space-y-1.5 p-3.5 pl-7 text-sm text-[#2B2118]">
                        {d.officers.map((off) => (
                          <li key={off}>{off}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Bốn Tiểu đoàn trực thuộc */}
              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">
                  3. Bốn Tiểu đoàn trực thuộc (và Trung đội Tên lửa tầm thấp A72)
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BRIGADE_BATTALIONS.map((b) => (
                    <div
                      key={b.unit}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E5CE8B] bg-white px-4 py-3 shadow-2xs"
                    >
                      <span className="shrink-0 font-bold text-[#8B1111]">{b.unit}</span>
                      <span className="text-right text-sm text-[#2B2118]">{b.org}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        ) : activeTab === 'army' ? (
          /* ==================== RICH OFFICIAL QĐND VIỆT NAM DOCUMENT ==================== */
          <div className="space-y-7 text-[15px] leading-[1.74] text-[#231D17] sm:text-[15.5px]">
            {/* 4 Jewel-Tone Ceremonial Highlights Strip */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {ARMY_HIGHLIGHTS.map((item) => (
                <div
                  key={item.value}
                  className={`flex flex-col justify-center rounded-2xl border-2 bg-gradient-to-br p-3.5 text-center text-white shadow-md ${item.cardClass}`}
                >
                  {item.label && (
                    <p
                      className={`text-[11px] font-bold tracking-wider uppercase ${item.labelClass}`}
                    >
                      {item.label}
                    </p>
                  )}
                  <p
                    className={`${item.label ? 'mt-1.5' : ''} text-sm font-extrabold tabular-nums text-[#FFFDF5] sm:text-base`}
                  >
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-white/85">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* Quick Section Jump Controls */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E6D39A] bg-[#F7ECD0]/80 p-2.5">
              {ARMY_QUICK_JUMPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="min-h-[38px] rounded-xl border border-[#DEC47C] bg-white px-3 py-1.5 text-xs font-bold text-[#7F1D1D] shadow-2xs transition hover:bg-[#8B1111] hover:text-[#FFE898]"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* I. KHÁI QUÁT SỰ RA ĐỜI VÀ PHÁT TRIỂN */}
            <section id="army-sec-1" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#7F1D1D] via-[#9E1616] to-[#7F1D1D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                I. KHÁI QUÁT SỰ RA ĐỜI VÀ PHÁT TRIỂN CỦA QUÂN ĐỘI NHÂN DÂN VIỆT NAM
              </h2>

              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">
                  1. Sự ra đời và tên gọi qua các thời kỳ
                </h3>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    Ngày <strong>22 tháng 12 năm 1944</strong>, tại{' '}
                    <strong>khu rừng giữa hai tổng Hoàng Hoa Thám và Trần Hưng Đạo</strong> thuộc
                    châu Nguyên Bình, tỉnh Cao Bằng (nay là{' '}
                    <strong>khu rừng Trần Hưng Đạo, xã Tam Kim, huyện Nguyên Bình, tỉnh Cao Bằng</strong>
                    ), <strong>Đội Việt Nam Tuyên truyền giải phóng quân</strong> được thành lập
                    theo Chỉ thị của Chủ tịch Hồ Chí Minh.
                  </li>
                  <li>
                    Đội gồm <strong>34 người</strong>, biên chế thành <strong>3 tiểu đội</strong>,
                    do đồng chí <strong>Hoàng Sâm</strong> làm đội trưởng, đồng chí{' '}
                    <strong>Xích Thắng</strong> làm chính trị viên và có Chi bộ Đảng lãnh đạo. Ngày
                    22 tháng 12 năm 1944 được lấy làm{' '}
                    <strong>Ngày thành lập Quân đội nhân dân Việt Nam</strong>.
                  </li>
                  <li>
                    <strong>Tháng 4 năm 1945</strong>, hợp nhất các tổ chức vũ trang trên cả nước
                    thành <strong>Việt Nam giải phóng quân</strong>.
                  </li>
                  <li>
                    Sau Cách mạng tháng Tám năm 1945, đổi tên thành <strong>Vệ quốc đoàn</strong>,
                    sau đó là <strong>Quân đội quốc gia Việt Nam</strong> (năm 1946) và đến{' '}
                    <strong>năm 1950</strong> đổi tên thành{' '}
                    <strong>Quân đội nhân dân Việt Nam</strong>.
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-[#142018]">2. Quá trình phát triển và chiến đấu</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {ARMY_DEVELOPMENT_STAGES.map((stage) => (
                    <div
                      key={stage.period}
                      className="overflow-hidden rounded-xl border border-[#DEC47C] bg-white shadow-2xs"
                    >
                      <div
                        className={`bg-gradient-to-r px-3.5 py-2 text-xs font-extrabold tracking-wide text-[#FFE898] uppercase ${stage.badgeClass}`}
                      >
                        {stage.period}
                      </div>
                      <p className="p-3.5 text-sm leading-relaxed text-[#2B2118]">{stage.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* II. 9 NÉT TRUYỀN THỐNG TIÊU BIỂU */}
            <section id="army-sec-2" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#92400E] via-[#B45309] to-[#78350F] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFFDF2] shadow-xs sm:text-base">
                II. 9 NÉT TRUYỀN THỐNG TIÊU BIỂU CỦA QUÂN ĐỘI NHÂN DÂN VIỆT NAM
              </h2>

              <div className="rounded-2xl border-2 border-[#D9A726] bg-gradient-to-br from-[#FEF9E7] via-[#FDF2CC] to-[#FCEBB6] p-4 shadow-xs">
                <p className="font-extrabold text-[#8B1111]">
                  Chủ tịch Hồ Chí Minh đã khen ngợi:
                </p>
                <p className="mt-1.5 italic text-[#2B2118]">
                  “Quân đội ta trung với Đảng, hiếu với dân, sẵn sàng chiến đấu, hy sinh, vì độc lập,
                  tự do của Tổ quốc, vì chủ nghĩa xã hội. Nhiệm vụ nào cũng hoàn thành, khó khăn nào
                  cũng vượt qua, kẻ thù nào cũng đánh thắng”.
                </p>
              </div>

              <p>
                Truyền thống vẻ vang của Quân đội nhân dân Việt Nam được thể hiện qua{' '}
                <strong className="text-[#8B1111]">9 nội dung cơ bản</strong> sau:
              </p>

              <div className="space-y-3">
                {ARMY_NINE_TRADITIONS.map((item) => (
                  <div
                    key={item.num}
                    className="overflow-hidden rounded-xl border border-[#E5CE8B] bg-white p-4 shadow-2xs"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B1111] to-[#B71C1C] font-mono text-xs font-extrabold tabular-nums text-[#FFE898] shadow-2xs">
                        {item.num}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-extrabold leading-snug text-[#7F1D1D]">{item.title}</h3>
                        <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#2B2118]">
                          {item.points.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* III. TRÁCH NHIỆM CỦA QUÂN NHÂN TRONG PHÁT HUY TRUYỀN THỐNG */}
            <section id="army-sec-3" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#14532D] via-[#166534] to-[#14532D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                III. TRÁCH NHIỆM CỦA QUÂN NHÂN TRONG PHÁT HUY TRUYỀN THỐNG
              </h2>

              <ol className="list-decimal space-y-2.5 pl-5 text-[#231D17]">
                <li>
                  Đề cao lòng tự hào, tự tôn dân tộc, thấy rõ vinh dự khi là quân nhân trong Quân
                  đội nhân dân Việt Nam, xác định tốt trách nhiệm và phấn đấu hoàn thành nhiệm vụ
                  được giao.
                </li>
                <li>
                  Nhận thức sâu sắc tình hình, yêu cầu nhiệm vụ của cách mạng, quân đội và đơn vị;
                  chủ động khắc phục khó khăn trong những ngày đầu nhập ngũ để nhanh chóng hòa nhập
                  với tập thể.
                </li>
                <li>
                  Thường xuyên học tập và làm theo tư tưởng, đạo đức, phong cách Hồ Chí Minh; phấn
                  đấu thực hiện <strong>5 chuẩn mực cơ bản xứng danh “Bộ đội Cụ Hồ” thời kỳ mới</strong>:
                </li>
              </ol>

              <div className="rounded-2xl border-2 border-[#D9A726] bg-gradient-to-br from-[#FEF9E7] via-[#FDF2CC] to-[#FCEBB6] p-4 shadow-xs">
                <p className="text-xs font-extrabold tracking-wider text-[#8B1111] uppercase">
                  5 chuẩn mực cơ bản xứng danh “Bộ đội Cụ Hồ” thời kỳ mới
                </p>
                <ul className="mt-2.5 space-y-2">
                  {ARMY_FIVE_STANDARDS.map((std, idx) => (
                    <li key={std} className="flex items-start gap-2.5 text-sm text-[#2B2118]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#14532D] font-mono text-[11px] font-bold tabular-nums text-[#FFE898]">
                        {idx + 1}
                      </span>
                      <span>{std}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* IV. 10 LỜI THỀ DANH DỰ & 12 ĐIỀU KỶ LUẬT */}
            <section id="army-sec-4" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#172554] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                IV. MƯỜI LỜI THỀ DANH DỰ VÀ MƯỜI HAI ĐIỀU KỶ LUẬT
              </h2>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="overflow-hidden rounded-xl border border-[#DEC47C] bg-white shadow-2xs">
                  <div className="bg-gradient-to-r from-[#7F1D1D] to-[#9E1616] px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#FFE898] uppercase">
                    Mười lời thề danh dự của quân nhân
                  </div>
                  <ol className="list-decimal space-y-2 p-4 pl-8 text-sm leading-relaxed text-[#2B2118]">
                    {ARMY_TEN_OATHS.map((oath) => (
                      <li key={oath}>{oath}</li>
                    ))}
                  </ol>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#DEC47C] bg-white shadow-2xs">
                  <div className="bg-gradient-to-r from-[#14532D] to-[#166534] px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#FFE898] uppercase">
                    Mười hai điều kỷ luật khi quan hệ với nhân dân
                  </div>
                  <ol className="list-decimal space-y-2 p-4 pl-8 text-sm leading-relaxed text-[#2B2118]">
                    {ARMY_TWELVE_RULES.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* ==================== RICH OFFICIAL QUÂN KHU 3 DOCUMENT ==================== */
          <div className="space-y-7 text-[15px] leading-[1.74] text-[#231D17] sm:text-[15.5px]">
            {/* 4 Jewel-Tone Ceremonial Highlights Strip */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {REGION_HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className={`flex flex-col justify-center rounded-2xl border-2 bg-gradient-to-br p-3.5 text-center text-white shadow-md ${item.cardClass}`}
                >
                  <p className={`text-[11px] font-bold tracking-wider uppercase ${item.labelClass}`}>
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold tabular-nums text-[#FFFDF5] sm:text-base">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-white/85">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* Quick Section Jump Controls */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E6D39A] bg-[#F7ECD0]/80 p-2.5">
              {REGION_QUICK_JUMPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="min-h-[38px] rounded-xl border border-[#DEC47C] bg-white px-3 py-1.5 text-xs font-bold text-[#7F1D1D] shadow-2xs transition hover:bg-[#8B1111] hover:text-[#FFE898]"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* I. KHÁI QUÁT VỀ ĐỊA BÀN VÀ QUÁ TRÌNH HÌNH THÀNH, PHÁT TRIỂN */}
            <section id="region-sec-1" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#14532D] via-[#166534] to-[#14532D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                I. KHÁI QUÁT VỀ ĐỊA BÀN VÀ QUÁ TRÌNH HÌNH THÀNH, PHÁT TRIỂN
              </h2>

              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">
                  1. Vị trí chiến lược và địa bàn Quân khu 3
                </h3>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong>Vị trí chiến lược:</strong> Nằm ở trung tâm Đồng bằng Bắc Bộ, án ngữ
                    Thủ đô, có thế mạnh toàn diện về kinh tế, chính trị, văn hóa – xã hội và quốc
                    phòng – an ninh. Đây là cái nôi của nền văn minh Sông Hồng, vùng đất địa linh
                    nhân kiệt, giàu truyền thống yêu nước, đấu tranh bất khuất, kiên cường chống
                    giặc ngoại xâm.
                  </li>
                  <li>
                    <strong>Địa bàn hành chính (từ tháng 7/2025 đến nay):</strong> Gồm{' '}
                    <strong>04 tỉnh, thành phố</strong> là <strong>Quảng Ninh, Hải Phòng, Hưng Yên
                    và Ninh Bình</strong>; diện tích tự nhiên{' '}
                    <strong className="tabular-nums">15.692,5 km²</strong> (khoảng 16.000 km²), dân
                    số <strong className="tabular-nums">11.001.600 người</strong> (400 xã, phường),
                    có hơn <strong>500 km bờ biển</strong> và gần <strong>2.500 hòn đảo lớn nhỏ</strong>.
                  </li>
                  <li>
                    <strong>Địa điểm đứng chân Bộ Tư lệnh Quân khu 3:</strong> Phường Kiến An, Thành
                    phố Hải Phòng.
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-[#142018]">
                  2. Quá trình hình thành và các mốc lịch sử chính
                </h3>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto rounded-xl border border-[#DEC47C] shadow-2xs md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-[#7F1D1D] text-[#FFE898]">
                        <th className="w-44 px-3.5 py-2.5 font-bold">Mốc thời gian</th>
                        <th className="px-3.5 py-2.5 font-bold">Sự kiện lịch sử nổi bật</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE0B4]">
                      {REGION_HISTORY_MILESTONES.map((row, idx) => (
                        <tr key={row.time} className={idx % 2 === 1 ? 'bg-[#FDF8E8]' : 'bg-white'}>
                          <td className="px-3.5 py-2.5 font-mono text-xs font-bold tabular-nums text-[#8B1111]">
                            {row.time}
                          </td>
                          <td className="px-3.5 py-2.5 text-[#2B2118]">{row.event}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-2.5 md:hidden">
                  {REGION_HISTORY_MILESTONES.map((row) => (
                    <div
                      key={row.time}
                      className="rounded-xl border border-[#E5CE8B] bg-white p-3.5 shadow-2xs"
                    >
                      <p className="font-mono text-xs font-bold tabular-nums text-[#8B1111]">
                        {row.time}
                      </p>
                      <p className="mt-1 text-sm text-[#332A20]">{row.event}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* II. NHIỆM VỤ, TRUYỀN THỐNG VÀ THÀNH TÍCH TIÊU BIỂU */}
            <section id="region-sec-2" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#8B1111] via-[#B91C1C] to-[#7F1D1D] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                II. NHIỆM VỤ, TRUYỀN THỐNG VÀ THÀNH TÍCH TIÊU BIỂU
              </h2>

              <div className="rounded-2xl border-2 border-[#D9A726] bg-gradient-to-br from-[#FEF9E7] via-[#FDF2CC] to-[#FCEBB6] p-4 text-center shadow-xs">
                <p className="text-xs font-bold text-[#78350F]">
                  Truyền thống vẻ vang của Lực lượng vũ trang Quân khu 3
                </p>
                <p className="mt-1 text-base font-extrabold tracking-wide text-[#8B1111] sm:text-lg">
                  “Đoàn kết, Chủ động, Sáng tạo, Hy sinh, Chiến thắng”
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">1. Nhiệm vụ</h3>
                <p>
                  Quân khu 3 thực hiện nhiệm vụ tổ chức, xây dựng, quản lý và chỉ huy huấn luyện lực
                  lượng vũ trang 3 thứ quân chiến đấu bảo vệ các tỉnh vùng Đồng bằng sông Hồng.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-[#142018]">2. Chiến công nổi bật</h3>
                <ul className="list-disc space-y-2.5 pl-5">
                  <li>
                    <strong>Trong hai cuộc kháng chiến chống Pháp và chống Mỹ:</strong> Nhân dân và
                    Lực lượng vũ trang Liên khu 3 đã phối hợp với đơn vị chủ lực đánh hơn{' '}
                    <strong className="tabular-nums text-[#8B1111]">80.600 trận</strong> lớn nhỏ,
                    loại khỏi vòng chiến đấu gần{' '}
                    <strong className="tabular-nums text-[#8B1111]">400.000 tên địch</strong>, phá
                    hủy và thu giữ <strong className="tabular-nums">42.000 súng</strong> các loại
                    cùng hàng trăm ngàn phương tiện chiến tranh.
                  </li>
                  <li>
                    <strong>Trong cuộc chiến đánh trả máy bay, tàu chiến Mỹ:</strong> Đánh{' '}
                    <strong className="tabular-nums text-[#8B1111]">39.450 trận</strong>, bắn rơi{' '}
                    <strong className="tabular-nums text-[#8B1111]">1.526 máy bay Mỹ</strong>, bắt
                    sống nhiều giặc lái; tháo gỡ gần{' '}
                    <strong className="tabular-nums">69.000 quả bom, mìn, thủy lôi</strong>, phá tan
                    chiến dịch phong tỏa đường biển vào cảng Hải Phòng.
                  </li>
                  <li>
                    <strong>Đánh thắng chiến tranh phá hoại và làm nghĩa vụ quốc tế:</strong> Cùng
                    quân và dân miền Bắc làm nên chiến thắng{' '}
                    <strong>“Điện Biên Phủ trên không”</strong> tháng 12/1972; làm tròn trách nhiệm
                    chi viện cho miền Nam ruột thịt và hoàn thành nghĩa vụ quốc tế tại Lào,
                    Campuchia.
                  </li>
                  <li>
                    <strong>Sự hy sinh to lớn:</strong> Trải qua hơn 80 năm xây dựng, chiến đấu và
                    trưởng thành, toàn Quân khu đã có{' '}
                    <strong className="tabular-nums text-[#8B1111]">231.452 liệt sĩ</strong>,{' '}
                    <strong className="tabular-nums">144.141 thương binh</strong> và{' '}
                    <strong className="tabular-nums">71.089 bệnh binh</strong>.
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-[#142018]">3. Phần thưởng cao quý</h3>
                <div className="rounded-xl border border-[#DEC47C] bg-white p-4 shadow-2xs">
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#2B2118]">
                    <li>
                      Được Đảng, Nhà nước trao tặng <strong>02 Huân chương Hồ Chí Minh</strong>,{' '}
                      <strong>02 Huân chương Sao Vàng</strong>,{' '}
                      <strong>Huân chương Quân công hạng Nhất</strong> và{' '}
                      <strong>05 Huân chương Độc lập</strong>.
                    </li>
                    <li>
                      Ngày <strong>28/10/2025</strong> tại Hải Phòng, Quân khu 3 tổ chức Lễ đón nhận{' '}
                      <strong>Huân chương Bảo vệ Tổ quốc hạng Nhất</strong> của Chủ tịch nước nhân
                      kỷ niệm 80 năm Ngày Truyền thống Lực lượng vũ trang Quân khu (31/10/1945 –
                      31/10/2025).
                    </li>
                    <li>
                      Toàn Quân khu có <strong className="tabular-nums text-[#8B1111]">928 tập thể</strong>{' '}
                      và <strong className="tabular-nums text-[#8B1111]">390 cá nhân</strong> được
                      phong tặng, truy tặng danh hiệu <strong>“Anh hùng Lực lượng vũ trang nhân dân”</strong>;
                      hàng ngàn tập thể và cá nhân được tặng thưởng huân, huy chương các loại.
                    </li>
                    <li>
                      Địa bàn Quân khu có <strong className="tabular-nums text-[#8B1111]">20.642 bà mẹ</strong>{' '}
                      được phong tặng, truy tặng danh hiệu <strong>“Bà mẹ Việt Nam Anh hùng”</strong>{' '}
                      (hiện còn 43 mẹ còn sống, Lực lượng vũ trang Quân khu đang phụng dưỡng 05 mẹ).
                    </li>
                    <li>
                      Được Chủ tịch Hồ Chí Minh dành <strong>trên 50 lần về thăm</strong>, cùng nhiều
                      lần đón các đồng chí lãnh đạo Đảng, Nhà nước và Bộ Quốc phòng đến thăm, khen
                      ngợi.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* III. THỦ TRƯỞNG BỘ TƯ LỆNH VÀ CÁC CƠ QUAN QUÂN KHU 3 HIỆN NAY */}
            <section id="region-sec-3" className="scroll-mt-20 space-y-4">
              <h2 className="rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#172554] px-4 py-2.5 text-sm font-extrabold tracking-wide text-[#FFE898] shadow-xs sm:text-base">
                III. THỦ TRƯỞNG BỘ TƯ LỆNH VÀ CÁC CƠ QUAN QUÂN KHU 3 HIỆN NAY
              </h2>

              {/* 1. Thủ trưởng Bộ Tư lệnh Quân khu */}
              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">
                  1. Thủ trưởng Bộ Tư lệnh Quân khu (07 đồng chí)
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#DEC47C] shadow-2xs">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-[#7F1D1D] text-[#FFE898]">
                        <th className="w-14 px-3 py-2 text-center font-bold">STT</th>
                        <th className="px-3 py-2 font-bold">Cấp bậc, Họ và tên</th>
                        <th className="px-3 py-2 font-bold">Chức vụ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE0B4]">
                      {REGION_COMMANDERS.map((cmd, idx) => (
                        <tr key={cmd.stt} className={idx % 2 === 1 ? 'bg-[#FDF8E8]' : 'bg-white'}>
                          <td className="px-3 py-2 text-center font-mono font-bold tabular-nums text-[#8B1111]">
                            {cmd.stt}
                          </td>
                          <td className="px-3 py-2 font-bold text-[#142018]">{cmd.name}</td>
                          <td className="px-3 py-2 text-[#2B2118]">{cmd.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. Thủ trưởng các cơ quan Quân khu */}
              <div className="space-y-2">
                <h3 className="font-bold text-[#142018]">2. Thủ trưởng các cơ quan Quân khu</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {REGION_DEPARTMENTS.map((d) => (
                    <div
                      key={d.dept}
                      className="overflow-hidden rounded-xl border border-[#DEC47C] bg-white shadow-2xs"
                    >
                      <div className="bg-gradient-to-r from-[#14532D] to-[#166534] px-3.5 py-2 text-xs font-bold text-[#FFE898]">
                        {d.dept}
                      </div>
                      <ul className="list-disc space-y-1.5 p-3.5 pl-7 text-sm text-[#2B2118]">
                        {d.officers.map((off) => (
                          <li key={off}>{off}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </motion.section>
    </div>
  );
};
