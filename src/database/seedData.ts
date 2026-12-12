import { LESSONS_1_TO_4, LESSONS_5_TO_8, type SeedLesson } from './seedLessons1to6';
import { LESSONS_9_TO_12 } from './seedLessons7to12';

export interface SeedCategory {
  name: string;
  description: string;
  sortOrder: number;
  lessons: SeedLesson[];
}

export const SAMPLE_POLITICAL_DATA: SeedCategory[] = [
  {
    name: 'Chuyên đề 1: Quốc phòng, an ninh, Biển đảo & Văn hóa “Bộ đội Cụ Hồ” (Bài 1 – 4)',
    description:
      'Gồm 4 bài trọng tâm về tăng cường quốc phòng an ninh, bảo vệ chủ quyền biển đảo – biên giới, tăng cường đoàn kết và phát huy giá trị văn hóa “Bộ đội Cụ Hồ” (60 câu hỏi).',
    sortOrder: 1,
    lessons: LESSONS_1_TO_4,
  },
  {
    name: 'Chuyên đề 2: Xây dựng Quân đội, Nhà nước pháp quyền, Dân tộc – Tôn giáo & Đối ngoại (Bài 5 – 8)',
    description:
      'Gồm 4 bài trọng tâm về xây dựng QĐNDVN cách mạng, chính quy, tinh nhuệ, hiện đại; Nhà nước pháp quyền XHCN; chính sách dân tộc – tôn giáo và đường lối đối ngoại (60 câu hỏi).',
    sortOrder: 2,
    lessons: LESSONS_5_TO_8,
  },
  {
    name: 'Chuyên đề 3: Đối tác – Đối tượng, Phòng chống DBHB, Dân vận & Dự bị động viên (Bài 9 – 12)',
    description:
      'Gồm 4 bài trọng tâm về đối tác – đối tượng, đấu tranh phòng chống “diễn biến hòa bình”, bạo loạn lật đổ, công tác vận động quần chúng và lực lượng dự bị động viên (60 câu hỏi).',
    sortOrder: 3,
    lessons: LESSONS_9_TO_12,
  },
];
