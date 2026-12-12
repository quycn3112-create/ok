import initSqlJs, { type Database, type SqlValue } from 'sql.js';
import type {
  Category,
  DashboardStats,
  ExamDetail,
  ExamMode,
  ExamResult,
  Lesson,
  OptionLabel,
  Question,
  QuestionImportRow,
  SongItem,
  UserProfile,
  VideoItem,
  ZipPackageContent,
} from '../types/domain';
import {
  deleteVideoBlobFromIDB,
  loadSqliteBytesFromIDB,
  saveSqliteBytesToIDB,
} from './indexedDbStorage';
import { SAMPLE_POLITICAL_DATA } from './seedData';

const DEFAULT_ADMIN_PASSWORD = 'admin123';
const DEFAULT_UNIT_TITLE = 'ĐƠN VỊ HỌC TẬP CHÍNH TRỊ';

async function hashText(plain: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(plain);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `plain:${plain}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

async function resolveInitSqlJs(): Promise<typeof initSqlJs> {
  const mod: unknown = initSqlJs;
  if (typeof mod === 'function') return mod as typeof initSqlJs;
  if (mod && typeof mod === 'object') {
    const obj = mod as Record<string, unknown>;
    if (typeof obj.default === 'function') return obj.default as typeof initSqlJs;
    if (typeof obj.Module === 'function') return obj.Module as typeof initSqlJs;
    if (obj.default && typeof obj.default === 'object') {
      const defObj = obj.default as Record<string, unknown>;
      if (typeof defObj.Module === 'function') return defObj.Module as typeof initSqlJs;
    }
  }

  const win = window as unknown as { initSqlJs?: typeof initSqlJs };
  if (typeof win.initSqlJs === 'function') return win.initSqlJs;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/sql-wasm-browser.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Không thể tải trình điều khiển SQLite cục bộ.'));
    document.head.appendChild(script);
  });

  if (typeof win.initSqlJs === 'function') return win.initSqlJs;
  throw new Error('Không thể khởi tạo trình biên dịch SQLite WebAssembly.');
}

export class SqliteRepository {
  private db: Database;

  private constructor(db: Database) {
    this.db = db;
  }

  static async create(): Promise<SqliteRepository> {
    const loader = await resolveInitSqlJs();
    const SQL = await loader({
      locateFile: () => '/sql-wasm.wasm',
    });

    const savedBytes = await loadSqliteBytesFromIDB();
    const db = savedBytes ? new SQL.Database(savedBytes) : new SQL.Database();
    const repo = new SqliteRepository(db);
    await repo.initializeSchemaAndDefaults();
    return repo;
  }

  private async persist(): Promise<void> {
    const bytes = this.db.export();
    await saveSqliteBytesToIDB(bytes);
  }

  private async initializeSchemaAndDefaults(): Promise<void> {
    this.db.run('PRAGMA foreign_keys = ON;');

    this.db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 1,
        is_studied INTEGER NOT NULL DEFAULT 0,
        studied_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL,
        lesson_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        explanation TEXT NOT NULL DEFAULT '',
        difficulty TEXT NOT NULL DEFAULT 'Cơ bản',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
        FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS answers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question_id INTEGER NOT NULL,
        option_label TEXT NOT NULL CHECK(option_label IN ('A', 'B', 'C', 'D')),
        content TEXT NOT NULL,
        is_correct INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        rank TEXT NOT NULL,
        position TEXT NOT NULL,
        unit TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS exam_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        mode TEXT NOT NULL CHECK(mode IN ('lesson', 'category', 'mixed')),
        total_questions INTEGER NOT NULL,
        duration_minutes INTEGER NOT NULL,
        shuffle_questions INTEGER NOT NULL DEFAULT 1,
        shuffle_answers INTEGER NOT NULL DEFAULT 1,
        started_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'in_progress',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS exam_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        correct_count INTEGER NOT NULL,
        wrong_count INTEGER NOT NULL,
        score_100 REAL NOT NULL,
        accuracy_percent REAL NOT NULL,
        elapsed_seconds INTEGER NOT NULL,
        submitted_at TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS exam_details (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        result_id INTEGER NOT NULL,
        question_id INTEGER NOT NULL,
        question_text TEXT NOT NULL,
        selected_option TEXT,
        correct_option TEXT NOT NULL,
        options_json TEXT NOT NULL,
        explanation TEXT NOT NULL DEFAULT '',
        is_correct INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (result_id) REFERENCES exam_results(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS videos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category_name TEXT NOT NULL DEFAULT 'Bài giảng chính trị',
        description TEXT NOT NULL DEFAULT '',
        duration_label TEXT NOT NULL DEFAULT '00:12',
        source_type TEXT NOT NULL DEFAULT 'builtin',
        source_url TEXT NOT NULL DEFAULT '',
        blob_key TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS songs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL DEFAULT '',
        category_name TEXT NOT NULL DEFAULT 'Bài hát quy định trong Quân đội',
        lyrics TEXT NOT NULL DEFAULT '',
        duration_label TEXT NOT NULL DEFAULT '00:24',
        source_type TEXT NOT NULL DEFAULT 'builtin',
        audio_url TEXT NOT NULL DEFAULT '',
        blob_key TEXT,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_lessons_category ON lessons(category_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_questions_lesson ON questions(lesson_id);
      CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category_id);
      CREATE INDEX IF NOT EXISTS idx_answers_question ON answers(question_id);
      CREATE INDEX IF NOT EXISTS idx_exam_results_user ON exam_results(user_id, submitted_at DESC);
      CREATE INDEX IF NOT EXISTS idx_exam_details_result ON exam_details(result_id);
    `);

    const existingPass = this.getSetting('admin_password_hash');
    if (!existingPass) {
      const hashed = await hashText(DEFAULT_ADMIN_PASSWORD);
      await this.setSetting('admin_password_hash', hashed);
    }

    const existingUnitTitle = this.getSetting('unit_title');
    if (!existingUnitTitle) {
      await this.setSetting('unit_title', DEFAULT_UNIT_TITLE);
    }

    const catCount = this.queryScalarNumber('SELECT COUNT(*) AS cnt FROM categories');
    const vidCount = this.queryScalarNumber('SELECT COUNT(*) AS cnt FROM videos');
    const songCount = this.queryScalarNumber('SELECT COUNT(*) AS cnt FROM songs');
    if (catCount === 0 || !this.getSetting('political_12_lessons_migrated_v1')) {
      await this.seedSampleData();
      await this.setSetting('political_12_lessons_migrated_v1', '1');
    }
    if (vidCount === 0) {
      await this.seedBuiltinVideos();
    } else {
      if (!this.getSetting('five_dances_migrated_v1')) {
        this.db.run(
          `DELETE FROM videos
           WHERE source_type = 'builtin'
             AND (source_url LIKE '/videos/bai_giang_%')`
        );
        const existingDances = this.queryScalarNumber(
          `SELECT COUNT(*) AS cnt FROM videos WHERE LOWER(title) LIKE '%vũ điệu%'`
        );
        if (existingDances === 0) {
          await this.seedBuiltinVideos();
        }
        await this.setSetting('five_dances_migrated_v1', '1');
      }

      let videosChanged = false;

      // Auto-upgrade Dance #1 ("Vũ điệu Niềm tin") with official MP4 video
      const dance1VideoUrl =
        '/assets/aistudio/V___i_u_Ni_m_Tin_NH_C_NH_Y_CHU_N_ff830d01.mp4';
      const dance1Description =
        'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nGiai điệu hào hùng, sôi nổi trên nền nhạc Vì nhân dân quên mình, thể hiện niềm tin son sắt của cán bộ, chiến sĩ đối với Đảng, Tổ quốc và Nhân dân.\n\n• Đội hình: Hàng ngang, khối tập thể chuyển hóa đội hình chữ V chiến thắng đầy khí thế.\n• Động tác trọng tâm: Đặt tay lên ngực, giơ tay quyết tâm, bước tiến – lùi đồng đều, dứt khoát theo nhịp hành khúc hiện đại.';

      const firstVideoRows = this.queryRows(
        `SELECT id, title, source_url, blob_key FROM videos ORDER BY id ASC LIMIT 1 OFFSET 0`
      );
      if (firstVideoRows.length > 0) {
        const first = firstVideoRows[0];
        const firstId = Number(first.id);
        const firstTitle = String(first.title ?? '');
        const firstUrl = String(first.source_url ?? '');
        const firstHasBlob = Boolean(first.blob_key);

        if (firstHasBlob || firstUrl !== dance1VideoUrl || !firstTitle.toLowerCase().includes('niềm tin')) {
          this.db.run(
            `UPDATE videos
             SET title = '1. Vũ điệu Niềm tin',
                 category_name = '5 điệu vũ trong sinh hoạt tập thể',
                 description = ?,
                 duration_label = '04:50',
                 source_type = 'builtin',
                 source_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [dance1Description, dance1VideoUrl, firstId]
          );
          videosChanged = true;
        }
      } else {
        this.db.run(
          `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
           VALUES ('1. Vũ điệu Niềm tin', '5 điệu vũ trong sinh hoạt tập thể', ?, '04:50', 'builtin', ?, NULL, ?)`,
          [dance1Description, dance1VideoUrl, nowIso()]
        );
        videosChanged = true;
      }

      // Auto-upgrade Dance #2 ("Vũ điệu Quân dân") with official MP4 video
      const dance2VideoUrl =
        '/assets/aistudio/B_i_2_V___i_u_qu_n_d_n_nh_c_m_a_chu_n_eed7c9ac.mp4';
      const dance2Description =
        'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nNhịp 4/4 sôi nổi, ấm áp, tôn vinh tình đoàn kết gắn bó máu thịt "quân với dân như cá với nước" trên nền nhạc Giải phóng Điện Biên.\n\n• Đội hình: Vòng tròn lớn hoặc kết hợp đơn vị với đoàn viên thanh niên địa phương.\n• Động tác trọng tâm: Bước tiến – lùi nhịp nhàng, xoay giao lưu theo cặp, vỗ tay và nắm tay mở vòng tạo không khí đoàn kết, phấn khởi trong sinh hoạt tập thể.';
      const secondVideoRows = this.queryRows(
        `SELECT id, title, source_url, blob_key FROM videos ORDER BY id ASC LIMIT 1 OFFSET 1`
      );

      if (secondVideoRows.length > 0) {
        const second = secondVideoRows[0];
        const secondId = Number(second.id);
        const secondTitle = String(second.title ?? '');
        const secondUrl = String(second.source_url ?? '');
        const secondHasBlob = Boolean(second.blob_key);

        if (secondHasBlob || secondUrl !== dance2VideoUrl || !secondTitle.toLowerCase().includes('quân dân')) {
          this.db.run(
            `UPDATE videos
             SET title = '2. Vũ điệu Quân dân',
                 category_name = '5 điệu vũ trong sinh hoạt tập thể',
                 description = ?,
                 duration_label = '04:27',
                 source_type = 'builtin',
                 source_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [dance2Description, dance2VideoUrl, secondId]
          );
          videosChanged = true;
        }
      } else {
        this.db.run(
          `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
           VALUES ('2. Vũ điệu Quân dân', '5 điệu vũ trong sinh hoạt tập thể', ?, '04:27', 'builtin', ?, NULL, ?)`,
          [dance2Description, dance2VideoUrl, nowIso()]
        );
        videosChanged = true;
      }

      // Auto-upgrade Dance #3 ("Vũ điệu Hành quân") with official MP4 video
      const dance3VideoUrl =
        '/assets/aistudio/B_i_3_V___i_u_H_nh_Qu_n_NH_C_CHU_N_2b088b53.mp4';
      const dance3Description =
        'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nNhịp hành khúc khỏe khoắn, rộn ràng trên nền liên khúc Trái tim chiến sĩ, Cuộc đời vẫn đẹp sao và Ước mơ chiến sĩ, tái hiện bước chân hành quân rèn luyện và khí thế xung kích của bộ đội.\n\n• Đội hình: Khối tập thể kết hợp đội hình di chuyển hành quân đồng đều.\n• Động tác trọng tâm: Đánh tay dứt khoát theo nhịp bước đều, kết hợp nhún gối, vươn vai và bước ngang đồng loạt đầy sức sống.';

      const thirdVideoRows = this.queryRows(
        `SELECT id, title, source_url, blob_key FROM videos ORDER BY id ASC LIMIT 1 OFFSET 2`
      );
      if (thirdVideoRows.length > 0) {
        const third = thirdVideoRows[0];
        const thirdId = Number(third.id);
        const thirdTitle = String(third.title ?? '');
        const thirdUrl = String(third.source_url ?? '');
        const thirdHasBlob = Boolean(third.blob_key);

        if (thirdHasBlob || thirdUrl !== dance3VideoUrl || !thirdTitle.toLowerCase().includes('hành quân')) {
          this.db.run(
            `UPDATE videos
             SET title = '3. Vũ điệu Hành quân',
                 category_name = '5 điệu vũ trong sinh hoạt tập thể',
                 description = ?,
                 duration_label = '03:26',
                 source_type = 'builtin',
                 source_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [dance3Description, dance3VideoUrl, thirdId]
          );
          videosChanged = true;
        }
      } else {
        this.db.run(
          `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
           VALUES ('3. Vũ điệu Hành quân', '5 điệu vũ trong sinh hoạt tập thể', ?, '03:26', 'builtin', ?, NULL, ?)`,
          [dance3Description, dance3VideoUrl, nowIso()]
        );
        videosChanged = true;
      }

      // Auto-upgrade Dance #4 ("Vũ điệu Lính trẻ") with official MP4 video
      const dance4VideoUrl =
        '/assets/aistudio/B_i_4_V___i_u_L_nh_tr__NH_C_NH_Y_CHU_N_7fdba271.mp4';
      const dance4Description =
        'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nGiai điệu sôi động, trẻ trung trên nền nhạc Thanh niên làm theo lời Bác và Lời hiệu triệu trái tim, khắc họa bản lĩnh, tinh thần xung kích và sức trẻ của cán bộ, chiến sĩ trong đơn vị.\n\n• Đội hình: Hai khối tập thể mở rộng chuyển hóa thành hai vòng tròn giao lưu.\n• Động tác trọng tâm: Bước nhảy mạnh mẽ, vươn tay cao, xoay chuyển đội hình linh hoạt và vỗ tay phối hợp theo nhịp hiện đại.';

      const fourthVideoRows = this.queryRows(
        `SELECT id, title, source_url, blob_key FROM videos ORDER BY id ASC LIMIT 1 OFFSET 3`
      );
      if (fourthVideoRows.length > 0) {
        const fourth = fourthVideoRows[0];
        const fourthId = Number(fourth.id);
        const fourthTitle = String(fourth.title ?? '');
        const fourthUrl = String(fourth.source_url ?? '');
        const fourthHasBlob = Boolean(fourth.blob_key);

        if (fourthHasBlob || fourthUrl !== dance4VideoUrl || !fourthTitle.toLowerCase().includes('lính trẻ')) {
          this.db.run(
            `UPDATE videos
             SET title = '4. Vũ điệu Lính trẻ',
                 category_name = '5 điệu vũ trong sinh hoạt tập thể',
                 description = ?,
                 duration_label = '04:57',
                 source_type = 'builtin',
                 source_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [dance4Description, dance4VideoUrl, fourthId]
          );
          videosChanged = true;
        }
      } else {
        this.db.run(
          `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
           VALUES ('4. Vũ điệu Lính trẻ', '5 điệu vũ trong sinh hoạt tập thể', ?, '04:57', 'builtin', ?, NULL, ?)`,
          [dance4Description, dance4VideoUrl, nowIso()]
        );
        videosChanged = true;
      }

      // Auto-upgrade Dance #5 ("Vũ điệu Hòa bình") with official MP4 video
      const dance5VideoUrl =
        '/assets/aistudio/B_i_5_V___i_u_h_a_b_nh_NH_C_NH_Y_CHU_N_36d82e31.mp4';
      const dance5Description =
        'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nLiên khúc sôi nổi, hào hùng trên nền nhạc Nối vòng tay lớn, Hát mãi khúc quân hành và Như có Bác Hồ trong ngày vui đại thắng, lan tỏa khát vọng hòa bình, đoàn kết và hữu nghị.\n\n• Đội hình: Hàng ngang tập thể mở rộng kết hợp vòng tròn giao lưu.\n• Động tác trọng tâm: Bước nhảy đồng đều, khỏe khoắn kết hợp vươn tay cao, tạo hình trái tim và vẫy tay hòa bình đầy khí thế.';

      const fifthVideoRows = this.queryRows(
        `SELECT id, title, source_url, blob_key FROM videos ORDER BY id ASC LIMIT 1 OFFSET 4`
      );
      if (fifthVideoRows.length > 0) {
        const fifth = fifthVideoRows[0];
        const fifthId = Number(fifth.id);
        const fifthTitle = String(fifth.title ?? '');
        const fifthUrl = String(fifth.source_url ?? '');
        const fifthHasBlob = Boolean(fifth.blob_key);

        if (fifthHasBlob || fifthUrl !== dance5VideoUrl || !fifthTitle.toLowerCase().includes('hòa bình')) {
          this.db.run(
            `UPDATE videos
             SET title = '5. Vũ điệu Hòa bình',
                 category_name = '5 điệu vũ trong sinh hoạt tập thể',
                 description = ?,
                 duration_label = '05:14',
                 source_type = 'builtin',
                 source_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [dance5Description, dance5VideoUrl, fifthId]
          );
          videosChanged = true;
        }
      } else {
        this.db.run(
          `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
           VALUES ('5. Vũ điệu Hòa bình', '5 điệu vũ trong sinh hoạt tập thể', ?, '05:14', 'builtin', ?, NULL, ?)`,
          [dance5Description, dance5VideoUrl, nowIso()]
        );
        videosChanged = true;
      }

      if (videosChanged) {
        await this.persist();
      }
    }
    if (songCount === 0) {
      await this.seedBuiltinSongs();
    } else {
      // Auto-upgrade builtin Song 1 ("Tiến quân ca") & Song 2 ("Quốc tế ca") to Karaoke MP4 (video + audio, no lyrics block)
      const song1KaraokeUrl =
        '/assets/aistudio/B_i_1._Ti_n_qu_n_ca_-_Karaoke_15_b_i_h_t_quy___nh_trong_Qu_n___i_acab9677.mp4';
      const song2KaraokeUrl = '/assets/aistudio/Qu_c_t__ca_Karaoke_b1f1cc7f.mp4';

      this.db.run(
        `UPDATE songs
         SET source_type = 'builtin',
             audio_url = ?,
             lyrics = '',
             duration_label = '01:57'
         WHERE blob_key IS NULL
           AND (
             LOWER(title) LIKE '%tiến quân ca%'
             OR LOWER(title) LIKE '%quốc ca%'
             OR id = (SELECT MIN(id) FROM songs WHERE source_type = 'builtin')
           )
           AND (audio_url != ? OR lyrics != '')`,
        [song1KaraokeUrl, song1KaraokeUrl]
      );

      const secondSongRows = this.queryRows(
        `SELECT id, title, audio_url, blob_key, lyrics FROM songs ORDER BY id ASC LIMIT 1 OFFSET 1`
      );
      if (secondSongRows.length > 0) {
        const second = secondSongRows[0];
        const secondId = Number(second.id);
        const secondHasBlob = Boolean(second.blob_key);
        const secondAudioUrl = String(second.audio_url ?? '');
        const secondTitle = String(second.title ?? '');
        const secondLyrics = String(second.lyrics ?? '');
        if (!secondHasBlob && (secondAudioUrl !== song2KaraokeUrl || secondLyrics !== '')) {
          this.db.run(
            `UPDATE songs
             SET title = 'Quốc tế ca',
                 author = 'Pierre De Geyter · Eugène Pottier',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '01:55',
                 source_type = 'builtin',
                 audio_url = ?
             WHERE id = ?`,
            [song2KaraokeUrl, secondId]
          );
          if (secondTitle.toLowerCase().includes('vì nhân dân quên mình')) {
            const existsVnd = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) LIKE '%vì nhân dân quên mình%'`
            );
            if (existsVnd === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, '00:24', 'builtin', '/audio/nhac_quan_hanh_2.mp3', NULL, ?)`,
                [
                  'Vì nhân dân quên mình',
                  'Doãn Quang Khải',
                  '15 bài hát quy định trong Quân đội',
                  'Vì nhân dân quên mình, vì nhân dân hy sinh,\nAnh em ơi vì nhân dân quên mình.\nĐoàn vệ quốc chúng ta ở nhân dân mà ra,\nĐược dân mến được dân tin muôn phần.\n\nThề suốt đời suốt đời bảo vệ Tổ quốc,\nQuân với dân một lòng không phân chia.\nDù gian lao không sờn lòng,\nQuyết chiến thắng, vững bước tiến lên!',
                  nowIso(),
                ]
              );
            }
          }
        }
      }

      const song3KaraokeUrl =
        '/assets/aistudio/CH_O_M_NG___NG_C_NG_S_N_VI_T_NAM_-_B_N_CHU_N_T_NG_C_C_CH_NH_TR__-_KARAOKE_B_I_H_T_QUY___NH_KH_NG_L_I_4e968e9a.mp4';
      const thirdSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 2`
      );
      if (thirdSongRows.length > 0) {
        const third = thirdSongRows[0];
        const thirdId = Number(third.id);
        const thirdHasBlob = Boolean(third.blob_key);
        const thirdAudioUrl = String(third.audio_url ?? '');
        const thirdTitle = String(third.title ?? '');
        const thirdLyrics = String(third.lyrics ?? '');
        if (thirdHasBlob || thirdAudioUrl !== song3KaraokeUrl || thirdLyrics !== '') {
          this.db.run(
            `UPDATE songs
             SET title = 'Chào mừng Đảng Cộng sản Việt Nam',
                 author = 'Đỗ Minh',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '02:40',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song3KaraokeUrl, thirdId]
          );
          const prevTitleLower = thirdTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('chào mừng đảng')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  thirdTitle,
                  String(third.author ?? ''),
                  String(third.category_name ?? '15 bài hát quy định trong Quân đội'),
                  thirdLyrics,
                  String(third.duration_label ?? '00:24'),
                  thirdAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Chào mừng Đảng Cộng sản Việt Nam', 'Đỗ Minh', '15 bài hát quy định trong Quân đội', '', '02:40', 'builtin', ?, NULL, ?)`,
          [song3KaraokeUrl, nowIso()]
        );
      }

      const song4KaraokeUrl =
        '/assets/aistudio/H_t_m_i_kh_c_qu_n_h_nh_-_Karaoke_QK7_024883e3.mp4';
      const fourthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 3`
      );
      if (fourthSongRows.length > 0) {
        const fourth = fourthSongRows[0];
        const fourthId = Number(fourth.id);
        const fourthHasBlob = Boolean(fourth.blob_key);
        const fourthAudioUrl = String(fourth.audio_url ?? '');
        const fourthTitle = String(fourth.title ?? '');
        const fourthLyrics = String(fourth.lyrics ?? '');
        if (fourthHasBlob || fourthAudioUrl !== song4KaraokeUrl || fourthLyrics !== '') {
          // Remove any duplicate older "Hát mãi khúc quân hành" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%hát mãi khúc quân hành%' AND blob_key IS NULL`,
            [fourthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Hát mãi khúc quân hành',
                 author = 'Diệp Minh Tuyền',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:34',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song4KaraokeUrl, fourthId]
          );
          const prevTitleLower = fourthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('hát mãi khúc quân hành')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  fourthTitle,
                  String(fourth.author ?? ''),
                  String(fourth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  fourthLyrics,
                  String(fourth.duration_label ?? '00:24'),
                  fourthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Hát mãi khúc quân hành', 'Diệp Minh Tuyền', '15 bài hát quy định trong Quân đội', '', '03:34', 'builtin', ?, NULL, ?)`,
          [song4KaraokeUrl, nowIso()]
        );
      }

      const song5KaraokeUrl =
        '/assets/aistudio/V__nh_n_d_n_qu_n_m_nh_-_Karaoke_aaac6c57.mp4';
      const fifthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 4`
      );
      if (fifthSongRows.length > 0) {
        const fifth = fifthSongRows[0];
        const fifthId = Number(fifth.id);
        const fifthHasBlob = Boolean(fifth.blob_key);
        const fifthAudioUrl = String(fifth.audio_url ?? '');
        const fifthTitle = String(fifth.title ?? '');
        const fifthLyrics = String(fifth.lyrics ?? '');
        if (fifthHasBlob || fifthAudioUrl !== song5KaraokeUrl || fifthLyrics !== '') {
          // Remove any duplicate older "Vì nhân dân quên mình" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%vì nhân dân quên mình%' AND blob_key IS NULL`,
            [fifthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Vì nhân dân quên mình',
                 author = 'Doãn Quang Khải',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:51',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song5KaraokeUrl, fifthId]
          );
          const prevTitleLower = fifthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('vì nhân dân quên mình')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  fifthTitle,
                  String(fifth.author ?? ''),
                  String(fifth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  fifthLyrics,
                  String(fifth.duration_label ?? '00:24'),
                  fifthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Vì nhân dân quên mình', 'Doãn Quang Khải', '15 bài hát quy định trong Quân đội', '', '03:51', 'builtin', ?, NULL, ?)`,
          [song5KaraokeUrl, nowIso()]
        );
      }

      const song6KaraokeUrl =
        '/assets/aistudio/B_c__ang_C_ng_Ch_ng_Ch_u_H_nh_Qu_n_T_p_Ca_Qu_n_Khu_7_Karaoke_HD_Full_Beat_8098893e.mp4';
      const sixthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 5`
      );
      if (sixthSongRows.length > 0) {
        const sixth = sixthSongRows[0];
        const sixthId = Number(sixth.id);
        const sixthHasBlob = Boolean(sixth.blob_key);
        const sixthAudioUrl = String(sixth.audio_url ?? '');
        const sixthTitle = String(sixth.title ?? '');
        const sixthLyrics = String(sixth.lyrics ?? '');
        if (sixthHasBlob || sixthAudioUrl !== song6KaraokeUrl || sixthLyrics !== '') {
          // Remove any duplicate older "Bác đang cùng chúng cháu hành quân" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%bác đang cùng chúng cháu hành quân%' AND blob_key IS NULL`,
            [sixthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Bác đang cùng chúng cháu hành quân',
                 author = 'Huy Thục',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:57',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song6KaraokeUrl, sixthId]
          );
          const prevTitleLower = sixthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('bác đang cùng chúng cháu hành quân')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  sixthTitle,
                  String(sixth.author ?? ''),
                  String(sixth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  sixthLyrics,
                  String(sixth.duration_label ?? '00:24'),
                  sixthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Bác đang cùng chúng cháu hành quân', 'Huy Thục', '15 bài hát quy định trong Quân đội', '', '03:57', 'builtin', ?, NULL, ?)`,
          [song6KaraokeUrl, nowIso()]
        );
      }

      const song7KaraokeUrl =
        '/assets/aistudio/Karaoke_Ti_n_B__c_D__i_Qu_n_Ky_Nhac_Va_L_i_Doan_Nho_Design_Khang_Nguyen_d8746ea1.mp4';
      const seventhSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 6`
      );
      if (seventhSongRows.length > 0) {
        const seventh = seventhSongRows[0];
        const seventhId = Number(seventh.id);
        const seventhHasBlob = Boolean(seventh.blob_key);
        const seventhAudioUrl = String(seventh.audio_url ?? '');
        const seventhTitle = String(seventh.title ?? '');
        const seventhLyrics = String(seventh.lyrics ?? '');
        if (seventhHasBlob || seventhAudioUrl !== song7KaraokeUrl || seventhLyrics !== '') {
          // Remove any duplicate older "Tiến bước dưới quân kỳ" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%tiến bước dưới quân kỳ%' AND blob_key IS NULL`,
            [seventhId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Tiến bước dưới quân kỳ',
                 author = 'Doãn Nho',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:03',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song7KaraokeUrl, seventhId]
          );
          const prevTitleLower = seventhTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('tiến bước dưới quân kỳ')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  seventhTitle,
                  String(seventh.author ?? ''),
                  String(seventh.category_name ?? '15 bài hát quy định trong Quân đội'),
                  seventhLyrics,
                  String(seventh.duration_label ?? '00:24'),
                  seventhAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Tiến bước dưới quân kỳ', 'Doãn Nho', '15 bài hát quy định trong Quân đội', '', '03:03', 'builtin', ?, NULL, ?)`,
          [song7KaraokeUrl, nowIso()]
        );
      }

      const song8KaraokeUrl =
        '/assets/aistudio/Nh__c__B_c_H__trong_ng_y_vui___i_th_ng_karaoke_dc41db99.mp4';
      const eighthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 7`
      );
      if (eighthSongRows.length > 0) {
        const eighth = eighthSongRows[0];
        const eighthId = Number(eighth.id);
        const eighthHasBlob = Boolean(eighth.blob_key);
        const eighthAudioUrl = String(eighth.audio_url ?? '');
        const eighthTitle = String(eighth.title ?? '');
        const eighthLyrics = String(eighth.lyrics ?? '');
        if (eighthHasBlob || eighthAudioUrl !== song8KaraokeUrl || eighthLyrics !== '') {
          // Remove any duplicate older "Như có Bác Hồ trong ngày vui đại thắng" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%như có bác hồ%' AND blob_key IS NULL`,
            [eighthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Như có Bác Hồ trong ngày vui đại thắng',
                 author = 'Phạm Tuyên',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '01:38',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song8KaraokeUrl, eighthId]
          );
          const prevTitleLower = eighthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('như có bác hồ')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  eighthTitle,
                  String(eighth.author ?? ''),
                  String(eighth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  eighthLyrics,
                  String(eighth.duration_label ?? '00:24'),
                  eighthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Như có Bác Hồ trong ngày vui đại thắng', 'Phạm Tuyên', '15 bài hát quy định trong Quân đội', '', '01:38', 'builtin', ?, NULL, ?)`,
          [song8KaraokeUrl, nowIso()]
        );
      }

      const song9KaraokeUrl =
        '/assets/aistudio/Karaoke_T__QU_C_TRONG_TIM_-_S_ng_t_c-_Tr_n_Qu_c___t_71d93fa1.mp4';
      const ninthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 8`
      );
      if (ninthSongRows.length > 0) {
        const ninth = ninthSongRows[0];
        const ninthId = Number(ninth.id);
        const ninthHasBlob = Boolean(ninth.blob_key);
        const ninthAudioUrl = String(ninth.audio_url ?? '');
        const ninthTitle = String(ninth.title ?? '');
        const ninthLyrics = String(ninth.lyrics ?? '');
        if (ninthHasBlob || ninthAudioUrl !== song9KaraokeUrl || ninthLyrics !== '') {
          // Remove any duplicate older "Tổ quốc trong tim" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%tổ quốc trong tim%' AND blob_key IS NULL`,
            [ninthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Tổ quốc trong tim',
                 author = 'Trần Quốc Đạt',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '04:17',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song9KaraokeUrl, ninthId]
          );
          const prevTitleLower = ninthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('tổ quốc trong tim')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  ninthTitle,
                  String(ninth.author ?? ''),
                  String(ninth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  ninthLyrics,
                  String(ninth.duration_label ?? '00:24'),
                  ninthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Tổ quốc trong tim', 'Trần Quốc Đạt', '15 bài hát quy định trong Quân đội', '', '04:17', 'builtin', ?, NULL, ?)`,
          [song9KaraokeUrl, nowIso()]
        );
      }

      const song10KaraokeUrl =
        '/assets/aistudio/Karaoke___c_m__chi_n_s__H__1_t_ng__1__72ad1d01.mp4';
      const tenthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 9`
      );
      if (tenthSongRows.length > 0) {
        const tenth = tenthSongRows[0];
        const tenthId = Number(tenth.id);
        const tenthHasBlob = Boolean(tenth.blob_key);
        const tenthAudioUrl = String(tenth.audio_url ?? '');
        const tenthTitle = String(tenth.title ?? '');
        const tenthLyrics = String(tenth.lyrics ?? '');
        if (tenthHasBlob || tenthAudioUrl !== song10KaraokeUrl || tenthLyrics !== '') {
          // Remove any duplicate older "Ước mơ chiến sĩ" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%ước mơ chiến sĩ%' AND blob_key IS NULL`,
            [tenthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Ước mơ chiến sĩ',
                 author = 'Lưu Hà An',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:30',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song10KaraokeUrl, tenthId]
          );
          const prevTitleLower = tenthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('ước mơ chiến sĩ')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  tenthTitle,
                  String(tenth.author ?? ''),
                  String(tenth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  tenthLyrics,
                  String(tenth.duration_label ?? '00:24'),
                  tenthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Ước mơ chiến sĩ', 'Lưu Hà An', '15 bài hát quy định trong Quân đội', '', '03:30', 'builtin', ?, NULL, ?)`,
          [song10KaraokeUrl, nowIso()]
        );
      }

      const song11KaraokeUrl =
        '/assets/aistudio/Karaoke_Tr_i_tim_chi_n_s___1__bf81cbfb.mp4';
      const eleventhSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 10`
      );
      if (eleventhSongRows.length > 0) {
        const eleventh = eleventhSongRows[0];
        const eleventhId = Number(eleventh.id);
        const eleventhHasBlob = Boolean(eleventh.blob_key);
        const eleventhAudioUrl = String(eleventh.audio_url ?? '');
        const eleventhTitle = String(eleventh.title ?? '');
        const eleventhLyrics = String(eleventh.lyrics ?? '');
        if (eleventhHasBlob || eleventhAudioUrl !== song11KaraokeUrl || eleventhLyrics !== '') {
          // Remove any duplicate older "Trái tim chiến sĩ" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%trái tim chiến sĩ%' AND blob_key IS NULL`,
            [eleventhId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Trái tim chiến sĩ',
                 author = 'Trần Viết Được',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '04:09',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song11KaraokeUrl, eleventhId]
          );
          const prevTitleLower = eleventhTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('trái tim chiến sĩ')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  eleventhTitle,
                  String(eleventh.author ?? ''),
                  String(eleventh.category_name ?? '15 bài hát quy định trong Quân đội'),
                  eleventhLyrics,
                  String(eleventh.duration_label ?? '00:24'),
                  eleventhAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Trái tim chiến sĩ', 'Trần Viết Được', '15 bài hát quy định trong Quân đội', '', '04:09', 'builtin', ?, NULL, ?)`,
          [song11KaraokeUrl, nowIso()]
        );
      }

      const song12KaraokeUrl =
        '/assets/aistudio/Thanh_ni_n_l_m_theo_l_i_B_c_II__o_n_ca_II_Karaoke_II_Beat_2350a18b.mp4';
      const twelfthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 11`
      );
      if (twelfthSongRows.length > 0) {
        const twelfth = twelfthSongRows[0];
        const twelfthId = Number(twelfth.id);
        const twelfthHasBlob = Boolean(twelfth.blob_key);
        const twelfthAudioUrl = String(twelfth.audio_url ?? '');
        const twelfthTitle = String(twelfth.title ?? '');
        const twelfthLyrics = String(twelfth.lyrics ?? '');
        if (twelfthHasBlob || twelfthAudioUrl !== song12KaraokeUrl || twelfthLyrics !== '') {
          // Remove any duplicate older "Thanh niên làm theo lời Bác" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND (LOWER(title) LIKE '%thanh niên làm theo lời bác%' OR LOWER(title) LIKE '%đoàn ca%') AND blob_key IS NULL`,
            [twelfthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Thanh niên làm theo lời Bác',
                 author = 'Hoàng Hà',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '02:22',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song12KaraokeUrl, twelfthId]
          );
          const prevTitleLower = twelfthTitle.toLowerCase();
          if (
            prevTitleLower &&
            !prevTitleLower.includes('thanh niên làm theo lời bác') &&
            !prevTitleLower.includes('đoàn ca')
          ) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  twelfthTitle,
                  String(twelfth.author ?? ''),
                  String(twelfth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  twelfthLyrics,
                  String(twelfth.duration_label ?? '00:24'),
                  twelfthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Thanh niên làm theo lời Bác', 'Hoàng Hà', '15 bài hát quy định trong Quân đội', '', '02:22', 'builtin', ?, NULL, ?)`,
          [song12KaraokeUrl, nowIso()]
        );
      }

      const song13KaraokeUrl =
        '/assets/aistudio/Karaoke_-_Cu_c___i_v_n___p_sao_-__Beat_chu_n__-_Yeucahat.mobi_cb5cead9.mp4';
      const thirteenthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 12`
      );
      if (thirteenthSongRows.length > 0) {
        const thirteenth = thirteenthSongRows[0];
        const thirteenthId = Number(thirteenth.id);
        const thirteenthHasBlob = Boolean(thirteenth.blob_key);
        const thirteenthAudioUrl = String(thirteenth.audio_url ?? '');
        const thirteenthTitle = String(thirteenth.title ?? '');
        const thirteenthLyrics = String(thirteenth.lyrics ?? '');
        if (thirteenthHasBlob || thirteenthAudioUrl !== song13KaraokeUrl || thirteenthLyrics !== '') {
          // Remove any duplicate older "Cuộc đời vẫn đẹp sao" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%cuộc đời vẫn đẹp sao%' AND blob_key IS NULL`,
            [thirteenthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Cuộc đời vẫn đẹp sao',
                 author = 'Phan Huỳnh Điểu · Dương Hương Ly',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:27',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song13KaraokeUrl, thirteenthId]
          );
          const prevTitleLower = thirteenthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('cuộc đời vẫn đẹp sao')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  thirteenthTitle,
                  String(thirteenth.author ?? ''),
                  String(thirteenth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  thirteenthLyrics,
                  String(thirteenth.duration_label ?? '00:24'),
                  thirteenthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Cuộc đời vẫn đẹp sao', 'Phan Huỳnh Điểu · Dương Hương Ly', '15 bài hát quy định trong Quân đội', '', '03:27', 'builtin', ?, NULL, ?)`,
          [song13KaraokeUrl, nowIso()]
        );
      }

      const song14KaraokeUrl =
        '/assets/aistudio/Karaoke_-_Gi_i_ph_ng__i_n_Bi_n_749da03c.mp4';
      const fourteenthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 13`
      );
      if (fourteenthSongRows.length > 0) {
        const fourteenth = fourteenthSongRows[0];
        const fourteenthId = Number(fourteenth.id);
        const fourteenthHasBlob = Boolean(fourteenth.blob_key);
        const fourteenthAudioUrl = String(fourteenth.audio_url ?? '');
        const fourteenthTitle = String(fourteenth.title ?? '');
        const fourteenthLyrics = String(fourteenth.lyrics ?? '');
        if (fourteenthHasBlob || fourteenthAudioUrl !== song14KaraokeUrl || fourteenthLyrics !== '') {
          // Remove any duplicate older "Giải phóng Điện Biên" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND (LOWER(title) LIKE '%giải phóng điện biên%' OR LOWER(title) LIKE '%chiến thắng điện biên%') AND blob_key IS NULL`,
            [fourteenthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Giải phóng Điện Biên',
                 author = 'Đỗ Nhuận',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '03:05',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song14KaraokeUrl, fourteenthId]
          );
          const prevTitleLower = fourteenthTitle.toLowerCase();
          if (
            prevTitleLower &&
            !prevTitleLower.includes('giải phóng điện biên') &&
            !prevTitleLower.includes('chiến thắng điện biên')
          ) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  fourteenthTitle,
                  String(fourteenth.author ?? ''),
                  String(fourteenth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  fourteenthLyrics,
                  String(fourteenth.duration_label ?? '00:24'),
                  fourteenthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Giải phóng Điện Biên', 'Đỗ Nhuận', '15 bài hát quy định trong Quân đội', '', '03:05', 'builtin', ?, NULL, ?)`,
          [song14KaraokeUrl, nowIso()]
        );
      }

      const song15KaraokeUrl =
        '/assets/aistudio/B_i_4._Ca_ng_i_H__Ch__t_ch_-_Karaoke_15_b_i_h_t_quy___nh_trong_Qu_n___i_115732ab.mp4';
      const fifteenthSongRows = this.queryRows(
        `SELECT id, title, author, category_name, lyrics, duration_label, audio_url, blob_key
         FROM songs ORDER BY id ASC LIMIT 1 OFFSET 14`
      );
      if (fifteenthSongRows.length > 0) {
        const fifteenth = fifteenthSongRows[0];
        const fifteenthId = Number(fifteenth.id);
        const fifteenthHasBlob = Boolean(fifteenth.blob_key);
        const fifteenthAudioUrl = String(fifteenth.audio_url ?? '');
        const fifteenthTitle = String(fifteenth.title ?? '');
        const fifteenthLyrics = String(fifteenth.lyrics ?? '');
        if (fifteenthHasBlob || fifteenthAudioUrl !== song15KaraokeUrl || fifteenthLyrics !== '') {
          // Remove any duplicate older "Ca ngợi Hồ Chủ tịch" row at another ID
          this.db.run(
            `DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%ca ngợi hồ chủ tịch%' AND blob_key IS NULL`,
            [fifteenthId]
          );
          this.db.run(
            `UPDATE songs
             SET title = 'Ca ngợi Hồ Chủ tịch',
                 author = 'Lưu Hữu Phước · Nguyễn Đình Thi',
                 category_name = '15 bài hát quy định trong Quân đội',
                 lyrics = '',
                 duration_label = '04:42',
                 source_type = 'builtin',
                 audio_url = ?,
                 blob_key = NULL
             WHERE id = ?`,
            [song15KaraokeUrl, fifteenthId]
          );
          const prevTitleLower = fifteenthTitle.toLowerCase();
          if (prevTitleLower && !prevTitleLower.includes('ca ngợi hồ chủ tịch')) {
            const existsPrev = this.queryScalarNumber(
              `SELECT COUNT(*) AS cnt FROM songs WHERE LOWER(title) = ?`,
              [prevTitleLower]
            );
            if (existsPrev === 0) {
              this.db.run(
                `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
                 VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
                [
                  fifteenthTitle,
                  String(fifteenth.author ?? ''),
                  String(fifteenth.category_name ?? '15 bài hát quy định trong Quân đội'),
                  fifteenthLyrics,
                  String(fifteenth.duration_label ?? '00:24'),
                  fifteenthAudioUrl,
                  nowIso(),
                ]
              );
            }
          }
        }
      } else {
        this.db.run(
          `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
           VALUES ('Ca ngợi Hồ Chủ tịch', 'Lưu Hữu Phước · Nguyễn Đình Thi', '15 bài hát quy định trong Quân đội', '', '04:42', 'builtin', ?, NULL, ?)`,
          [song15KaraokeUrl, nowIso()]
        );
      }

      await this.persist();
    }
  }

  private queryScalarNumber(sql: string, params?: SqlValue[]): number {
    const stmt = this.db.prepare(sql);
    if (params) stmt.bind(params);
    let val = 0;
    if (stmt.step()) {
      const row = stmt.getAsObject();
      const firstKey = Object.keys(row)[0];
      val = Number(row[firstKey] ?? 0);
    }
    stmt.free();
    return val;
  }

  private queryRows(sql: string, params?: SqlValue[]): Record<string, SqlValue>[] {
    const stmt = this.db.prepare(sql);
    if (params) stmt.bind(params);
    const rows: Record<string, SqlValue>[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
  }

  private lastInsertId(): number {
    return this.queryScalarNumber('SELECT last_insert_rowid() AS id');
  }

  getSetting(key: string): string | null {
    const rows = this.queryRows('SELECT value FROM app_settings WHERE key = ?', [key]);
    return rows.length > 0 ? String(rows[0].value) : null;
  }

  async setSetting(key: string, value: string): Promise<void> {
    this.db.run(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      [key, value, nowIso()]
    );
    await this.persist();
  }

  async verifyAdminPassword(password: string): Promise<boolean> {
    const storedHash = this.getSetting('admin_password_hash');
    if (!storedHash) return password === DEFAULT_ADMIN_PASSWORD;
    const candidate = await hashText(password);
    return candidate === storedHash;
  }

  async updateAdminPassword(newPassword: string): Promise<void> {
    const hashed = await hashText(newPassword);
    await this.setSetting('admin_password_hash', hashed);
  }

  async seedSampleData(): Promise<void> {
    const now = nowIso();
    this.db.run('BEGIN TRANSACTION;');
    try {
      this.db.run('DELETE FROM answers;');
      this.db.run('DELETE FROM questions;');
      this.db.run('DELETE FROM lessons;');
      this.db.run('DELETE FROM categories;');

      for (const cat of SAMPLE_POLITICAL_DATA) {
        this.db.run(
          `INSERT INTO categories (name, description, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?)`,
          [cat.name, cat.description, cat.sortOrder, now, now]
        );
        const categoryId = this.lastInsertId();

        for (const lesson of cat.lessons) {
          this.db.run(
            `INSERT INTO lessons (category_id, title, content, sort_order, is_studied, studied_at, created_at, updated_at)
             VALUES (?, ?, ?, ?, 0, NULL, ?, ?)`,
            [categoryId, lesson.title, lesson.content, lesson.sortOrder, now, now]
          );
          const lessonId = this.lastInsertId();

          for (const q of lesson.questions) {
            this.db.run(
              `INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [categoryId, lessonId, q.content, q.explanation, q.difficulty, now, now]
            );
            const questionId = this.lastInsertId();

            (['A', 'B', 'C', 'D'] as OptionLabel[]).forEach((label) => {
              this.db.run(
                `INSERT INTO answers (question_id, option_label, content, is_correct)
                 VALUES (?, ?, ?, ?)`,
                [questionId, label, q.options[label], q.correctOption === label ? 1 : 0]
              );
            });
          }
        }
      }
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }
    await this.persist();
  }

  async seedBuiltinVideos(): Promise<void> {
    const now = nowIso();
    const fiveDances = [
      {
        title: '1. Vũ điệu Niềm tin',
        categoryName: '5 điệu vũ trong sinh hoạt tập thể',
        description:
          'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nGiai điệu hào hùng, sôi nổi trên nền nhạc Vì nhân dân quên mình, thể hiện niềm tin son sắt của cán bộ, chiến sĩ đối với Đảng, Tổ quốc và Nhân dân.\n\n• Đội hình: Hàng ngang, khối tập thể chuyển hóa đội hình chữ V chiến thắng đầy khí thế.\n• Động tác trọng tâm: Đặt tay lên ngực, giơ tay quyết tâm, bước tiến – lùi đồng đều, dứt khoát theo nhịp hành khúc hiện đại.',
        durationLabel: '04:50',
        sourceType: 'builtin',
        sourceUrl: '/assets/aistudio/V___i_u_Ni_m_Tin_NH_C_NH_Y_CHU_N_ff830d01.mp4',
      },
      {
        title: '2. Vũ điệu Quân dân',
        categoryName: '5 điệu vũ trong sinh hoạt tập thể',
        description:
          'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nNhịp 4/4 sôi nổi, ấm áp, tôn vinh tình đoàn kết gắn bó máu thịt "quân với dân như cá với nước" trên nền nhạc Giải phóng Điện Biên.\n\n• Đội hình: Vòng tròn lớn hoặc kết hợp đơn vị với đoàn viên thanh niên địa phương.\n• Động tác trọng tâm: Bước tiến – lùi nhịp nhàng, xoay giao lưu theo cặp, vỗ tay và nắm tay mở vòng tạo không khí đoàn kết, phấn khởi trong sinh hoạt tập thể.',
        durationLabel: '04:27',
        sourceType: 'builtin',
        sourceUrl: '/assets/aistudio/B_i_2_V___i_u_qu_n_d_n_nh_c_m_a_chu_n_eed7c9ac.mp4',
      },
      {
        title: '3. Vũ điệu Hành quân',
        categoryName: '5 điệu vũ trong sinh hoạt tập thể',
        description:
          'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nNhịp hành khúc khỏe khoắn, rộn ràng trên nền liên khúc Trái tim chiến sĩ, Cuộc đời vẫn đẹp sao và Ước mơ chiến sĩ, tái hiện bước chân hành quân rèn luyện và khí thế xung kích của bộ đội.\n\n• Đội hình: Khối tập thể kết hợp đội hình di chuyển hành quân đồng đều.\n• Động tác trọng tâm: Đánh tay dứt khoát theo nhịp bước đều, kết hợp nhún gối, vươn vai và bước ngang đồng loạt đầy sức sống.',
        durationLabel: '03:26',
        sourceType: 'builtin',
        sourceUrl: '/assets/aistudio/B_i_3_V___i_u_H_nh_Qu_n_NH_C_CHU_N_2b088b53.mp4',
      },
      {
        title: '4. Vũ điệu Lính trẻ',
        categoryName: '5 điệu vũ trong sinh hoạt tập thể',
        description:
          'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nGiai điệu sôi động, trẻ trung trên nền nhạc Thanh niên làm theo lời Bác và Lời hiệu triệu trái tim, khắc họa bản lĩnh, tinh thần xung kích và sức trẻ của cán bộ, chiến sĩ trong đơn vị.\n\n• Đội hình: Hai khối tập thể mở rộng chuyển hóa thành hai vòng tròn giao lưu.\n• Động tác trọng tâm: Bước nhảy mạnh mẽ, vươn tay cao, xoay chuyển đội hình linh hoạt và vỗ tay phối hợp theo nhịp hiện đại.',
        durationLabel: '04:57',
        sourceType: 'builtin',
        sourceUrl: '/assets/aistudio/B_i_4_V___i_u_L_nh_tr__NH_C_NH_Y_CHU_N_7fdba271.mp4',
      },
      {
        title: '5. Vũ điệu Hòa bình',
        categoryName: '5 điệu vũ trong sinh hoạt tập thể',
        description:
          'Phối khí: An Hiếu • Biên đạo & Dàn dựng: Giảng viên Khoa Múa Trường Đại học VHNTQĐ • Biểu diễn: Đội hình mẫu.\n\nLiên khúc sôi nổi, hào hùng trên nền nhạc Nối vòng tay lớn, Hát mãi khúc quân hành và Như có Bác Hồ trong ngày vui đại thắng, lan tỏa khát vọng hòa bình, đoàn kết và hữu nghị.\n\n• Đội hình: Hàng ngang tập thể mở rộng kết hợp vòng tròn giao lưu.\n• Động tác trọng tâm: Bước nhảy đồng đều, khỏe khoắn kết hợp vươn tay cao, tạo hình trái tim và vẫy tay hòa bình đầy khí thế.',
        durationLabel: '05:14',
        sourceType: 'builtin',
        sourceUrl: '/assets/aistudio/B_i_5_V___i_u_h_a_b_nh_NH_C_NH_Y_CHU_N_36d82e31.mp4',
      },
    ];

    for (const v of fiveDances) {
      this.db.run(
        `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
        [v.title, v.categoryName, v.description, v.durationLabel, v.sourceType, v.sourceUrl, now]
      );
    }
    await this.setSetting('five_dances_migrated_v1', '1');
    await this.persist();
  }

  getVideos(): VideoItem[] {
    const rows = this.queryRows('SELECT * FROM videos ORDER BY id ASC');
    return rows.map((r) => ({
      id: Number(r.id),
      title: String(r.title),
      categoryName: String(r.category_name),
      description: String(r.description ?? ''),
      durationLabel: String(r.duration_label ?? '00:00'),
      sourceType: (String(r.source_type) === 'local' ? 'local' : 'builtin') as 'builtin' | 'local',
      sourceUrl: String(r.source_url ?? ''),
      blobKey: r.blob_key ? String(r.blob_key) : null,
      createdAt: String(r.created_at),
    }));
  }

  async addLocalVideo(input: {
    title: string;
    categoryName: string;
    description: string;
    durationLabel: string;
    blobKey: string;
  }): Promise<number> {
    this.db.run(
      `INSERT INTO videos (title, category_name, description, duration_label, source_type, source_url, blob_key, created_at)
       VALUES (?, ?, ?, ?, 'local', '', ?, ?)`,
      [
        input.title.trim(),
        input.categoryName.trim() || 'Video đơn vị bổ sung',
        input.description.trim(),
        input.durationLabel || 'Offline',
        input.blobKey,
        nowIso(),
      ]
    );
    const id = this.lastInsertId();
    await this.persist();
    return id;
  }

  async updateVideo(
    id: number,
    input: { title: string; categoryName: string; description: string }
  ): Promise<void> {
    this.db.run(
      `UPDATE videos SET title = ?, category_name = ?, description = ? WHERE id = ?`,
      [
        input.title.trim(),
        input.categoryName.trim() || '5 điệu vũ trong sinh hoạt tập thể',
        input.description.trim(),
        id,
      ]
    );
    await this.persist();
  }

  async attachVideoBlob(id: number, blobKey: string, durationLabel: string): Promise<void> {
    const rows = this.queryRows('SELECT blob_key FROM videos WHERE id = ?', [id]);
    const oldBlobKey = rows[0]?.blob_key ? String(rows[0].blob_key) : null;
    this.db.run(
      `UPDATE videos SET source_type = 'local', source_url = '', blob_key = ?, duration_label = ? WHERE id = ?`,
      [blobKey, durationLabel || 'Video Offline', id]
    );
    await this.persist();
    if (oldBlobKey && oldBlobKey !== blobKey) {
      await deleteVideoBlobFromIDB(oldBlobKey);
    }
  }

  async deleteVideo(id: number): Promise<void> {
    const rows = this.queryRows('SELECT blob_key FROM videos WHERE id = ?', [id]);
    const blobKey = rows[0]?.blob_key ? String(rows[0].blob_key) : null;
    this.db.run('DELETE FROM videos WHERE id = ?', [id]);
    await this.persist();
    if (blobKey) {
      await deleteVideoBlobFromIDB(blobKey);
    }
  }

  async seedBuiltinSongs(): Promise<void> {
    const now = nowIso();
    const builtinSongs = [
      {
        title: 'Tiến quân ca (Quốc ca Việt Nam)',
        author: 'Văn Cao',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '01:57',
        audioUrl:
          '/assets/aistudio/B_i_1._Ti_n_qu_n_ca_-_Karaoke_15_b_i_h_t_quy___nh_trong_Qu_n___i_acab9677.mp4',
      },
      {
        title: 'Quốc tế ca',
        author: 'Pierre De Geyter · Eugène Pottier',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '01:55',
        audioUrl: '/assets/aistudio/Qu_c_t__ca_Karaoke_b1f1cc7f.mp4',
      },
      {
        title: 'Chào mừng Đảng Cộng sản Việt Nam',
        author: 'Đỗ Minh',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '02:40',
        audioUrl:
          '/assets/aistudio/CH_O_M_NG___NG_C_NG_S_N_VI_T_NAM_-_B_N_CHU_N_T_NG_C_C_CH_NH_TR__-_KARAOKE_B_I_H_T_QUY___NH_KH_NG_L_I_4e968e9a.mp4',
      },
      {
        title: 'Hát mãi khúc quân hành',
        author: 'Diệp Minh Tuyền',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:34',
        audioUrl: '/assets/aistudio/H_t_m_i_kh_c_qu_n_h_nh_-_Karaoke_QK7_024883e3.mp4',
      },
      {
        title: 'Vì nhân dân quên mình',
        author: 'Doãn Quang Khải',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:51',
        audioUrl: '/assets/aistudio/V__nh_n_d_n_qu_n_m_nh_-_Karaoke_aaac6c57.mp4',
      },
      {
        title: 'Bác đang cùng chúng cháu hành quân',
        author: 'Huy Thục',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:57',
        audioUrl:
          '/assets/aistudio/B_c__ang_C_ng_Ch_ng_Ch_u_H_nh_Qu_n_T_p_Ca_Qu_n_Khu_7_Karaoke_HD_Full_Beat_8098893e.mp4',
      },
      {
        title: 'Tiến bước dưới quân kỳ',
        author: 'Doãn Nho',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:03',
        audioUrl:
          '/assets/aistudio/Karaoke_Ti_n_B__c_D__i_Qu_n_Ky_Nhac_Va_L_i_Doan_Nho_Design_Khang_Nguyen_d8746ea1.mp4',
      },
      {
        title: 'Như có Bác Hồ trong ngày vui đại thắng',
        author: 'Phạm Tuyên',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '01:38',
        audioUrl:
          '/assets/aistudio/Nh__c__B_c_H__trong_ng_y_vui___i_th_ng_karaoke_dc41db99.mp4',
      },
      {
        title: 'Tổ quốc trong tim',
        author: 'Trần Quốc Đạt',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '04:17',
        audioUrl:
          '/assets/aistudio/Karaoke_T__QU_C_TRONG_TIM_-_S_ng_t_c-_Tr_n_Qu_c___t_71d93fa1.mp4',
      },
      {
        title: 'Ước mơ chiến sĩ',
        author: 'Lưu Hà An',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:30',
        audioUrl:
          '/assets/aistudio/Karaoke___c_m__chi_n_s__H__1_t_ng__1__72ad1d01.mp4',
      },
      {
        title: 'Trái tim chiến sĩ',
        author: 'Trần Viết Được',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '04:09',
        audioUrl:
          '/assets/aistudio/Karaoke_Tr_i_tim_chi_n_s___1__bf81cbfb.mp4',
      },
      {
        title: 'Thanh niên làm theo lời Bác',
        author: 'Hoàng Hà',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '02:22',
        audioUrl:
          '/assets/aistudio/Thanh_ni_n_l_m_theo_l_i_B_c_II__o_n_ca_II_Karaoke_II_Beat_2350a18b.mp4',
      },
      {
        title: 'Cuộc đời vẫn đẹp sao',
        author: 'Phan Huỳnh Điểu · Dương Hương Ly',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:27',
        audioUrl:
          '/assets/aistudio/Karaoke_-_Cu_c___i_v_n___p_sao_-__Beat_chu_n__-_Yeucahat.mobi_cb5cead9.mp4',
      },
      {
        title: 'Giải phóng Điện Biên',
        author: 'Đỗ Nhuận',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '03:05',
        audioUrl:
          '/assets/aistudio/Karaoke_-_Gi_i_ph_ng__i_n_Bi_n_749da03c.mp4',
      },
      {
        title: 'Ca ngợi Hồ Chủ tịch',
        author: 'Lưu Hữu Phước · Nguyễn Đình Thi',
        categoryName: '15 bài hát quy định trong Quân đội',
        lyrics: '',
        durationLabel: '04:42',
        audioUrl:
          '/assets/aistudio/B_i_4._Ca_ng_i_H__Ch__t_ch_-_Karaoke_15_b_i_h_t_quy___nh_trong_Qu_n___i_115732ab.mp4',
      },
    ];

    for (const s of builtinSongs) {
      this.db.run(
        `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
         VALUES (?, ?, ?, ?, ?, 'builtin', ?, NULL, ?)`,
        [s.title, s.author, s.categoryName, s.lyrics, s.durationLabel, s.audioUrl, now]
      );
    }
    await this.persist();
  }

  getSongs(): SongItem[] {
    const rows = this.queryRows('SELECT * FROM songs ORDER BY id ASC');
    return rows.map((r) => ({
      id: Number(r.id),
      title: String(r.title),
      author: String(r.author ?? ''),
      categoryName: String(r.category_name),
      lyrics: String(r.lyrics ?? ''),
      durationLabel: String(r.duration_label ?? '00:24'),
      sourceType: (String(r.source_type) === 'local' ? 'local' : 'builtin') as 'builtin' | 'local',
      audioUrl: String(r.audio_url ?? ''),
      blobKey: r.blob_key ? String(r.blob_key) : null,
      createdAt: String(r.created_at),
    }));
  }

  async addSong(input: {
    title: string;
    author: string;
    categoryName: string;
    lyrics: string;
    durationLabel?: string;
    blobKey?: string | null;
  }): Promise<number> {
    this.db.run(
      `INSERT INTO songs (title, author, category_name, lyrics, duration_label, source_type, audio_url, blob_key, created_at)
       VALUES (?, ?, ?, ?, ?, ?, '', ?, ?)`,
      [
        input.title.trim(),
        input.author.trim(),
        input.categoryName.trim() || 'Bài hát đơn vị',
        input.lyrics.trim(),
        input.durationLabel || (input.blobKey ? 'Audio' : 'Lời hát'),
        input.blobKey ? 'local' : 'builtin',
        input.blobKey ?? null,
        nowIso(),
      ]
    );
    const id = this.lastInsertId();
    await this.persist();
    return id;
  }

  async updateSong(
    id: number,
    input: {
      title: string;
      author: string;
      categoryName: string;
      lyrics: string;
      blobKey?: string | null;
      durationLabel?: string;
    }
  ): Promise<void> {
    if (input.blobKey !== undefined) {
      const existing = this.queryRows('SELECT blob_key FROM songs WHERE id = ?', [id]);
      const oldBlob = existing[0]?.blob_key ? String(existing[0].blob_key) : null;
      if (oldBlob && oldBlob !== input.blobKey) {
        await deleteVideoBlobFromIDB(oldBlob);
      }
      this.db.run(
        `UPDATE songs
         SET title = ?, author = ?, category_name = ?, lyrics = ?, source_type = ?, audio_url = '', blob_key = ?, duration_label = ?
         WHERE id = ?`,
        [
          input.title.trim(),
          input.author.trim(),
          input.categoryName.trim(),
          input.lyrics.trim(),
          input.blobKey ? 'local' : 'builtin',
          input.blobKey,
          input.durationLabel ?? 'Audio',
          id,
        ]
      );
    } else {
      this.db.run(
        `UPDATE songs SET title = ?, author = ?, category_name = ?, lyrics = ? WHERE id = ?`,
        [input.title.trim(), input.author.trim(), input.categoryName.trim(), input.lyrics.trim(), id]
      );
    }
    await this.persist();
  }

  async deleteSong(id: number): Promise<void> {
    const rows = this.queryRows('SELECT blob_key FROM songs WHERE id = ?', [id]);
    const blobKey = rows[0]?.blob_key ? String(rows[0].blob_key) : null;
    this.db.run('DELETE FROM songs WHERE id = ?', [id]);
    await this.persist();
    if (blobKey) {
      await deleteVideoBlobFromIDB(blobKey);
    }
  }

  // ==================== USER PROFILE ====================
  getActiveUser(): UserProfile | null {
    const rows = this.queryRows('SELECT * FROM users ORDER BY id ASC LIMIT 1');
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: Number(r.id),
      fullName: String(r.full_name),
      rank: String(r.rank),
      position: String(r.position),
      unit: String(r.unit),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    };
  }

  async saveUserProfile(input: {
    id?: number;
    fullName: string;
    rank: string;
    position: string;
    unit: string;
  }): Promise<UserProfile> {
    const now = nowIso();
    if (input.id) {
      this.db.run(
        `UPDATE users SET full_name = ?, rank = ?, position = ?, unit = ?, updated_at = ? WHERE id = ?`,
        [input.fullName.trim(), input.rank.trim(), input.position.trim(), input.unit.trim(), now, input.id]
      );
    } else {
      this.db.run(
        `INSERT INTO users (full_name, rank, position, unit, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [input.fullName.trim(), input.rank.trim(), input.position.trim(), input.unit.trim(), now, now]
      );
    }
    await this.persist();
    return this.getActiveUser()!;
  }

  // ==================== CATEGORIES ====================
  getCategories(): Category[] {
    const rows = this.queryRows(`
      SELECT c.*,
        (SELECT COUNT(*) FROM lessons l WHERE l.category_id = c.id) AS lesson_count,
        (SELECT COUNT(*) FROM lessons l WHERE l.category_id = c.id AND l.is_studied = 1) AS studied_count,
        (SELECT COUNT(*) FROM questions q WHERE q.category_id = c.id) AS question_count
      FROM categories c
      ORDER BY c.sort_order ASC, c.id ASC
    `);

    return rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      description: String(r.description ?? ''),
      sortOrder: Number(r.sort_order),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
      lessonCount: Number(r.lesson_count ?? 0),
      studiedCount: Number(r.studied_count ?? 0),
      questionCount: Number(r.question_count ?? 0),
    }));
  }

  async createCategory(name: string, description: string): Promise<number> {
    const maxOrder = this.queryScalarNumber('SELECT COALESCE(MAX(sort_order), 0) FROM categories');
    const now = nowIso();
    this.db.run(
      `INSERT INTO categories (name, description, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), description.trim(), maxOrder + 1, now, now]
    );
    const id = this.lastInsertId();
    await this.persist();
    return id;
  }

  async updateCategory(id: number, name: string, description: string): Promise<void> {
    this.db.run(
      `UPDATE categories SET name = ?, description = ?, updated_at = ? WHERE id = ?`,
      [name.trim(), description.trim(), nowIso(), id]
    );
    await this.persist();
  }

  async deleteCategory(id: number): Promise<void> {
    this.db.run('DELETE FROM categories WHERE id = ?', [id]);
    await this.persist();
  }

  async reorderCategories(orderedIds: number[]): Promise<void> {
    const now = nowIso();
    this.db.run('BEGIN TRANSACTION;');
    try {
      orderedIds.forEach((id, idx) => {
        this.db.run('UPDATE categories SET sort_order = ?, updated_at = ? WHERE id = ?', [
          idx + 1,
          now,
          id,
        ]);
      });
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }
    await this.persist();
  }

  // ==================== LESSONS ====================
  getLessons(categoryId?: number): Lesson[] {
    const whereClause = categoryId ? 'WHERE l.category_id = ?' : '';
    const params = categoryId ? [categoryId] : undefined;
    const rows = this.queryRows(
      `
      SELECT l.*, c.name AS category_name,
        (SELECT COUNT(*) FROM questions q WHERE q.lesson_id = l.id) AS question_count
      FROM lessons l
      INNER JOIN categories c ON c.id = l.category_id
      ${whereClause}
      ORDER BY c.sort_order ASC, l.sort_order ASC, l.id ASC
    `,
      params
    );

    return rows.map((r) => ({
      id: Number(r.id),
      categoryId: Number(r.category_id),
      categoryName: String(r.category_name),
      title: String(r.title),
      content: String(r.content ?? ''),
      sortOrder: Number(r.sort_order),
      isStudied: Number(r.is_studied) === 1,
      studiedAt: r.studied_at ? String(r.studied_at) : null,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
      questionCount: Number(r.question_count ?? 0),
    }));
  }

  async createLesson(categoryId: number, title: string, content: string): Promise<number> {
    const maxOrder = this.queryScalarNumber(
      'SELECT COALESCE(MAX(sort_order), 0) FROM lessons WHERE category_id = ?',
      [categoryId]
    );
    const now = nowIso();
    this.db.run(
      `INSERT INTO lessons (category_id, title, content, sort_order, is_studied, studied_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, NULL, ?, ?)`,
      [categoryId, title.trim(), content.trim(), maxOrder + 1, now, now]
    );
    const id = this.lastInsertId();
    await this.persist();
    return id;
  }

  async updateLesson(id: number, categoryId: number, title: string, content: string): Promise<void> {
    const now = nowIso();
    this.db.run('BEGIN TRANSACTION;');
    try {
      this.db.run(
        `UPDATE lessons SET category_id = ?, title = ?, content = ?, updated_at = ? WHERE id = ?`,
        [categoryId, title.trim(), content.trim(), now, id]
      );
      this.db.run(`UPDATE questions SET category_id = ?, updated_at = ? WHERE lesson_id = ?`, [
        categoryId,
        now,
        id,
      ]);
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }
    await this.persist();
  }

  async markLessonStudied(lessonId: number, studied: boolean): Promise<void> {
    const now = nowIso();
    this.db.run(
      `UPDATE lessons SET is_studied = ?, studied_at = ?, updated_at = ? WHERE id = ?`,
      [studied ? 1 : 0, studied ? now : null, now, lessonId]
    );
    await this.persist();
  }

  async deleteLesson(id: number): Promise<void> {
    this.db.run('DELETE FROM lessons WHERE id = ?', [id]);
    await this.persist();
  }

  async reorderLessons(orderedIds: number[]): Promise<void> {
    const now = nowIso();
    this.db.run('BEGIN TRANSACTION;');
    try {
      orderedIds.forEach((id, idx) => {
        this.db.run('UPDATE lessons SET sort_order = ?, updated_at = ? WHERE id = ?', [
          idx + 1,
          now,
          id,
        ]);
      });
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }
    await this.persist();
  }

  // ==================== QUESTIONS & ANSWERS ====================
  getQuestions(filters?: {
    categoryId?: number;
    lessonId?: number;
    lessonIds?: number[];
    search?: string;
  }): Question[] {
    const conditions: string[] = [];
    const params: SqlValue[] = [];

    if (filters?.categoryId) {
      conditions.push('q.category_id = ?');
      params.push(filters.categoryId);
    }
    if (filters?.lessonId) {
      conditions.push('q.lesson_id = ?');
      params.push(filters.lessonId);
    }
    if (filters?.lessonIds && filters.lessonIds.length > 0) {
      const placeholders = filters.lessonIds.map(() => '?').join(',');
      conditions.push(`q.lesson_id IN (${placeholders})`);
      params.push(...filters.lessonIds);
    }
    if (filters?.search && filters.search.trim()) {
      conditions.push('(LOWER(q.content) LIKE ? OR LOWER(q.explanation) LIKE ?)');
      const term = `%${filters.search.trim().toLowerCase()}%`;
      params.push(term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const qRows = this.queryRows(
      `
      SELECT q.*, c.name AS category_name, l.title AS lesson_title
      FROM questions q
      INNER JOIN categories c ON c.id = q.category_id
      INNER JOIN lessons l ON l.id = q.lesson_id
      ${whereClause}
      ORDER BY q.id DESC
    `,
      params
    );

    if (qRows.length === 0) return [];

    const qIds = qRows.map((r) => Number(r.id));
    const ansRows = this.queryRows(
      `SELECT * FROM answers WHERE question_id IN (${qIds.map(() => '?').join(',')}) ORDER BY option_label ASC`,
      qIds
    );

    const ansMap = new Map<
      number,
      { options: Record<OptionLabel, string>; correctOption: OptionLabel }
    >();

    for (const a of ansRows) {
      const qId = Number(a.question_id);
      if (!ansMap.has(qId)) {
        ansMap.set(qId, {
          options: { A: '', B: '', C: '', D: '' },
          correctOption: 'A',
        });
      }
      const entry = ansMap.get(qId)!;
      const label = String(a.option_label) as OptionLabel;
      entry.options[label] = String(a.content);
      if (Number(a.is_correct) === 1) {
        entry.correctOption = label;
      }
    }

    return qRows.map((r) => {
      const id = Number(r.id);
      const ans = ansMap.get(id) ?? {
        options: { A: '', B: '', C: '', D: '' },
        correctOption: 'A' as OptionLabel,
      };
      return {
        id,
        categoryId: Number(r.category_id),
        lessonId: Number(r.lesson_id),
        categoryName: String(r.category_name),
        lessonTitle: String(r.lesson_title),
        content: String(r.content),
        explanation: String(r.explanation ?? ''),
        difficulty: (String(r.difficulty ?? 'Cơ bản') as Question['difficulty']),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
        options: ans.options,
        correctOption: ans.correctOption,
      };
    });
  }

  async createQuestion(input: {
    categoryId: number;
    lessonId: number;
    content: string;
    options: Record<OptionLabel, string>;
    correctOption: OptionLabel;
    explanation: string;
    difficulty: Question['difficulty'];
  }): Promise<number> {
    const now = nowIso();
    let newId = 0;
    this.db.run('BEGIN TRANSACTION;');
    try {
      this.db.run(
        `INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          input.categoryId,
          input.lessonId,
          input.content.trim(),
          input.explanation.trim(),
          input.difficulty,
          now,
          now,
        ]
      );
      newId = this.lastInsertId();
      (['A', 'B', 'C', 'D'] as OptionLabel[]).forEach((label) => {
        this.db.run(
          `INSERT INTO answers (question_id, option_label, content, is_correct)
           VALUES (?, ?, ?, ?)`,
          [newId, label, input.options[label].trim(), input.correctOption === label ? 1 : 0]
        );
      });
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }
    await this.persist();
    return newId;
  }

  async updateQuestion(
    id: number,
    input: {
      categoryId: number;
      lessonId: number;
      content: string;
      options: Record<OptionLabel, string>;
      correctOption: OptionLabel;
      explanation: string;
      difficulty: Question['difficulty'];
    }
  ): Promise<void> {
    const now = nowIso();
    this.db.run('BEGIN TRANSACTION;');
    try {
      this.db.run(
        `UPDATE questions
         SET category_id = ?, lesson_id = ?, content = ?, explanation = ?, difficulty = ?, updated_at = ?
         WHERE id = ?`,
        [
          input.categoryId,
          input.lessonId,
          input.content.trim(),
          input.explanation.trim(),
          input.difficulty,
          now,
          id,
        ]
      );
      this.db.run('DELETE FROM answers WHERE question_id = ?', [id]);
      (['A', 'B', 'C', 'D'] as OptionLabel[]).forEach((label) => {
        this.db.run(
          `INSERT INTO answers (question_id, option_label, content, is_correct)
           VALUES (?, ?, ?, ?)`,
          [id, label, input.options[label].trim(), input.correctOption === label ? 1 : 0]
        );
      });
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }
    await this.persist();
  }

  async duplicateQuestion(id: number): Promise<number> {
    const existing = this.getQuestions().find((q) => q.id === id);
    if (!existing) throw new Error('Không tìm thấy câu hỏi cần sao chép');
    return this.createQuestion({
      categoryId: existing.categoryId,
      lessonId: existing.lessonId,
      content: `${existing.content} (Bản sao)`,
      options: { ...existing.options },
      correctOption: existing.correctOption,
      explanation: existing.explanation,
      difficulty: existing.difficulty,
    });
  }

  async deleteQuestion(id: number): Promise<void> {
    this.db.run('DELETE FROM questions WHERE id = ?', [id]);
    await this.persist();
  }

  async bulkImportQuestions(
    rows: QuestionImportRow[],
    fallbackCategoryId?: number,
    fallbackLessonId?: number
  ): Promise<{ inserted: number; createdCategories: number; createdLessons: number }> {
    const now = nowIso();
    let inserted = 0;
    let createdCategories = 0;
    let createdLessons = 0;

    this.db.run('BEGIN TRANSACTION;');
    try {
      for (const row of rows) {
        let catId = fallbackCategoryId;
        if (row.categoryName.trim()) {
          const existingCats = this.queryRows(
            'SELECT id FROM categories WHERE LOWER(name) = ? LIMIT 1',
            [row.categoryName.trim().toLowerCase()]
          );
          if (existingCats.length > 0) {
            catId = Number(existingCats[0].id);
          } else {
            const maxCatOrder = this.queryScalarNumber(
              'SELECT COALESCE(MAX(sort_order), 0) FROM categories'
            );
            this.db.run(
              `INSERT INTO categories (name, description, sort_order, created_at, updated_at)
               VALUES (?, '', ?, ?, ?)`,
              [row.categoryName.trim(), maxCatOrder + 1, now, now]
            );
            catId = this.lastInsertId();
            createdCategories += 1;
          }
        }

        if (!catId) {
          throw new Error('Thiếu thông tin Chủ đề cho câu hỏi nhập vào.');
        }

        let lessonId = fallbackLessonId;
        if (row.lessonTitle.trim()) {
          const existingLessons = this.queryRows(
            'SELECT id FROM lessons WHERE category_id = ? AND LOWER(title) = ? LIMIT 1',
            [catId, row.lessonTitle.trim().toLowerCase()]
          );
          if (existingLessons.length > 0) {
            lessonId = Number(existingLessons[0].id);
          } else {
            const maxLessonOrder = this.queryScalarNumber(
              'SELECT COALESCE(MAX(sort_order), 0) FROM lessons WHERE category_id = ?',
              [catId]
            );
            this.db.run(
              `INSERT INTO lessons (category_id, title, content, sort_order, is_studied, studied_at, created_at, updated_at)
               VALUES (?, ?, '', ?, 0, NULL, ?, ?)`,
              [catId, row.lessonTitle.trim(), maxLessonOrder + 1, now, now]
            );
            lessonId = this.lastInsertId();
            createdLessons += 1;
          }
        }

        if (!lessonId) {
          throw new Error('Thiếu thông tin Bài học cho câu hỏi nhập vào.');
        }

        this.db.run(
          `INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            catId,
            lessonId,
            row.content.trim(),
            row.explanation.trim(),
            row.difficulty ?? 'Cơ bản',
            now,
            now,
          ]
        );
        const qId = this.lastInsertId();
        const opts: Record<OptionLabel, string> = {
          A: row.optionA,
          B: row.optionB,
          C: row.optionC,
          D: row.optionD,
        };
        (['A', 'B', 'C', 'D'] as OptionLabel[]).forEach((label) => {
          this.db.run(
            `INSERT INTO answers (question_id, option_label, content, is_correct)
             VALUES (?, ?, ?, ?)`,
            [qId, label, opts[label].trim(), row.correctOption === label ? 1 : 0]
          );
        });
        inserted += 1;
      }
      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }

    await this.persist();
    return { inserted, createdCategories, createdLessons };
  }

  // ==================== EXAM SESSIONS & RESULTS ====================
  async saveExamSubmission(input: {
    userId: number;
    title: string;
    mode: ExamMode;
    durationMinutes: number;
    shuffleQuestions: boolean;
    shuffleAnswers: boolean;
    startedAt: string;
    elapsedSeconds: number;
    timedOut: boolean;
    items: Array<{
      questionId: number;
      questionText: string;
      selectedOption: OptionLabel | null;
      correctOption: OptionLabel;
      options: Record<OptionLabel, string>;
      explanation: string;
    }>;
  }): Promise<ExamResult> {
    const submittedAt = nowIso();
    const totalQuestions = input.items.length;
    const correctCount = input.items.filter(
      (i) => i.selectedOption !== null && i.selectedOption === i.correctOption
    ).length;
    const wrongCount = totalQuestions - correctCount;
    const accuracyPercent =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;
    const score100 =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;

    let resultId = 0;

    this.db.run('BEGIN TRANSACTION;');
    try {
      this.db.run(
        `INSERT INTO exam_sessions (user_id, title, mode, total_questions, duration_minutes, shuffle_questions, shuffle_answers, started_at, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.userId,
          input.title,
          input.mode,
          totalQuestions,
          input.durationMinutes,
          input.shuffleQuestions ? 1 : 0,
          input.shuffleAnswers ? 1 : 0,
          input.startedAt,
          input.timedOut ? 'timeout' : 'completed',
        ]
      );
      const sessionId = this.lastInsertId();

      this.db.run(
        `INSERT INTO exam_results (session_id, user_id, total_questions, correct_count, wrong_count, score_100, accuracy_percent, elapsed_seconds, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sessionId,
          input.userId,
          totalQuestions,
          correctCount,
          wrongCount,
          score100,
          accuracyPercent,
          input.elapsedSeconds,
          submittedAt,
        ]
      );
      resultId = this.lastInsertId();

      for (const item of input.items) {
        const isCorrect =
          item.selectedOption !== null && item.selectedOption === item.correctOption ? 1 : 0;
        this.db.run(
          `INSERT INTO exam_details (result_id, question_id, question_text, selected_option, correct_option, options_json, explanation, is_correct)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            resultId,
            item.questionId,
            item.questionText,
            item.selectedOption,
            item.correctOption,
            JSON.stringify(item.options),
            item.explanation,
            isCorrect,
          ]
        );
      }

      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }

    await this.persist();
    return this.getExamResultById(resultId)!;
  }

  getExamResults(): ExamResult[] {
    const rows = this.queryRows(`
      SELECT er.*, es.title AS exam_title, es.mode AS exam_mode,
             u.full_name AS user_full_name, u.rank AS user_rank, u.unit AS user_unit
      FROM exam_results er
      INNER JOIN exam_sessions es ON es.id = er.session_id
      INNER JOIN users u ON u.id = er.user_id
      ORDER BY er.submitted_at DESC, er.id DESC
    `);

    return rows.map((r) => ({
      id: Number(r.id),
      sessionId: Number(r.session_id),
      userId: Number(r.user_id),
      userFullName: String(r.user_full_name),
      userRank: String(r.user_rank),
      userUnit: String(r.user_unit),
      examTitle: String(r.exam_title),
      mode: String(r.exam_mode) as ExamMode,
      totalQuestions: Number(r.total_questions),
      correctCount: Number(r.correct_count),
      wrongCount: Number(r.wrong_count),
      score100: Number(r.score_100),
      accuracyPercent: Number(r.accuracy_percent),
      elapsedSeconds: Number(r.elapsed_seconds),
      submittedAt: String(r.submitted_at),
    }));
  }

  getExamResultById(resultId: number): ExamResult | null {
    const rows = this.queryRows(
      `
      SELECT er.*, es.title AS exam_title, es.mode AS exam_mode,
             u.full_name AS user_full_name, u.rank AS user_rank, u.unit AS user_unit
      FROM exam_results er
      INNER JOIN exam_sessions es ON es.id = er.session_id
      INNER JOIN users u ON u.id = er.user_id
      WHERE er.id = ?
      LIMIT 1
    `,
      [resultId]
    );
    if (rows.length === 0) return null;
    const r = rows[0];

    const detailRows = this.queryRows(
      `SELECT * FROM exam_details WHERE result_id = ? ORDER BY id ASC`,
      [resultId]
    );

    const details: ExamDetail[] = detailRows.map((d) => ({
      id: Number(d.id),
      resultId: Number(d.result_id),
      questionId: Number(d.question_id),
      questionText: String(d.question_text),
      selectedOption: d.selected_option ? (String(d.selected_option) as OptionLabel) : null,
      correctOption: String(d.correct_option) as OptionLabel,
      options: JSON.parse(String(d.options_json)) as Record<OptionLabel, string>,
      explanation: String(d.explanation ?? ''),
      isCorrect: Number(d.is_correct) === 1,
    }));

    return {
      id: Number(r.id),
      sessionId: Number(r.session_id),
      userId: Number(r.user_id),
      userFullName: String(r.user_full_name),
      userRank: String(r.user_rank),
      userUnit: String(r.user_unit),
      examTitle: String(r.exam_title),
      mode: String(r.exam_mode) as ExamMode,
      totalQuestions: Number(r.total_questions),
      correctCount: Number(r.correct_count),
      wrongCount: Number(r.wrong_count),
      score100: Number(r.score_100),
      accuracyPercent: Number(r.accuracy_percent),
      elapsedSeconds: Number(r.elapsed_seconds),
      submittedAt: String(r.submitted_at),
      details,
    };
  }

  async updateExamResultTitle(sessionId: number, title: string): Promise<void> {
    this.db.run('UPDATE exam_sessions SET title = ? WHERE id = ?', [title.trim(), sessionId]);
    await this.persist();
  }

  async deleteExamResult(resultId: number): Promise<void> {
    const rows = this.queryRows('SELECT session_id FROM exam_results WHERE id = ?', [resultId]);
    const sessionId = rows[0]?.session_id ? Number(rows[0].session_id) : null;
    this.db.run('DELETE FROM exam_results WHERE id = ?', [resultId]);
    if (sessionId !== null) {
      this.db.run('DELETE FROM exam_sessions WHERE id = ?', [sessionId]);
    }
    await this.persist();
  }

  async clearAllExamResults(): Promise<void> {
    this.db.run('DELETE FROM exam_details;');
    this.db.run('DELETE FROM exam_results;');
    this.db.run('DELETE FROM exam_sessions;');
    await this.persist();
  }

  getDashboardStats(): DashboardStats {
    const totalCategories = this.queryScalarNumber('SELECT COUNT(*) FROM categories');
    const totalLessons = this.queryScalarNumber('SELECT COUNT(*) FROM lessons');
    const totalQuestions = this.queryScalarNumber('SELECT COUNT(*) FROM questions');
    const studiedLessons = this.queryScalarNumber(
      'SELECT COUNT(*) FROM lessons WHERE is_studied = 1'
    );
    const totalExams = this.queryScalarNumber('SELECT COUNT(*) FROM exam_results');
    const averageScore =
      Math.round(
        this.queryScalarNumber('SELECT COALESCE(AVG(score_100), 0) FROM exam_results') * 10
      ) / 10;
    const highestScore =
      Math.round(
        this.queryScalarNumber('SELECT COALESCE(MAX(score_100), 0) FROM exam_results') * 10
      ) / 10;
    const results = this.getExamResults();

    return {
      totalCategories,
      totalLessons,
      totalQuestions,
      studiedLessons,
      totalExams,
      averageScore,
      highestScore,
      latestResult: results.length > 0 ? results[0] : null,
    };
  }

  // ==================== EXPORT / IMPORT / BACKUP ====================
  exportContentPackage(): ZipPackageContent {
    const categories = this.getCategories();
    const lessons = this.getLessons();
    const questions = this.getQuestions();

    return {
      formatVersion: '1.0.0',
      exportedAt: nowIso(),
      appName: 'Phần mềm Sổ tay điện tử cho Hạ sĩ quan, Binh sĩ',
      unitTitle: this.getSetting('unit_title') ?? DEFAULT_UNIT_TITLE,
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        sortOrder: c.sortOrder,
      })),
      lessons: lessons.map((l) => ({
        id: l.id,
        categoryId: l.categoryId,
        title: l.title,
        content: l.content,
        sortOrder: l.sortOrder,
      })),
      questions: questions.map((q) => ({
        id: q.id,
        categoryId: q.categoryId,
        lessonId: q.lessonId,
        content: q.content,
        explanation: q.explanation,
        difficulty: q.difficulty,
        options: q.options,
        correctOption: q.correctOption,
      })),
    };
  }

  async importContentPackage(
    payload: ZipPackageContent,
    mode: 'replace' | 'merge'
  ): Promise<void> {
    const now = nowIso();
    this.db.run('BEGIN TRANSACTION;');
    try {
      if (mode === 'replace') {
        this.db.run('DELETE FROM answers;');
        this.db.run('DELETE FROM questions;');
        this.db.run('DELETE FROM lessons;');
        this.db.run('DELETE FROM categories;');
      }

      const categoryIdMap = new Map<number, number>();
      const lessonIdMap = new Map<number, number>();

      for (const c of payload.categories) {
        this.db.run(
          `INSERT INTO categories (name, description, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?)`,
          [c.name, c.description, c.sortOrder, now, now]
        );
        categoryIdMap.set(c.id, this.lastInsertId());
      }

      for (const l of payload.lessons) {
        const mappedCatId = categoryIdMap.get(l.categoryId);
        if (!mappedCatId) continue;
        this.db.run(
          `INSERT INTO lessons (category_id, title, content, sort_order, is_studied, studied_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, 0, NULL, ?, ?)`,
          [mappedCatId, l.title, l.content, l.sortOrder, now, now]
        );
        lessonIdMap.set(l.id, this.lastInsertId());
      }

      for (const q of payload.questions) {
        const mappedCatId = categoryIdMap.get(q.categoryId);
        const mappedLessonId = lessonIdMap.get(q.lessonId);
        if (!mappedCatId || !mappedLessonId) continue;

        this.db.run(
          `INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [mappedCatId, mappedLessonId, q.content, q.explanation, q.difficulty, now, now]
        );
        const newQId = this.lastInsertId();
        (['A', 'B', 'C', 'D'] as OptionLabel[]).forEach((label) => {
          this.db.run(
            `INSERT INTO answers (question_id, option_label, content, is_correct)
             VALUES (?, ?, ?, ?)`,
            [newQId, label, q.options[label], q.correctOption === label ? 1 : 0]
          );
        });
      }

      this.db.run('COMMIT;');
    } catch (error) {
      this.db.run('ROLLBACK;');
      throw error;
    }

    await this.persist();
  }

  exportRawSqliteBytes(): Uint8Array {
    return this.db.export();
  }

  async validateAndRestoreRawSqlite(bytes: Uint8Array): Promise<{
    valid: boolean;
    error?: string;
    counts?: { categories: number; lessons: number; questions: number; results: number };
  }> {
    const loader = await resolveInitSqlJs();
    const SQL = await loader({ locateFile: () => '/sql-wasm.wasm' });

    let testDb: Database | null = null;
    try {
      testDb = new SQL.Database(bytes);
      const requiredTables = [
        'categories',
        'lessons',
        'questions',
        'answers',
        'users',
        'exam_sessions',
        'exam_results',
        'exam_details',
        'app_settings',
      ];
      const tblRes = testDb.exec(
        "SELECT name FROM sqlite_master WHERE type='table'"
      );
      const existingTables = new Set<string>(
        tblRes[0]?.values.map((v) => String(v[0])) ?? []
      );
      for (const t of requiredTables) {
        if (!existingTables.has(t)) {
          testDb.close();
          return {
            valid: false,
            error: `Tệp SQLite thiếu bảng bắt buộc "${t}".`,
          };
        }
      }

      const countOf = (table: string) => {
        const res = testDb!.exec(`SELECT COUNT(*) FROM ${table}`);
        return Number(res[0]?.values[0]?.[0] ?? 0);
      };

      const counts = {
        categories: countOf('categories'),
        lessons: countOf('lessons'),
        questions: countOf('questions'),
        results: countOf('exam_results'),
      };

      this.db.close();
      this.db = testDb;
      this.db.run('PRAGMA foreign_keys = ON;');
      await this.persist();

      return { valid: true, counts };
    } catch (err) {
      if (testDb) {
        try {
          testDb.close();
        } catch {
          // ignore
        }
      }
      return {
        valid: false,
        error:
          err instanceof Error
            ? `Không thể đọc tệp SQLite: ${err.message}`
            : 'Tệp sao lưu không hợp lệ.',
      };
    }
  }
}
