import csv
import json
import re
import shutil
import sqlite3
import sys
import zipfile
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape as xml_escape


def get_app_data_dir() -> Path:
    """Store SQLite DB beside the .exe when frozen, or in python_app/ during dev."""
    if getattr(sys, "frozen", False):
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent


SAMPLE_DATA = [
    {
        "name": "Nhận thức về Đảng, Tổ quốc và Quân đội",
        "description": "Bản chất giai cấp công nhân, truyền thống Quân đội nhân dân Việt Nam và nhiệm vụ bảo vệ Tổ quốc.",
        "sort_order": 1,
        "lessons": [
            {
                "title": "Bài 1: Bản chất, truyền thống Quân đội nhân dân Việt Nam",
                "sort_order": 1,
                "content": (
                    "1. Sự lãnh đạo tuyệt đối, trực tiếp về mọi mặt của Đảng Cộng sản Việt Nam đối với "
                    "Quân đội nhân dân Việt Nam là nguyên tắc bất di bất dịch.\n\n"
                    "2. Quân đội nhân dân Việt Nam mang bản chất giai cấp công nhân, có tính nhân dân "
                    "và tính dân tộc sâu sắc.\n\n"
                    "3. Chức năng cơ bản gồm 3 chức năng: Đội quân chiến đấu, Đội quân công tác và "
                    "Đội quân lao động sản xuất."
                ),
                "questions": [
                    {
                        "content": "Nguyên tắc cơ bản, bất di bất dịch trong xây dựng Quân đội nhân dân Việt Nam về chính trị là gì?",
                        "A": "Đảng Cộng sản Việt Nam lãnh đạo tuyệt đối, trực tiếp về mọi mặt đối với Quân đội",
                        "B": "Quân đội tự chủ hoàn toàn về công tác tổ chức cán bộ",
                        "C": "Thực hiện cơ chế lãnh đạo gián tiếp thông qua các tổ chức xã hội",
                        "D": "Chỉ tập trung huấn luyện kỹ thuật chiến đấu, tách rời công tác chính trị",
                        "correct": "A",
                        "explanation": "Đảng lãnh đạo tuyệt đối, trực tiếp về mọi mặt đối với Quân đội là nguyên tắc hiến định và quyết định sức mạnh chiến đấu của Quân đội ta.",
                    },
                    {
                        "content": "Quân đội nhân dân Việt Nam có mấy chức năng cơ bản?",
                        "A": "2 chức năng",
                        "B": "3 chức năng",
                        "C": "4 chức năng",
                        "D": "5 chức năng",
                        "correct": "B",
                        "explanation": "Quân đội ta có 3 chức năng cơ bản: Đội quân chiến đấu, Đội quân công tác và Đội quân lao động sản xuất.",
                    },
                    {
                        "content": "Ngày thành lập Quân đội nhân dân Việt Nam là ngày nào?",
                        "A": "19/8/1945",
                        "B": "02/9/1945",
                        "C": "22/12/1944",
                        "D": "07/5/1954",
                        "correct": "C",
                        "explanation": "Ngày 22/12/1944, Đội Việt Nam Tuyên truyền Giải phóng quân được thành lập theo chỉ thị của Chủ tịch Hồ Chí Minh.",
                    },
                ],
            },
            {
                "title": "Bài 2: Chiến lược bảo vệ Tổ quốc trong tình hình mới",
                "sort_order": 2,
                "content": (
                    "1. Kiên định mục tiêu độc lập dân tộc gắn liền với chủ nghĩa xã hội.\n\n"
                    "2. Phương châm bảo vệ Tổ quốc từ sớm, từ xa, giữ nước từ khi nước chưa nguy.\n\n"
                    "3. Xây dựng nền quốc phòng toàn dân gắn với thế trận an ninh nhân dân, coi trọng 'thế trận lòng dân'."
                ),
                "questions": [
                    {
                        "content": "Phương châm chủ động bảo vệ Tổ quốc trong tình hình mới là gì?",
                        "A": "Chỉ ứng phó khi có xung đột trực tiếp",
                        "B": "Chủ động bảo vệ Tổ quốc từ sớm, từ xa, giữ nước từ khi nước chưa nguy",
                        "C": "Phụ thuộc hoàn toàn vào liên minh quân sự khu vực",
                        "D": "Tạm gác nhiệm vụ quốc phòng để phát triển kinh tế",
                        "correct": "B",
                        "explanation": "Nghị quyết Trung ương xác định phương châm chủ động phòng ngừa, bảo vệ Tổ quốc từ sớm, từ xa.",
                    },
                    {
                        "content": "Trong xây dựng nền quốc phòng toàn dân, yếu tố nào là nền tảng cốt lõi nhất?",
                        "A": "Trang bị vũ khí đơn thuần",
                        "B": "Thế trận lòng dân vững chắc",
                        "C": "Hệ thống công trình phòng thủ biên giới",
                        "D": "Ngân sách chi tiêu quốc phòng",
                        "correct": "B",
                        "explanation": "Thế trận lòng dân là nền tảng vững chắc nhất của nền quốc phòng toàn dân và an ninh nhân dân.",
                    },
                ],
            },
        ],
    },
    {
        "name": "Điều lệnh quản lý bộ đội và Kỷ luật Quân đội",
        "description": "Quy định về lễ tiết tác phong quân nhân, chế độ trong ngày, trong tuần và kỷ luật tự giác, nghiêm minh.",
        "sort_order": 2,
        "lessons": [
            {
                "title": "Bài 3: Lễ tiết tác phong quân nhân và xưng hô chào hỏi",
                "sort_order": 1,
                "content": (
                    "1. Cấp dưới chào cấp trên trước, cấp trên chào đáp lễ; cùng cấp người nhìn thấy trước chào trước.\n\n"
                    "2. Xưng hô dùng từ 'Đồng chí' kèm cấp bậc, chức vụ hoặc họ tên; báo cáo cấp trên xưng 'Tôi'."
                ),
                "questions": [
                    {
                        "content": "Khi hai quân nhân khác cấp bậc gặp nhau thì thực hiện chào hỏi như thế nào?",
                        "A": "Ai đi nhanh hơn chào trước",
                        "B": "Cấp dưới chào cấp trên trước, cấp trên chào đáp lễ",
                        "C": "Chỉ gật đầu khi mặc quân phục dã chiến",
                        "D": "Cấp trên luôn chào cấp dưới trước",
                        "correct": "B",
                        "explanation": "Theo Điều lệnh quản lý bộ đội, cấp dưới chào cấp trên trước và cấp trên chào đáp lễ.",
                    },
                    {
                        "content": "Cách xưng hô chuẩn mực khi quân nhân báo cáo cấp trên là gì?",
                        "A": "Xưng 'Anh/Em'",
                        "B": "Xưng 'Tôi' và gọi 'Thủ trưởng' hoặc 'Đồng chí' kèm chức vụ",
                        "C": "Chỉ gọi tên riêng",
                        "D": "Dùng đại từ 'Bạn'",
                        "correct": "B",
                        "explanation": "Quân nhân báo cáo cấp trên xưng 'Tôi' và gọi 'Thủ trưởng' hoặc 'Đồng chí' kèm chức vụ/cấp bậc.",
                    },
                ],
            },
            {
                "title": "Bài 4: Chế độ trong ngày, trong tuần và kỷ luật Quân đội",
                "sort_order": 2,
                "content": (
                    "1. Có 11 chế độ trong ngày và 3 chế độ trong tuần tại đơn vị cơ sở.\n\n"
                    "2. Kỷ luật quân đội là kỷ luật tự giác, nghiêm minh; chấp hành 10 lời thề danh dự và 12 điều kỷ luật khi quan hệ với nhân dân."
                ),
                "questions": [
                    {
                        "content": "Theo Điều lệnh quản lý bộ đội, có bao nhiêu chế độ trong ngày?",
                        "A": "9 chế độ",
                        "B": "10 chế độ",
                        "C": "11 chế độ",
                        "D": "12 chế độ",
                        "correct": "C",
                        "explanation": "Điều lệnh quản lý bộ đội quy định 11 chế độ sinh hoạt, học tập, công tác trong ngày.",
                    },
                    {
                        "content": "Bản chất đặc trưng của kỷ luật Quân đội nhân dân Việt Nam là gì?",
                        "A": "Kỷ luật cưỡng bức hành chính thuần túy",
                        "B": "Kỷ luật tự giác, nghiêm minh",
                        "C": "Kỷ luật linh hoạt theo cá nhân",
                        "D": "Chỉ áp dụng cho chiến sĩ mới",
                        "correct": "B",
                        "explanation": "Kỷ luật của Quân đội ta là kỷ luật tự giác trên cơ sở giác ngộ chính trị và nghiêm minh.",
                    },
                ],
            },
        ],
    },
    {
        "name": "Tư tưởng, đạo đức, phong cách Hồ Chí Minh",
        "description": "Phát huy phẩm chất Bộ đội Cụ Hồ, rèn luyện Cần, Kiệm, Liêm, Chính, Chí công vô tư.",
        "sort_order": 3,
        "lessons": [
            {
                "title": "Bài 5: Chuẩn mực đạo đức cách mạng của người quân nhân",
                "sort_order": 1,
                "content": (
                    "1. Chủ tịch Hồ Chí Minh khẳng định đạo đức là 'cái gốc' của người cách mạng.\n\n"
                    "2. Bốn đức tính nền tảng: Cần, Kiệm, Liêm, Chính và Chí công vô tư."
                ),
                "questions": [
                    {
                        "content": "Theo Chủ tịch Hồ Chí Minh, yếu tố nào là 'cái gốc' của người cách mạng?",
                        "A": "Trình độ chuyên môn kỹ thuật",
                        "B": "Đạo đức cách mạng",
                        "C": "Kinh nghiệm công tác",
                        "D": "Mối quan hệ xã hội",
                        "correct": "B",
                        "explanation": "Chủ tịch Hồ Chí Minh khẳng định đạo đức là gốc của người cách mạng, như gốc của cây, nguồn của sông.",
                    },
                    {
                        "content": "Bốn đức tính nền tảng của người cách mạng được Bác Hồ ví với hình ảnh nào?",
                        "A": "Bốn mùa của trời và bốn phương của đất",
                        "B": "Bốn trụ cột ngôi nhà",
                        "C": "Bốn bánh xe chiến đấu",
                        "D": "Bốn dòng sông lớn",
                        "correct": "A",
                        "explanation": "Trời có bốn mùa: Xuân, Hạ, Thu, Đông; Đất có bốn phương: Đông, Tây, Nam, Bắc; Người có bốn đức: Cần, Kiệm, Liêm, Chính.",
                    },
                ],
            },
        ],
    },
]


class PoliticalDatabase:
    def __init__(self, db_path: Optional[Path] = None) -> None:
        self.db_path = db_path or (get_app_data_dir() / "chinh_tri_offline.db")
        self.conn = sqlite3.connect(str(self.db_path))
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA foreign_keys = ON;")
        self._init_schema()

    def _init_schema(self) -> None:
        self.conn.executescript(
            """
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
                option_label TEXT NOT NULL CHECK(option_label IN ('A','B','C','D')),
                content TEXT NOT NULL,
                is_correct INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS exam_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                learner_name TEXT NOT NULL DEFAULT 'Học viên',
                learner_unit TEXT NOT NULL DEFAULT 'Đơn vị',
                title TEXT NOT NULL,
                mode TEXT NOT NULL,
                total_questions INTEGER NOT NULL,
                duration_minutes INTEGER NOT NULL,
                started_at TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'completed'
            );

            CREATE TABLE IF NOT EXISTS exam_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id INTEGER NOT NULL,
                total_questions INTEGER NOT NULL,
                correct_count INTEGER NOT NULL,
                wrong_count INTEGER NOT NULL,
                score_100 REAL NOT NULL,
                accuracy_percent REAL NOT NULL,
                elapsed_seconds INTEGER NOT NULL,
                submitted_at TEXT NOT NULL,
                FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE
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

            CREATE TABLE IF NOT EXISTS videos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category_name TEXT NOT NULL DEFAULT 'Bài giảng chính trị',
                description TEXT NOT NULL DEFAULT '',
                file_path TEXT NOT NULL,
                is_builtin INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS learner_profile (
                id INTEGER PRIMARY KEY CHECK(id = 1),
                full_name TEXT NOT NULL DEFAULT '',
                rank TEXT NOT NULL DEFAULT '',
                position TEXT NOT NULL DEFAULT '',
                unit TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS songs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                author TEXT NOT NULL DEFAULT '',
                category_name TEXT NOT NULL DEFAULT '15 bài hát quy định trong Quân đội',
                lyrics TEXT NOT NULL DEFAULT '',
                file_path TEXT NOT NULL DEFAULT '',
                is_builtin INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );
            """
        )
        self.conn.commit()
        count = self.conn.execute("SELECT COUNT(*) FROM categories").fetchone()[0]
        if count == 0:
            self._seed_sample_data()
        v_count = self.conn.execute("SELECT COUNT(*) FROM videos").fetchone()[0]
        if v_count == 0:
            self._seed_builtin_videos()
        s_count = self.conn.execute("SELECT COUNT(*) FROM songs").fetchone()[0]
        if s_count == 0:
            self._seed_builtin_songs()
        else:
            self.conn.execute(
                """
                UPDATE songs
                SET file_path = 'assets/audio/bai_1_tien_quan_ca_karaoke.mp4',
                    lyrics = ''
                WHERE is_builtin = 1
                  AND (title LIKE 'Tiến quân ca%' OR id = (SELECT MIN(id) FROM songs))
                """
            )
            second_row = self.conn.execute(
                "SELECT id, title, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 1"
            ).fetchone()
            if (
                second_row
                and second_row["is_builtin"] == 1
                and second_row["file_path"] != "assets/audio/bai_2_quoc_te_ca_karaoke.mp4"
            ):
                prev_title = str(second_row["title"] or "")
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Quốc tế ca',
                        author = 'Pierre De Geyter · Eugène Pottier',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_2_quoc_te_ca_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (second_row["id"],),
                )
                if "vì nhân dân quên mình" in prev_title.lower():
                    exists_vnd = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) LIKE '%vì nhân dân quên mình%'"
                    ).fetchone()[0]
                    if exists_vnd == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                "Vì nhân dân quên mình",
                                "Doãn Quang Khải",
                                "15 bài hát quy định trong Quân đội",
                                "Vì nhân dân quên mình, vì nhân dân hy sinh,\nAnh em ơi vì nhân dân quên mình.\nĐoàn vệ quốc chúng ta ở nhân dân mà ra,\nĐược dân mến được dân tin muôn phần.\n\nThề suốt đời suốt đời bảo vệ Tổ quốc,\nQuân với dân một lòng không phân chia.\nDù gian lao không sờn lòng,\nQuyết chiến thắng, vững bước tiến lên!",
                                "assets/audio/nhac_quan_hanh_2.mp3",
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            third_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 2"
            ).fetchone()
            if (
                third_row
                and third_row["is_builtin"] == 1
                and third_row["file_path"] != "assets/audio/bai_3_chao_mung_dang_csvn_karaoke.mp4"
            ):
                prev_title = str(third_row["title"] or "")
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Chào mừng Đảng Cộng sản Việt Nam',
                        author = 'Đỗ Minh',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_3_chao_mung_dang_csvn_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (third_row["id"],),
                )
                if prev_title and "chào mừng đảng" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(third_row["author"] or ""),
                                str(third_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(third_row["lyrics"] or ""),
                                str(third_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            fourth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 3"
            ).fetchone()
            if (
                fourth_row
                and fourth_row["is_builtin"] == 1
                and fourth_row["file_path"] != "assets/audio/bai_4_hat_mai_khuc_quan_hanh_karaoke.mp4"
            ):
                prev_title = str(fourth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%hát mãi khúc quân hành%' AND is_builtin = 1",
                    (fourth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Hát mãi khúc quân hành',
                        author = 'Diệp Minh Tuyền',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_4_hat_mai_khuc_quan_hanh_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (fourth_row["id"],),
                )
                if prev_title and "hát mãi khúc quân hành" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(fourth_row["author"] or ""),
                                str(fourth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(fourth_row["lyrics"] or ""),
                                str(fourth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            fifth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 4"
            ).fetchone()
            if (
                fifth_row
                and fifth_row["is_builtin"] == 1
                and (
                    fifth_row["file_path"] != "assets/audio/bai_5_vi_nhan_dan_quen_minh_karaoke.mp4"
                    or str(fifth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(fifth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%vì nhân dân quên mình%' AND is_builtin = 1",
                    (fifth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Vì nhân dân quên mình',
                        author = 'Doãn Quang Khải',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_5_vi_nhan_dan_quen_minh_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (fifth_row["id"],),
                )
                if prev_title and "vì nhân dân quên mình" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(fifth_row["author"] or ""),
                                str(fifth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(fifth_row["lyrics"] or ""),
                                str(fifth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            sixth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 5"
            ).fetchone()
            if (
                sixth_row
                and sixth_row["is_builtin"] == 1
                and (
                    sixth_row["file_path"]
                    != "assets/audio/bai_6_bac_dang_cung_chung_chau_hanh_quan_karaoke.mp4"
                    or str(sixth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(sixth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%bác đang cùng chúng cháu hành quân%' AND is_builtin = 1",
                    (sixth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Bác đang cùng chúng cháu hành quân',
                        author = 'Huy Thục',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_6_bac_dang_cung_chung_chau_hanh_quan_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (sixth_row["id"],),
                )
                if prev_title and "bác đang cùng chúng cháu hành quân" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(sixth_row["author"] or ""),
                                str(sixth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(sixth_row["lyrics"] or ""),
                                str(sixth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            seventh_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 6"
            ).fetchone()
            if (
                seventh_row
                and seventh_row["is_builtin"] == 1
                and (
                    seventh_row["file_path"]
                    != "assets/audio/bai_7_tien_buoc_duoi_quan_ky_karaoke.mp4"
                    or str(seventh_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(seventh_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%tiến bước dưới quân kỳ%' AND is_builtin = 1",
                    (seventh_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Tiến bước dưới quân kỳ',
                        author = 'Doãn Nho',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_7_tien_buoc_duoi_quan_ky_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (seventh_row["id"],),
                )
                if prev_title and "tiến bước dưới quân kỳ" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(seventh_row["author"] or ""),
                                str(seventh_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(seventh_row["lyrics"] or ""),
                                str(seventh_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            eighth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 7"
            ).fetchone()
            if eighth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Như có Bác Hồ trong ngày vui đại thắng",
                        "Phạm Tuyên",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_8_nhu_co_bac_ho_trong_ngay_vui_dai_thang_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                eighth_row["is_builtin"] == 1
                and (
                    eighth_row["file_path"]
                    != "assets/audio/bai_8_nhu_co_bac_ho_trong_ngay_vui_dai_thang_karaoke.mp4"
                    or str(eighth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(eighth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%như có bác hồ%' AND is_builtin = 1",
                    (eighth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Như có Bác Hồ trong ngày vui đại thắng',
                        author = 'Phạm Tuyên',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_8_nhu_co_bac_ho_trong_ngay_vui_dai_thang_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (eighth_row["id"],),
                )
                if prev_title and "như có bác hồ" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(eighth_row["author"] or ""),
                                str(eighth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(eighth_row["lyrics"] or ""),
                                str(eighth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            ninth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 8"
            ).fetchone()
            if ninth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Tổ quốc trong tim",
                        "Trần Quốc Đạt",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_9_to_quoc_trong_tim_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                ninth_row["is_builtin"] == 1
                and (
                    ninth_row["file_path"]
                    != "assets/audio/bai_9_to_quoc_trong_tim_karaoke.mp4"
                    or str(ninth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(ninth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%tổ quốc trong tim%' AND is_builtin = 1",
                    (ninth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Tổ quốc trong tim',
                        author = 'Trần Quốc Đạt',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_9_to_quoc_trong_tim_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (ninth_row["id"],),
                )
                if prev_title and "tổ quốc trong tim" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(ninth_row["author"] or ""),
                                str(ninth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(ninth_row["lyrics"] or ""),
                                str(ninth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            tenth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 9"
            ).fetchone()
            if tenth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Ước mơ chiến sĩ",
                        "Lưu Hà An",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_10_uoc_mo_chien_si_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                tenth_row["is_builtin"] == 1
                and (
                    tenth_row["file_path"]
                    != "assets/audio/bai_10_uoc_mo_chien_si_karaoke.mp4"
                    or str(tenth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(tenth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%ước mơ chiến sĩ%' AND is_builtin = 1",
                    (tenth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Ước mơ chiến sĩ',
                        author = 'Lưu Hà An',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_10_uoc_mo_chien_si_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (tenth_row["id"],),
                )
                if prev_title and "ước mơ chiến sĩ" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(tenth_row["author"] or ""),
                                str(tenth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(tenth_row["lyrics"] or ""),
                                str(tenth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            eleventh_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 10"
            ).fetchone()
            if eleventh_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Trái tim chiến sĩ",
                        "Trần Viết Được",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_11_trai_tim_chien_si_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                eleventh_row["is_builtin"] == 1
                and (
                    eleventh_row["file_path"]
                    != "assets/audio/bai_11_trai_tim_chien_si_karaoke.mp4"
                    or str(eleventh_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(eleventh_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%trái tim chiến sĩ%' AND is_builtin = 1",
                    (eleventh_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Trái tim chiến sĩ',
                        author = 'Trần Viết Được',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_11_trai_tim_chien_si_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (eleventh_row["id"],),
                )
                if prev_title and "trái tim chiến sĩ" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(eleventh_row["author"] or ""),
                                str(eleventh_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(eleventh_row["lyrics"] or ""),
                                str(eleventh_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            twelfth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 11"
            ).fetchone()
            if twelfth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Thanh niên làm theo lời Bác",
                        "Hoàng Hà",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_12_thanh_nien_lam_theo_loi_bac_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                twelfth_row["is_builtin"] == 1
                and (
                    twelfth_row["file_path"]
                    != "assets/audio/bai_12_thanh_nien_lam_theo_loi_bac_karaoke.mp4"
                    or str(twelfth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(twelfth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND (LOWER(title) LIKE '%thanh niên làm theo lời bác%' OR LOWER(title) LIKE '%đoàn ca%') AND is_builtin = 1",
                    (twelfth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Thanh niên làm theo lời Bác',
                        author = 'Hoàng Hà',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_12_thanh_nien_lam_theo_loi_bac_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (twelfth_row["id"],),
                )
                if (
                    prev_title
                    and "thanh niên làm theo lời bác" not in prev_title.lower()
                    and "đoàn ca" not in prev_title.lower()
                ):
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(twelfth_row["author"] or ""),
                                str(twelfth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(twelfth_row["lyrics"] or ""),
                                str(twelfth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            thirteenth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 12"
            ).fetchone()
            if thirteenth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Cuộc đời vẫn đẹp sao",
                        "Phan Huỳnh Điểu · Dương Hương Ly",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_13_cuoc_doi_van_dep_sao_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                thirteenth_row["is_builtin"] == 1
                and (
                    thirteenth_row["file_path"]
                    != "assets/audio/bai_13_cuoc_doi_van_dep_sao_karaoke.mp4"
                    or str(thirteenth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(thirteenth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%cuộc đời vẫn đẹp sao%' AND is_builtin = 1",
                    (thirteenth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Cuộc đời vẫn đẹp sao',
                        author = 'Phan Huỳnh Điểu · Dương Hương Ly',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_13_cuoc_doi_van_dep_sao_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (thirteenth_row["id"],),
                )
                if prev_title and "cuộc đời vẫn đẹp sao" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(thirteenth_row["author"] or ""),
                                str(thirteenth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(thirteenth_row["lyrics"] or ""),
                                str(thirteenth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            fourteenth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 13"
            ).fetchone()
            if fourteenth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Giải phóng Điện Biên",
                        "Đỗ Nhuận",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_14_giai_phong_dien_bien_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                fourteenth_row["is_builtin"] == 1
                and (
                    fourteenth_row["file_path"]
                    != "assets/audio/bai_14_giai_phong_dien_bien_karaoke.mp4"
                    or str(fourteenth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(fourteenth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND (LOWER(title) LIKE '%giải phóng điện biên%' OR LOWER(title) LIKE '%chiến thắng điện biên%') AND is_builtin = 1",
                    (fourteenth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Giải phóng Điện Biên',
                        author = 'Đỗ Nhuận',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_14_giai_phong_dien_bien_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (fourteenth_row["id"],),
                )
                if (
                    prev_title
                    and "giải phóng điện biên" not in prev_title.lower()
                    and "chiến thắng điện biên" not in prev_title.lower()
                ):
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(fourteenth_row["author"] or ""),
                                str(fourteenth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(fourteenth_row["lyrics"] or ""),
                                str(fourteenth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            fifteenth_row = self.conn.execute(
                "SELECT id, title, author, category_name, lyrics, file_path, is_builtin FROM songs ORDER BY id ASC LIMIT 1 OFFSET 14"
            ).fetchone()
            if fifteenth_row is None:
                self.conn.execute(
                    "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                    (
                        "Ca ngợi Hồ Chủ tịch",
                        "Lưu Hữu Phước · Nguyễn Đình Thi",
                        "15 bài hát quy định trong Quân đội",
                        "",
                        "assets/audio/bai_15_ca_ngoi_ho_chu_tich_karaoke.mp4",
                        datetime.now().isoformat(timespec="seconds"),
                    ),
                )
            elif (
                fifteenth_row["is_builtin"] == 1
                and (
                    fifteenth_row["file_path"]
                    != "assets/audio/bai_15_ca_ngoi_ho_chu_tich_karaoke.mp4"
                    or str(fifteenth_row["lyrics"] or "") != ""
                )
            ):
                prev_title = str(fifteenth_row["title"] or "")
                self.conn.execute(
                    "DELETE FROM songs WHERE id != ? AND LOWER(title) LIKE '%ca ngợi hồ chủ tịch%' AND is_builtin = 1",
                    (fifteenth_row["id"],),
                )
                self.conn.execute(
                    """
                    UPDATE songs
                    SET title = 'Ca ngợi Hồ Chủ tịch',
                        author = 'Lưu Hữu Phước · Nguyễn Đình Thi',
                        category_name = '15 bài hát quy định trong Quân đội',
                        lyrics = '',
                        file_path = 'assets/audio/bai_15_ca_ngoi_ho_chu_tich_karaoke.mp4'
                    WHERE id = ?
                    """,
                    (fifteenth_row["id"],),
                )
                if prev_title and "ca ngợi hồ chủ tịch" not in prev_title.lower():
                    exists_prev = self.conn.execute(
                        "SELECT COUNT(*) FROM songs WHERE LOWER(title) = ?",
                        (prev_title.lower(),),
                    ).fetchone()[0]
                    if exists_prev == 0:
                        self.conn.execute(
                            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,1,?)",
                            (
                                prev_title,
                                str(fifteenth_row["author"] or ""),
                                str(fifteenth_row["category_name"] or "15 bài hát quy định trong Quân đội"),
                                str(fifteenth_row["lyrics"] or ""),
                                str(fifteenth_row["file_path"] or ""),
                                datetime.now().isoformat(timespec="seconds"),
                            ),
                        )
            self.conn.commit()

    def _seed_sample_data(self) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        cur = self.conn.cursor()
        for cat in SAMPLE_DATA:
            cur.execute(
                "INSERT INTO categories (name, description, sort_order, created_at, updated_at) VALUES (?,?,?,?,?)",
                (cat["name"], cat["description"], cat["sort_order"], now, now),
            )
            cat_id = cur.lastrowid
            for lesson in cat["lessons"]:
                cur.execute(
                    "INSERT INTO lessons (category_id, title, content, sort_order, is_studied, created_at, updated_at) VALUES (?,?,?,?,0,?,?)",
                    (cat_id, lesson["title"], lesson["content"], lesson["sort_order"], now, now),
                )
                lesson_id = cur.lastrowid
                for q in lesson["questions"]:
                    cur.execute(
                        "INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
                        (cat_id, lesson_id, q["content"], q["explanation"], "Cơ bản", now, now),
                    )
                    q_id = cur.lastrowid
                    for lbl in ("A", "B", "C", "D"):
                        cur.execute(
                            "INSERT INTO answers (question_id, option_label, content, is_correct) VALUES (?,?,?,?)",
                            (q_id, lbl, q[lbl], 1 if q["correct"] == lbl else 0),
                        )
        self.conn.commit()

    def _seed_builtin_videos(self) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        samples = [
            (
                "Bài giảng 1: Bản chất và truyền thống Quân đội nhân dân Việt Nam",
                "Nhận thức về Đảng, Tổ quốc và Quân đội",
                "Tóm tắt nguyên tắc Đảng lãnh đạo tuyệt đối, trực tiếp về mọi mặt và 3 chức năng cơ bản của Quân đội nhân dân Việt Nam.",
                "assets/videos/bai_giang_truyen_thong_qdnd.mp4",
                1,
                now,
            ),
            (
                "Bài giảng 2: Lễ tiết tác phong và Kỷ luật tự giác, nghiêm minh",
                "Điều lệnh quản lý bộ đội và Kỷ luật Quân đội",
                "Nội dung trọng tâm về chào hỏi, xưng hô quân nhân và 11 chế độ trong ngày tại đơn vị cơ sở.",
                "assets/videos/bai_giang_ky_luat_quan_doi.mp4",
                1,
                now,
            ),
        ]
        self.conn.executemany(
            "INSERT INTO videos (title, category_name, description, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,?)",
            samples,
        )
        self.conn.commit()

    def get_videos(self) -> List[Dict[str, Any]]:
        rows = self.conn.execute("SELECT * FROM videos ORDER BY id ASC").fetchall()
        return [dict(r) for r in rows]

    def add_local_video(
        self, title: str, category_name: str, description: str, source_file: Path
    ) -> int:
        videos_dir = get_app_data_dir() / "videos_offline"
        videos_dir.mkdir(parents=True, exist_ok=True)
        dest_name = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{source_file.name}"
        dest_path = videos_dir / dest_name
        shutil.copyfile(source_file, dest_path)

        now = datetime.now().isoformat(timespec="seconds")
        cur = self.conn.cursor()
        cur.execute(
            "INSERT INTO videos (title, category_name, description, file_path, is_builtin, created_at) VALUES (?,?,?,?,0,?)",
            (
                title.strip() or source_file.stem,
                category_name.strip() or "Video đơn vị bổ sung",
                description.strip(),
                str(dest_path),
                now,
            ),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def update_video(
        self, video_id: int, title: str, category_name: str, description: str
    ) -> None:
        self.conn.execute(
            "UPDATE videos SET title = ?, category_name = ?, description = ? WHERE id = ?",
            (
                title.strip() or "Video bổ trợ",
                category_name.strip() or "Video bổ trợ",
                description.strip(),
                video_id,
            ),
        )
        self.conn.commit()

    def delete_video(self, video_id: int) -> None:
        row = self.conn.execute(
            "SELECT file_path, is_builtin FROM videos WHERE id = ?", (video_id,)
        ).fetchone()
        if row and row["is_builtin"] == 0:
            fp = Path(row["file_path"])
            if fp.exists():
                try:
                    fp.unlink()
                except OSError:
                    pass
        self.conn.execute("DELETE FROM videos WHERE id = ?", (video_id,))
        self.conn.commit()

    def _seed_builtin_songs(self) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        samples = [
            (
                "Tiến quân ca (Quốc ca Việt Nam)",
                "Văn Cao",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_1_tien_quan_ca_karaoke.mp4",
                1,
                now,
            ),
            (
                "Quốc tế ca",
                "Pierre De Geyter · Eugène Pottier",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_2_quoc_te_ca_karaoke.mp4",
                1,
                now,
            ),
            (
                "Chào mừng Đảng Cộng sản Việt Nam",
                "Đỗ Minh",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_3_chao_mung_dang_csvn_karaoke.mp4",
                1,
                now,
            ),
            (
                "Hát mãi khúc quân hành",
                "Diệp Minh Tuyền",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_4_hat_mai_khuc_quan_hanh_karaoke.mp4",
                1,
                now,
            ),
            (
                "Vì nhân dân quên mình",
                "Doãn Quang Khải",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_5_vi_nhan_dan_quen_minh_karaoke.mp4",
                1,
                now,
            ),
            (
                "Bác đang cùng chúng cháu hành quân",
                "Huy Thục",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_6_bac_dang_cung_chung_chau_hanh_quan_karaoke.mp4",
                1,
                now,
            ),
            (
                "Tiến bước dưới quân kỳ",
                "Doãn Nho",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_7_tien_buoc_duoi_quan_ky_karaoke.mp4",
                1,
                now,
            ),
            (
                "Như có Bác Hồ trong ngày vui đại thắng",
                "Phạm Tuyên",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_8_nhu_co_bac_ho_trong_ngay_vui_dai_thang_karaoke.mp4",
                1,
                now,
            ),
            (
                "Tổ quốc trong tim",
                "Trần Quốc Đạt",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_9_to_quoc_trong_tim_karaoke.mp4",
                1,
                now,
            ),
            (
                "Ước mơ chiến sĩ",
                "Lưu Hà An",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_10_uoc_mo_chien_si_karaoke.mp4",
                1,
                now,
            ),
            (
                "Trái tim chiến sĩ",
                "Trần Viết Được",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_11_trai_tim_chien_si_karaoke.mp4",
                1,
                now,
            ),
            (
                "Thanh niên làm theo lời Bác",
                "Hoàng Hà",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_12_thanh_nien_lam_theo_loi_bac_karaoke.mp4",
                1,
                now,
            ),
            (
                "Cuộc đời vẫn đẹp sao",
                "Phan Huỳnh Điểu · Dương Hương Ly",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_13_cuoc_doi_van_dep_sao_karaoke.mp4",
                1,
                now,
            ),
            (
                "Giải phóng Điện Biên",
                "Đỗ Nhuận",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_14_giai_phong_dien_bien_karaoke.mp4",
                1,
                now,
            ),
            (
                "Ca ngợi Hồ Chủ tịch",
                "Lưu Hữu Phước · Nguyễn Đình Thi",
                "15 bài hát quy định trong Quân đội",
                "",
                "assets/audio/bai_15_ca_ngoi_ho_chu_tich_karaoke.mp4",
                1,
                now,
            ),
        ]
        self.conn.executemany(
            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,?,?)",
            samples,
        )
        self.conn.commit()

    def get_songs(self) -> List[Dict[str, Any]]:
        rows = self.conn.execute("SELECT * FROM songs ORDER BY id ASC").fetchall()
        return [dict(r) for r in rows]

    def add_song(
        self,
        title: str,
        author: str,
        category_name: str,
        lyrics: str,
        source_file: Optional[Path] = None,
    ) -> int:
        stored_path = ""
        if source_file is not None and source_file.exists():
            songs_dir = get_app_data_dir() / "songs_offline"
            songs_dir.mkdir(parents=True, exist_ok=True)
            dest_name = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{source_file.name}"
            dest_path = songs_dir / dest_name
            shutil.copyfile(source_file, dest_path)
            stored_path = str(dest_path)

        now = datetime.now().isoformat(timespec="seconds")
        cur = self.conn.cursor()
        cur.execute(
            "INSERT INTO songs (title, author, category_name, lyrics, file_path, is_builtin, created_at) VALUES (?,?,?,?,?,0,?)",
            (
                title.strip() or (source_file.stem if source_file else "Bài hát mới"),
                author.strip() or "Sưu tầm đơn vị",
                category_name.strip() or "Bài hát đơn vị",
                lyrics.strip(),
                stored_path,
                now,
            ),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def update_song(
        self,
        song_id: int,
        title: str,
        author: str,
        category_name: str,
        lyrics: str,
        source_file: Optional[Path] = None,
    ) -> None:
        if source_file is not None and source_file.exists():
            row = self.conn.execute(
                "SELECT file_path, is_builtin FROM songs WHERE id = ?", (song_id,)
            ).fetchone()
            if row and row["is_builtin"] == 0 and row["file_path"]:
                old_fp = Path(row["file_path"])
                if old_fp.exists():
                    try:
                        old_fp.unlink()
                    except OSError:
                        pass
            songs_dir = get_app_data_dir() / "songs_offline"
            songs_dir.mkdir(parents=True, exist_ok=True)
            dest_name = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{source_file.name}"
            dest_path = songs_dir / dest_name
            shutil.copyfile(source_file, dest_path)
            self.conn.execute(
                "UPDATE songs SET title = ?, author = ?, category_name = ?, lyrics = ?, file_path = ?, is_builtin = 0 WHERE id = ?",
                (
                    title.strip(),
                    author.strip(),
                    category_name.strip(),
                    lyrics.strip(),
                    str(dest_path),
                    song_id,
                ),
            )
        else:
            self.conn.execute(
                "UPDATE songs SET title = ?, author = ?, category_name = ?, lyrics = ? WHERE id = ?",
                (title.strip(), author.strip(), category_name.strip(), lyrics.strip(), song_id),
            )
        self.conn.commit()

    def delete_song(self, song_id: int) -> None:
        row = self.conn.execute(
            "SELECT file_path, is_builtin FROM songs WHERE id = ?", (song_id,)
        ).fetchone()
        if row and row["is_builtin"] == 0 and row["file_path"]:
            fp = Path(row["file_path"])
            if fp.exists():
                try:
                    fp.unlink()
                except OSError:
                    pass
        self.conn.execute("DELETE FROM songs WHERE id = ?", (song_id,))
        self.conn.commit()

    def get_learner_profile(self) -> Optional[Dict[str, str]]:
        row = self.conn.execute("SELECT * FROM learner_profile WHERE id = 1").fetchone()
        if not row:
            return None
        return {
            "full_name": str(row["full_name"] or ""),
            "rank": str(row["rank"] or ""),
            "position": str(row["position"] or ""),
            "unit": str(row["unit"] or ""),
        }

    def save_learner_profile(
        self, full_name: str, rank: str, position: str, unit: str
    ) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        self.conn.execute(
            """
            INSERT INTO learner_profile (id, full_name, rank, position, unit, updated_at)
            VALUES (1, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                full_name = excluded.full_name,
                rank = excluded.rank,
                position = excluded.position,
                unit = excluded.unit,
                updated_at = excluded.updated_at
            """,
            (full_name.strip(), rank.strip(), position.strip(), unit.strip(), now),
        )
        self.conn.commit()

    def get_summary_counts(self) -> Dict[str, Any]:
        c_cnt = self.conn.execute("SELECT COUNT(*) FROM categories").fetchone()[0]
        l_cnt = self.conn.execute("SELECT COUNT(*) FROM lessons").fetchone()[0]
        s_cnt = self.conn.execute("SELECT COUNT(*) FROM lessons WHERE is_studied = 1").fetchone()[0]
        q_cnt = self.conn.execute("SELECT COUNT(*) FROM questions").fetchone()[0]
        e_cnt = self.conn.execute("SELECT COUNT(*) FROM exam_results").fetchone()[0]
        v_cnt = self.conn.execute("SELECT COUNT(*) FROM videos").fetchone()[0]
        song_cnt = self.conn.execute("SELECT COUNT(*) FROM songs").fetchone()[0]
        avg_score = self.conn.execute("SELECT COALESCE(AVG(score_100), 0) FROM exam_results").fetchone()[0]
        max_score = self.conn.execute("SELECT COALESCE(MAX(score_100), 0) FROM exam_results").fetchone()[0]
        return {
            "categories": c_cnt,
            "lessons": l_cnt,
            "studied_lessons": s_cnt,
            "questions": q_cnt,
            "exams": e_cnt,
            "videos": v_cnt,
            "songs": song_cnt,
            "avg_score": round(float(avg_score), 1),
            "max_score": round(float(max_score), 1),
        }

    def get_categories(self) -> List[Dict[str, Any]]:
        rows = self.conn.execute(
            """
            SELECT c.*,
                (SELECT COUNT(*) FROM lessons l WHERE l.category_id = c.id) AS lesson_count,
                (SELECT COUNT(*) FROM questions q WHERE q.category_id = c.id) AS question_count
            FROM categories c ORDER BY c.sort_order ASC, c.id ASC
            """
        ).fetchall()
        return [dict(r) for r in rows]

    def add_category(self, name: str, description: str = "") -> int:
        now = datetime.now().isoformat(timespec="seconds")
        max_ord = self.conn.execute("SELECT COALESCE(MAX(sort_order), 0) FROM categories").fetchone()[0]
        cur = self.conn.cursor()
        cur.execute(
            "INSERT INTO categories (name, description, sort_order, created_at, updated_at) VALUES (?,?,?,?,?)",
            (name.strip(), description.strip(), int(max_ord) + 1, now, now),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def update_category(self, cat_id: int, name: str, description: str = "") -> None:
        now = datetime.now().isoformat(timespec="seconds")
        self.conn.execute(
            "UPDATE categories SET name = ?, description = ?, updated_at = ? WHERE id = ?",
            (name.strip(), description.strip(), now, cat_id),
        )
        self.conn.commit()

    def delete_category(self, cat_id: int) -> None:
        self.conn.execute("DELETE FROM categories WHERE id = ?", (cat_id,))
        self.conn.commit()

    def get_lessons(self, category_id: Optional[int] = None) -> List[Dict[str, Any]]:
        sql = """
            SELECT l.*, c.name AS category_name,
                (SELECT COUNT(*) FROM questions q WHERE q.lesson_id = l.id) AS question_count
            FROM lessons l
            INNER JOIN categories c ON c.id = l.category_id
        """
        params: tuple = ()
        if category_id is not None:
            sql += " WHERE l.category_id = ?"
            params = (category_id,)
        sql += " ORDER BY c.sort_order ASC, l.sort_order ASC, l.id ASC"
        return [dict(r) for r in self.conn.execute(sql, params).fetchall()]

    def add_lesson(self, category_id: int, title: str, content: str = "") -> int:
        now = datetime.now().isoformat(timespec="seconds")
        max_ord = self.conn.execute(
            "SELECT COALESCE(MAX(sort_order), 0) FROM lessons WHERE category_id = ?",
            (category_id,),
        ).fetchone()[0]
        cur = self.conn.cursor()
        cur.execute(
            "INSERT INTO lessons (category_id, title, content, sort_order, is_studied, created_at, updated_at) VALUES (?,?,?,?,0,?,?)",
            (category_id, title.strip(), content.strip(), int(max_ord) + 1, now, now),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def update_lesson(self, lesson_id: int, category_id: int, title: str, content: str) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        self.conn.execute(
            "UPDATE lessons SET category_id = ?, title = ?, content = ?, updated_at = ? WHERE id = ?",
            (category_id, title.strip(), content.strip(), now, lesson_id),
        )
        self.conn.execute(
            "UPDATE questions SET category_id = ?, updated_at = ? WHERE lesson_id = ?",
            (category_id, now, lesson_id),
        )
        self.conn.commit()

    def delete_lesson(self, lesson_id: int) -> None:
        self.conn.execute("DELETE FROM lessons WHERE id = ?", (lesson_id,))
        self.conn.commit()

    def mark_lesson_studied(self, lesson_id: int, studied: bool = True) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        self.conn.execute(
            "UPDATE lessons SET is_studied = ?, studied_at = ?, updated_at = ? WHERE id = ?",
            (1 if studied else 0, now if studied else None, now, lesson_id),
        )
        self.conn.commit()

    def add_question(
        self,
        category_id: int,
        lesson_id: int,
        content: str,
        options: Dict[str, str],
        correct_option: str,
        explanation: str = "",
    ) -> int:
        now = datetime.now().isoformat(timespec="seconds")
        cur = self.conn.cursor()
        cur.execute(
            "INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
            (category_id, lesson_id, content.strip(), explanation.strip(), "Cơ bản", now, now),
        )
        q_id = int(cur.lastrowid)
        for lbl in ("A", "B", "C", "D"):
            cur.execute(
                "INSERT INTO answers (question_id, option_label, content, is_correct) VALUES (?,?,?,?)",
                (q_id, lbl, options[lbl].strip(), 1 if correct_option == lbl else 0),
            )
        self.conn.commit()
        return q_id

    def update_question(
        self,
        q_id: int,
        category_id: int,
        lesson_id: int,
        content: str,
        options: Dict[str, str],
        correct_option: str,
        explanation: str = "",
    ) -> None:
        now = datetime.now().isoformat(timespec="seconds")
        cur = self.conn.cursor()
        cur.execute(
            "UPDATE questions SET category_id = ?, lesson_id = ?, content = ?, explanation = ?, updated_at = ? WHERE id = ?",
            (category_id, lesson_id, content.strip(), explanation.strip(), now, q_id),
        )
        cur.execute("DELETE FROM answers WHERE question_id = ?", (q_id,))
        for lbl in ("A", "B", "C", "D"):
            cur.execute(
                "INSERT INTO answers (question_id, option_label, content, is_correct) VALUES (?,?,?,?)",
                (q_id, lbl, options[lbl].strip(), 1 if correct_option == lbl else 0),
            )
        self.conn.commit()

    def delete_question(self, q_id: int) -> None:
        self.conn.execute("DELETE FROM questions WHERE id = ?", (q_id,))
        self.conn.commit()

    def get_questions(
        self, category_id: Optional[int] = None, lesson_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        clauses = []
        params: List[Any] = []
        if category_id is not None:
            clauses.append("q.category_id = ?")
            params.append(category_id)
        if lesson_id is not None:
            clauses.append("q.lesson_id = ?")
            params.append(lesson_id)
        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        q_rows = self.conn.execute(
            f"""
            SELECT q.*, c.name AS category_name, l.title AS lesson_title
            FROM questions q
            INNER JOIN categories c ON c.id = q.category_id
            INNER JOIN lessons l ON l.id = q.lesson_id
            {where_sql}
            ORDER BY q.id ASC
            """,
            params,
        ).fetchall()

        out: List[Dict[str, Any]] = []
        for q in q_rows:
            ans_rows = self.conn.execute(
                "SELECT option_label, content, is_correct FROM answers WHERE question_id = ? ORDER BY option_label ASC",
                (q["id"],),
            ).fetchall()
            options = {"A": "", "B": "", "C": "", "D": ""}
            correct = "A"
            for a in ans_rows:
                options[a["option_label"]] = a["content"]
                if a["is_correct"] == 1:
                    correct = a["option_label"]
            item = dict(q)
            item["options"] = options
            item["correct_option"] = correct
            out.append(item)
        return out

    def save_exam_result(
        self,
        learner_name: str,
        learner_unit: str,
        title: str,
        mode: str,
        duration_minutes: int,
        elapsed_seconds: int,
        timed_out: bool,
        items: List[Dict[str, Any]],
    ) -> int:
        now = datetime.now().isoformat(timespec="seconds")
        total = len(items)
        correct = sum(1 for i in items if i["selected_option"] == i["correct_option"])
        wrong = total - correct
        score_100 = round((correct / total) * 100.0, 1) if total > 0 else 0.0
        accuracy = score_100

        cur = self.conn.cursor()
        cur.execute(
            """
            INSERT INTO exam_sessions (learner_name, learner_unit, title, mode, total_questions, duration_minutes, started_at, status)
            VALUES (?,?,?,?,?,?,?,?)
            """,
            (
                learner_name.strip() or "Học viên",
                learner_unit.strip() or "Đơn vị",
                title,
                mode,
                total,
                duration_minutes,
                now,
                "timeout" if timed_out else "completed",
            ),
        )
        session_id = cur.lastrowid
        cur.execute(
            """
            INSERT INTO exam_results (session_id, total_questions, correct_count, wrong_count, score_100, accuracy_percent, elapsed_seconds, submitted_at)
            VALUES (?,?,?,?,?,?,?,?)
            """,
            (session_id, total, correct, wrong, score_100, accuracy, elapsed_seconds, now),
        )
        result_id = cur.lastrowid

        for i in items:
            is_ok = 1 if i["selected_option"] == i["correct_option"] else 0
            cur.execute(
                """
                INSERT INTO exam_details (result_id, question_id, question_text, selected_option, correct_option, options_json, explanation, is_correct)
                VALUES (?,?,?,?,?,?,?,?)
                """,
                (
                    result_id,
                    i["question_id"],
                    i["question_text"],
                    i["selected_option"],
                    i["correct_option"],
                    json.dumps(i["options"], ensure_ascii=False),
                    i.get("explanation", ""),
                    is_ok,
                ),
            )
        self.conn.commit()
        return int(result_id)

    def get_exam_results(self) -> List[Dict[str, Any]]:
        rows = self.conn.execute(
            """
            SELECT er.*, es.title AS exam_title, es.learner_name, es.learner_unit, es.status
            FROM exam_results er
            INNER JOIN exam_sessions es ON es.id = er.session_id
            ORDER BY er.submitted_at DESC, er.id DESC
            """
        ).fetchall()
        return [dict(r) for r in rows]

    def get_exam_result_details(self, result_id: int) -> List[Dict[str, Any]]:
        rows = self.conn.execute(
            "SELECT * FROM exam_details WHERE result_id = ? ORDER BY id ASC",
            (result_id,),
        ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["options"] = json.loads(d["options_json"])
            out.append(d)
        return out

    def update_exam_result_title(self, session_id: int, title: str) -> None:
        self.conn.execute(
            "UPDATE exam_sessions SET title = ? WHERE id = ?",
            (title.strip(), session_id),
        )
        self.conn.commit()

    def delete_exam_result(self, result_id: int) -> None:
        row = self.conn.execute(
            "SELECT session_id FROM exam_results WHERE id = ?", (result_id,)
        ).fetchone()
        self.conn.execute("DELETE FROM exam_results WHERE id = ?", (result_id,))
        if row and row["session_id"] is not None:
            self.conn.execute("DELETE FROM exam_sessions WHERE id = ?", (row["session_id"],))
        self.conn.commit()

    def clear_all_exam_results(self) -> None:
        self.conn.execute("DELETE FROM exam_details")
        self.conn.execute("DELETE FROM exam_results")
        self.conn.execute("DELETE FROM exam_sessions")
        self.conn.commit()

    def export_results_csv(self, dest_path: Path) -> None:
        results = self.get_exam_results()
        with open(dest_path, "w", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f)
            writer.writerow(
                ["STT", "Thời gian nộp", "Họ và tên", "Đơn vị", "Bài kiểm tra", "Số câu đúng", "Tổng câu", "Điểm (/100)", "Thời gian làm (giây)"]
            )
            for idx, r in enumerate(results, start=1):
                writer.writerow([
                    idx,
                    r["submitted_at"],
                    r["learner_name"],
                    r["learner_unit"],
                    r["exam_title"],
                    r["correct_count"],
                    r["total_questions"],
                    r["score_100"],
                    r["elapsed_seconds"],
                ])

    def export_results_json(self, dest_path: Path) -> None:
        results = self.get_exam_results()
        for r in results:
            r["details"] = self.get_exam_result_details(r["id"])
        with open(dest_path, "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)

    def import_questions_json(self, src_path: Path) -> int:
        with open(src_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, list):
            raise ValueError("Tệp JSON phải là danh sách câu hỏi.")

        now = datetime.now().isoformat(timespec="seconds")
        inserted = 0
        cur = self.conn.cursor()
        for row in data:
            cat_name = str(row.get("chu_de") or row.get("category") or "Chủ đề bổ sung").strip()
            lesson_title = str(row.get("bai_hoc") or row.get("lesson") or "Bài học bổ sung").strip()
            content = str(row.get("cau_hoi") or row.get("content") or "").strip()
            opt_a = str(row.get("phuong_an_a") or row.get("A") or "").strip()
            opt_b = str(row.get("phuong_an_b") or row.get("B") or "").strip()
            opt_c = str(row.get("phuong_an_c") or row.get("C") or "").strip()
            opt_d = str(row.get("phuong_an_d") or row.get("D") or "").strip()
            correct = str(row.get("dap_an_dung") or row.get("correct") or "A").strip().upper()
            explanation = str(row.get("giai_thich") or row.get("explanation") or "").strip()
            if not content or not (opt_a and opt_b and opt_c and opt_d) or correct not in ("A", "B", "C", "D"):
                continue

            cat_row = cur.execute("SELECT id FROM categories WHERE LOWER(name) = LOWER(?) LIMIT 1", (cat_name,)).fetchone()
            if cat_row:
                cat_id = cat_row[0]
            else:
                cur.execute(
                    "INSERT INTO categories (name, description, sort_order, created_at, updated_at) VALUES (?,?,99,?,?)",
                    (cat_name, "", now, now),
                )
                cat_id = cur.lastrowid

            lesson_row = cur.execute(
                "SELECT id FROM lessons WHERE category_id = ? AND LOWER(title) = LOWER(?) LIMIT 1",
                (cat_id, lesson_title),
            ).fetchone()
            if lesson_row:
                lesson_id = lesson_row[0]
            else:
                cur.execute(
                    "INSERT INTO lessons (category_id, title, content, sort_order, is_studied, created_at, updated_at) VALUES (?,?,?,?,0,?,?)",
                    (cat_id, lesson_title, "", 99, now, now),
                )
                lesson_id = cur.lastrowid

            cur.execute(
                "INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
                (cat_id, lesson_id, content, explanation, "Cơ bản", now, now),
            )
            q_id = cur.lastrowid
            for lbl, val in (("A", opt_a), ("B", opt_b), ("C", opt_c), ("D", opt_d)):
                cur.execute(
                    "INSERT INTO answers (question_id, option_label, content, is_correct) VALUES (?,?,?,?)",
                    (q_id, lbl, val, 1 if correct == lbl else 0),
                )
            inserted += 1
        self.conn.commit()
        return inserted

    @staticmethod
    def _strip_accents_upper(text: str) -> str:
        import unicodedata

        nfkd = unicodedata.normalize("NFKD", text)
        return "".join(ch for ch in nfkd if not unicodedata.combining(ch)).upper().strip()

    @staticmethod
    def _is_red_hex(hex_val: str) -> bool:
        val = (hex_val or "").strip().lstrip("#").upper()
        if len(val) != 6 or val in ("000000", "AUTO"):
            return False
        try:
            r = int(val[0:2], 16)
            g = int(val[2:4], 16)
            b = int(val[4:6], 16)
            return r >= 150 and g <= 90 and b <= 90
        except ValueError:
            return False

    @classmethod
    def _extract_docx_paragraph_text(cls, p_elem: ET.Element, ns: Dict[str, str]) -> Tuple[str, bool]:
        parts: List[str] = []
        has_marker = False
        for r in p_elem.findall(".//w:r", ns):
            r_text = "".join(t.text or "" for t in r.findall(".//w:t", ns))
            if not r_text:
                continue
            rpr = r.find("w:rPr", ns)
            if rpr is not None:
                u_el = rpr.find("w:u", ns)
                u_val = (u_el.attrib.get(f"{{{ns['w']}}}val", "") if u_el is not None else "").lower()
                hl_el = rpr.find("w:highlight", ns)
                hl_val = (hl_el.attrib.get(f"{{{ns['w']}}}val", "") if hl_el is not None else "").lower()
                col_el = rpr.find("w:color", ns)
                col_val = col_el.attrib.get(f"{{{ns['w']}}}val", "") if col_el is not None else ""
                if (u_el is not None and u_val != "none") or (hl_el is not None and hl_val != "none") or cls._is_red_hex(col_val):
                    has_marker = True
            parts.append(r_text)
        text = re.sub(r"\s+", " ", "".join(parts)).strip()
        return text, has_marker

    @staticmethod
    def _split_inline_options(line: str) -> List[str]:
        parts = re.split(r"(?=\*?[A-D][\.\)\:]\s+)", line)
        out = [p.strip() for p in parts if p.strip()]
        return out if len(out) > 1 else [line]

    @staticmethod
    def _clean_option_value(raw: str) -> Tuple[str, bool]:
        text = raw.strip()
        marked = False
        if re.search(r"\((?:đúng|dung|correct)\)\s*$", text, flags=re.IGNORECASE):
            marked = True
            text = re.sub(r"\((?:đúng|dung|correct)\)\s*$", "", text, flags=re.IGNORECASE).strip()
        if text.endswith("*"):
            marked = True
            text = text[:-1].strip()
        return text, marked

    @classmethod
    def _parse_docx_file(cls, src_path: Path) -> Tuple[List[Dict[str, str]], List[str]]:
        if src_path.suffix.lower() == ".doc":
            raise ValueError(
                "Định dạng .doc cũ chưa được hỗ trợ trực tiếp. Vui lòng mở bằng Microsoft Word và lưu lại thành .docx."
            )

        with zipfile.ZipFile(src_path, "r") as zf:
            if "word/document.xml" not in zf.namelist():
                raise ValueError("File Word (.docx) không hợp lệ (thiếu word/document.xml).")
            xml_bytes = zf.read("word/document.xml")

        ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
        root = ET.fromstring(xml_bytes)
        body = root.find("w:body", ns)
        if body is None:
            return [], ["Không tìm thấy nội dung trong tài liệu Word."]

        parsed_rows: List[Dict[str, str]] = []
        errors: List[str] = []

        # 1. Check tables first
        for tbl in body.findall("w:tbl", ns):
            for idx, tr in enumerate(tbl.findall("w:tr", ns)):
                cells: List[str] = []
                for tc in tr.findall("w:tc", ns):
                    tc_texts = []
                    for p in tc.findall(".//w:p", ns):
                        txt, _ = cls._extract_docx_paragraph_text(p, ns)
                        if txt:
                            tc_texts.append(txt)
                    cells.append(" ".join(tc_texts).strip())
                if len(cells) < 6:
                    continue
                if idx == 0:
                    first_norm = cls._strip_accents_upper(" ".join(cells[:3]))
                    if "CAU HOI" in first_norm or "NOI DUNG" in first_norm or "PHUONG AN" in first_norm:
                        continue
                offset = 1 if (len(cells) >= 7 and re.fullmatch(r"\d+", cells[0])) else 0
                if len(cells) < offset + 6:
                    continue
                q_text = cells[offset]
                opt_a, opt_b, opt_c, opt_d = cells[offset + 1 : offset + 5]
                corr = cls._strip_accents_upper(cells[offset + 5] or "A")[:1]
                expl = cells[offset + 6] if len(cells) > offset + 6 else ""
                if not q_text or not (opt_a and opt_b and opt_c and opt_d) or corr not in ("A", "B", "C", "D"):
                    errors.append(f"Bảng dòng {idx + 1}: thiếu câu hỏi, đáp án A/B/C/D hoặc đáp án đúng không hợp lệ.")
                    continue
                parsed_rows.append(
                    {
                        "category": "",
                        "lesson": "",
                        "content": q_text,
                        "A": opt_a,
                        "B": opt_b,
                        "C": opt_c,
                        "D": opt_d,
                        "correct": corr,
                        "explanation": expl,
                    }
                )

        # 2. Extract paragraphs outside tables
        paragraphs: List[Tuple[str, bool]] = []
        for child in list(body):
            tag = child.tag.split("}")[-1]
            if tag == "p":
                txt, marked = cls._extract_docx_paragraph_text(child, ns)
                if txt:
                    paragraphs.append((txt, marked))

        current_cat = ""
        current_lesson = ""
        current: Optional[Dict[str, Any]] = None
        last_field = ""

        def flush_current() -> None:
            nonlocal current, last_field
            if not current:
                return
            if (
                current["content"]
                and current["A"]
                and current["B"]
                and current["C"]
                and current["D"]
            ):
                corr = current["correct"] if current["correct"] in ("A", "B", "C", "D") else "A"
                parsed_rows.append(
                    {
                        "category": current["category"],
                        "lesson": current["lesson"],
                        "content": current["content"],
                        "A": current["A"],
                        "B": current["B"],
                        "C": current["C"],
                        "D": current["D"],
                        "correct": corr,
                        "explanation": current["explanation"],
                    }
                )
            elif current["content"]:
                preview = current["content"][:48]
                errors.append(f'Câu "{preview}..." thiếu đủ 4 phương án A, B, C, D (đã bỏ qua).')
            current = None
            last_field = ""

        for raw_text, line_marked in paragraphs:
            cat_match = re.match(r"^(?:Chủ đề|Chu de)\s*[:\-]\s*(.+)$", raw_text, flags=re.IGNORECASE)
            if cat_match:
                flush_current()
                current_cat = cat_match.group(1).strip()
                continue

            lesson_match = re.match(r"^(?:Bài học|Bai hoc|Bài ôn tập|Bai on tap)\s*[:\-]\s*(.+)$", raw_text, flags=re.IGNORECASE)
            if lesson_match:
                flush_current()
                current_lesson = lesson_match.group(1).strip()
                continue

            q_match = re.match(r"^(?:Câu(?:\s+hỏi)?|Cau(?:\s+hoi)?)\s*\d*\s*[:\.\)]\s*(.+)$", raw_text, flags=re.IGNORECASE)
            if not q_match:
                q_match = re.match(r"^\d+[\.\)]\s+(.+)$", raw_text)
            if q_match:
                flush_current()
                current = {
                    "category": current_cat,
                    "lesson": current_lesson,
                    "content": q_match.group(1).strip(),
                    "A": "",
                    "B": "",
                    "C": "",
                    "D": "",
                    "correct": "",
                    "explanation": "",
                }
                last_field = "content"
                continue

            if current is None:
                continue

            ans_match = re.match(r"^(?:Đáp án(?:\s+đúng)?|Dap an(?:\s+dung)?)\s*[:\-]\s*([A-Da-d])\b", raw_text, flags=re.IGNORECASE)
            if ans_match:
                current["correct"] = ans_match.group(1).upper()
                last_field = ""
                continue

            exp_match = re.match(r"^(?:Giải thích|Giai thich)\s*[:\-]\s*(.+)$", raw_text, flags=re.IGNORECASE)
            if exp_match:
                current["explanation"] = exp_match.group(1).strip()
                last_field = "explanation"
                continue

            segments = cls._split_inline_options(raw_text)
            matched_option = False
            for seg in segments:
                opt_match = re.match(r"^(\*?)\s*([A-Da-d])[\.\)\:]\s*(.+)$", seg)
                if opt_match:
                    matched_option = True
                    has_star = bool(opt_match.group(1))
                    lbl = opt_match.group(2).upper()
                    cleaned, end_marked = cls._clean_option_value(opt_match.group(3))
                    current[lbl] = cleaned
                    if has_star or end_marked or (len(segments) == 1 and line_marked):
                        current["correct"] = lbl
                    last_field = lbl
            if matched_option:
                continue

            if last_field == "content":
                current["content"] = f"{current['content']} {raw_text}".strip()
            elif last_field == "explanation":
                current["explanation"] = f"{current['explanation']} {raw_text}".strip()
            elif last_field in ("A", "B", "C", "D"):
                current[last_field] = f"{current[last_field]} {raw_text}".strip()

        flush_current()
        if not parsed_rows and not errors:
            errors.append("Không tìm thấy câu hỏi nào theo định dạng Câu 1: ... / A. ... B. ... C. ... D. ... / Đáp án: A.")
        return parsed_rows, errors

    def import_questions_docx(
        self,
        src_path: Path,
        default_category_id: Optional[int] = None,
        default_lesson_id: Optional[int] = None,
        force_default_target: bool = False,
    ) -> Dict[str, Any]:
        rows, errors = self._parse_docx_file(src_path)
        now = datetime.now().isoformat(timespec="seconds")
        cur = self.conn.cursor()
        inserted = 0

        for row in rows:
            if force_default_target and default_category_id and default_lesson_id:
                cat_id = default_category_id
                lesson_id = default_lesson_id
            else:
                cat_name = row["category"].strip()
                lesson_title = row["lesson"].strip()

                if cat_name:
                    cat_row = cur.execute("SELECT id FROM categories WHERE LOWER(name) = LOWER(?) LIMIT 1", (cat_name,)).fetchone()
                    if cat_row:
                        cat_id = int(cat_row[0])
                    else:
                        cur.execute(
                            "INSERT INTO categories (name, description, sort_order, created_at, updated_at) VALUES (?,?,99,?,?)",
                            (cat_name, "", now, now),
                        )
                        cat_id = int(cur.lastrowid)
                elif default_category_id:
                    cat_id = default_category_id
                else:
                    cat_row = cur.execute("SELECT id FROM categories ORDER BY id ASC LIMIT 1").fetchone()
                    if cat_row:
                        cat_id = int(cat_row[0])
                    else:
                        cur.execute(
                            "INSERT INTO categories (name, description, sort_order, created_at, updated_at) VALUES (?,?,1,?,?)",
                            ("Chủ đề bổ sung", "", now, now),
                        )
                        cat_id = int(cur.lastrowid)

                if lesson_title:
                    l_row = cur.execute(
                        "SELECT id FROM lessons WHERE category_id = ? AND LOWER(title) = LOWER(?) LIMIT 1",
                        (cat_id, lesson_title),
                    ).fetchone()
                    if l_row:
                        lesson_id = int(l_row[0])
                    else:
                        cur.execute(
                            "INSERT INTO lessons (category_id, title, content, sort_order, is_studied, created_at, updated_at) VALUES (?,?,?,?,0,?,?)",
                            (cat_id, lesson_title, "", 99, now, now),
                        )
                        lesson_id = int(cur.lastrowid)
                elif default_lesson_id:
                    lesson_id = default_lesson_id
                else:
                    l_row = cur.execute(
                        "SELECT id FROM lessons WHERE category_id = ? ORDER BY id ASC LIMIT 1",
                        (cat_id,),
                    ).fetchone()
                    if l_row:
                        lesson_id = int(l_row[0])
                    else:
                        cur.execute(
                            "INSERT INTO lessons (category_id, title, content, sort_order, is_studied, created_at, updated_at) VALUES (?,?,?,?,0,?,?)",
                            (cat_id, "Bài học bổ sung", "", 1, now, now),
                        )
                        lesson_id = int(cur.lastrowid)

            cur.execute(
                "INSERT INTO questions (category_id, lesson_id, content, explanation, difficulty, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
                (cat_id, lesson_id, row["content"], row["explanation"], "Cơ bản", now, now),
            )
            q_id = int(cur.lastrowid)
            for lbl in ("A", "B", "C", "D"):
                cur.execute(
                    "INSERT INTO answers (question_id, option_label, content, is_correct) VALUES (?,?,?,?)",
                    (q_id, lbl, row[lbl], 1 if row["correct"] == lbl else 0),
                )
            inserted += 1

        self.conn.commit()
        return {"inserted": inserted, "errors": errors}

    @staticmethod
    def export_word_template(dest_path: Path) -> None:
        lines = [
            "MẪU NHẬP CÂU HỎI TRẮC NGHIỆM TỪ FILE WORD (.docx)",
            "Hướng dẫn: Soạn mỗi câu theo mẫu Câu 1:, các đáp án A. B. C. D. và dòng Đáp án: A (hoặc gạch chân / đánh dấu * đáp án đúng).",
            "",
            "Câu 1: Quân đội nhân dân Việt Nam thành lập vào ngày tháng năm nào?",
            "A. 19/8/1945",
            "B. 02/9/1945",
            "C. 22/12/1944",
            "D. 07/5/1954",
            "Đáp án: C",
            "Giải thích: Ngày 22/12/1944 thành lập Đội Việt Nam Tuyên truyền Giải phóng quân.",
            "",
            "Câu 2: Theo Điều lệnh quản lý bộ đội, có bao nhiêu chế độ trong ngày?",
            "A. 9 chế độ",
            "B. 10 chế độ",
            "C. 11 chế độ",
            "D. 12 chế độ",
            "Đáp án: C",
            "Giải thích: Điều lệnh quy định 11 chế độ trong ngày tại đơn vị cơ sở.",
        ]
        paragraphs_xml = "".join(
            f'<w:p><w:r><w:t xml:space="preserve">{xml_escape(line)}</w:t></w:r></w:p>'
            for line in lines
        )
        content_types = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            "</Types>"
        )
        root_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            "</Relationships>"
        )
        doc_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>'
        )
        document_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            f"<w:body>{paragraphs_xml}<w:sectPr/></w:body>"
            "</w:document>"
        )
        with zipfile.ZipFile(dest_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("[Content_Types].xml", content_types)
            zf.writestr("_rels/.rels", root_rels)
            zf.writestr("word/_rels/document.xml.rels", doc_rels)
            zf.writestr("word/document.xml", document_xml)

    def backup_database(self, dest_path: Path) -> None:
        self.conn.commit()
        shutil.copyfile(self.db_path, dest_path)

    def close(self) -> None:
        self.conn.close()
