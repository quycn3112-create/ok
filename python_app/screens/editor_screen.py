import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk
from typing import Callable, Optional
from database import PoliticalDatabase


class EditorScreen(tk.Frame):
    def __init__(
        self, master: tk.Misc, db: PoliticalDatabase, on_back: Callable[[], None]
    ) -> None:
        super().__init__(master, bg="#F5F6F3")
        self.db = db
        self.on_back = on_back

        self.selected_cat_id: Optional[int] = None
        self.selected_lesson_id: Optional[int] = None
        self.selected_q_id: Optional[int] = None
        self.selected_song_id: Optional[int] = None
        self.selected_song_audio_path: Optional[Path] = None
        self.selected_video_id: Optional[int] = None
        self.selected_video_file_path: Optional[Path] = None
        self.selected_result_id: Optional[int] = None
        self.selected_result_session_id: Optional[int] = None

        self.active_section: Optional[str] = None
        self.active_study_cat_id: Optional[int] = None
        self.study_sub_mode = "lessons"
        self.selected_topic_q_id: Optional[int] = None

        self.grid_frame = tk.Frame(self, bg="#F5F6F3")
        self.section_host = tk.Frame(self, bg="#F5F6F3", padx=16, pady=14)

        self.tab_study = tk.Frame(self.section_host, bg="#F5F6F3")
        self.tab_exam = tk.Frame(self.section_host, bg="#F5F6F3")
        self.tab_songs = tk.Frame(self.section_host, bg="#F5F6F3")
        self.tab_videos = tk.Frame(self.section_host, bg="#F5F6F3")
        self.tab_results = tk.Frame(self.section_host, bg="#F5F6F3")

        self._build_header()
        self._build_study_tab()
        self._build_exam_tab()
        self._build_songs_tab()
        self._build_videos_tab()
        self._build_results_tab()
        self._refresh_all()
        self._show_grid_view()

    def _build_header(self) -> None:
        top = tk.Frame(self, bg="#312E81", padx=20, pady=12)
        top.pack(fill="x")
        self.back_btn = tk.Button(
            top,
            text="← Quay lại",
            command=self._handle_back,
            bg="#1E1B4B",
            fg="#FFE999",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        )
        self.back_btn.pack(side="left")

        self.header_lbl = tk.Label(
            top,
            text="6. CHỈNH SỬA",
            bg="#312E81",
            fg="white",
            font=("Segoe UI", 13, "bold"),
        )
        self.header_lbl.pack(side="left", padx=16)

        tk.Frame(self, bg="#F2C94C", height=3).pack(fill="x")

    def _handle_back(self) -> None:
        if self.active_section == "study" and self.active_study_cat_id is not None:
            self.active_study_cat_id = None
            self.selected_lesson_id = None
            self.selected_topic_q_id = None
            self._show_study_topics_view()
            return
        if self.active_section is not None:
            self._show_grid_view()
        else:
            self.on_back()

    def _show_grid_view(self) -> None:
        self.active_section = None
        self.active_study_cat_id = None
        self.section_host.pack_forget()
        for f in (
            self.tab_study,
            self.tab_exam,
            self.tab_songs,
            self.tab_videos,
            self.tab_results,
        ):
            f.pack_forget()

        self.back_btn.config(text="← Quay lại")
        self.header_lbl.config(text="6. CHỈNH SỬA NỘI DUNG 5 CHỨC NĂNG")
        self._populate_editor_tiles()
        self.grid_frame.pack(fill="both", expand=True)

    def _populate_editor_tiles(self) -> None:
        for w in self.grid_frame.winfo_children():
            w.destroy()

        self._refresh_all()

        info = tk.Frame(
            self.grid_frame,
            bg="white",
            padx=18,
            pady=12,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        info.pack(fill="x", padx=20, pady=(14, 10))
        tk.Label(
            info,
            text="Chọn đúng chức năng cần chỉnh sửa bên dưới để thêm, sửa hoặc xóa nội dung tương ứng",
            bg="white",
            fg="#4B5B51",
            font=("Segoe UI", 10, "bold"),
        ).pack(side="left")

        grid = tk.Frame(self.grid_frame, bg="#F5F6F3", padx=20, pady=8)
        grid.pack(fill="both", expand=True)
        for c in range(3):
            grid.columnconfigure(c, weight=1, uniform="ed_tile")

        sections = [
            {
                "key": "study",
                "badge": f"{len(self.cats)} CHỦ ĐỀ · {len(self.lessons)} BÀI",
                "title": "1. ÔN TẬP",
                "desc": "Thêm chủ đề mới, ấn vào từng chủ đề để thêm nội dung ôn tập và nhập câu hỏi trắc nghiệm",
                "bg": "#14532D",
                "hover": "#166534",
            },
            {
                "key": "exam",
                "badge": f"{len(self.questions)} CÂU HỎI",
                "title": "2. KIỂM TRA THEO CÁC BÀI",
                "desc": "Biên soạn ngân hàng câu hỏi trắc nghiệm, đáp án và nhập từ Word (.docx) / JSON",
                "bg": "#991B1B",
                "hover": "#B91C1C",
            },
            {
                "key": "songs",
                "badge": f"{len(self.songs)} BÀI HÁT",
                "title": "3. HÁT CÙNG CHIẾN SĨ",
                "desc": "Cập nhật lời bài hát, thêm bài hát mới và nạp tệp nhạc đệm MP3/WAV",
                "bg": "#0F766E",
                "hover": "#0D9488",
            },
            {
                "key": "videos",
                "badge": f"{len(self.videos)} VIDEO",
                "title": "4. XEM VIDEO BỔ TRỢ",
                "desc": "Thêm video bài giảng từ máy tính, đổi tiêu đề và mô tả video offline",
                "bg": "#1E3A8A",
                "hover": "#1D4ED8",
            },
            {
                "key": "results",
                "badge": f"{len(self.results)} KẾT QUẢ",
                "title": "5. LƯU TRỮ KẾT QUẢ",
                "desc": "Đổi tên/xóa kết quả thi đã lưu, xuất CSV/JSON và sao lưu tệp SQLite (.db)",
                "bg": "#92400E",
                "hover": "#B45309",
            },
        ]

        for idx, sec in enumerate(sections):
            tile = self._make_editor_tile(grid, sec)
            tile.grid(row=idx // 3, column=idx % 3, sticky="nsew", padx=8, pady=8)

    def _make_editor_tile(self, parent: tk.Misc, sec: dict) -> tk.Frame:
        bg = sec["bg"]
        hover_bg = sec["hover"]
        card = tk.Frame(
            parent,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=18,
            pady=16,
            cursor="hand2",
            height=180,
        )
        card.pack_propagate(False)

        badge = tk.Label(
            card,
            text=sec["badge"],
            bg="#FFE999",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            padx=8,
            pady=2,
        )
        badge.pack(anchor="w")

        title = tk.Label(
            card,
            text=sec["title"],
            bg=bg,
            fg="#FFFDF2",
            font=("Segoe UI", 13, "bold"),
            anchor="w",
        )
        title.pack(fill="x", pady=(12, 4))

        desc = tk.Label(
            card,
            text=sec["desc"],
            bg=bg,
            fg="#E2E8F0",
            font=("Segoe UI", 9),
            wraplength=260,
            justify="left",
            anchor="nw",
        )
        desc.pack(fill="both", expand=True)

        def on_enter(_e: tk.Event) -> None:
            for w in (card, title, desc):
                w.config(bg=hover_bg)
            card.config(highlightbackground="#FFFFFF")

        def on_leave(_e: tk.Event) -> None:
            for w in (card, title, desc):
                w.config(bg=bg)
            card.config(highlightbackground="#F2C94C")

        for widget in (card, badge, title, desc):
            widget.bind("<Enter>", on_enter)
            widget.bind("<Leave>", on_leave)
            widget.bind("<Button-1>", lambda _e, s=sec: self._open_section(s["key"], s["title"]))

        return card

    def _open_section(self, key: str, title: str) -> None:
        self.active_section = key
        self.grid_frame.pack_forget()
        self.back_btn.config(text="← Quay lại 6. Chỉnh sửa")
        self.header_lbl.config(text=f"6. CHỈNH SỬA — {title}")

        for f in (
            self.tab_study,
            self.tab_exam,
            self.tab_songs,
            self.tab_videos,
            self.tab_results,
        ):
            f.pack_forget()

        mapping = {
            "study": self.tab_study,
            "exam": self.tab_exam,
            "songs": self.tab_songs,
            "videos": self.tab_videos,
            "results": self.tab_results,
        }
        mapping[key].pack(fill="both", expand=True)
        self.section_host.pack(fill="both", expand=True)
        if key == "study":
            self.active_study_cat_id = None
            self._show_study_topics_view()

    # ==================== 1. ÔN TẬP (CHỦ ĐỀ -> NỘI DUNG ÔN TẬP & CÂU HỎI TRẮC NGHIỆM) ====================
    def _build_study_tab(self) -> None:
        self.study_topics_view = tk.Frame(self.tab_study, bg="#F5F6F3")
        self.study_detail_view = tk.Frame(self.tab_study, bg="#F5F6F3")

        # --- View A: Topics Grid + Add/Edit Topic Bar ---
        cat_form = tk.Frame(
            self.study_topics_view,
            bg="white",
            padx=16,
            pady=12,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        cat_form.pack(fill="x", pady=(0, 10))

        tk.Label(
            cat_form,
            text="1. ÔN TẬP — Thêm chủ đề mới hoặc ấn vào từng ô chủ đề bên dưới để thêm bài học & câu hỏi trắc nghiệm",
            bg="white",
            fg="#14532D",
            font=("Segoe UI", 10, "bold"),
        ).pack(anchor="w", pady=(0, 8))

        row = tk.Frame(cat_form, bg="white")
        row.pack(fill="x")

        tk.Label(row, text="Tên chủ đề:", bg="white", font=("Segoe UI", 9, "bold")).pack(side="left")
        self.cat_name_var = tk.StringVar()
        tk.Entry(row, textvariable=self.cat_name_var, width=28, font=("Segoe UI", 10)).pack(side="left", padx=(6, 12))

        tk.Label(row, text="Mô tả:", bg="white", font=("Segoe UI", 9, "bold")).pack(side="left")
        self.cat_desc_var = tk.StringVar()
        tk.Entry(row, textvariable=self.cat_desc_var, width=30, font=("Segoe UI", 10)).pack(side="left", padx=(6, 12), fill="x", expand=True)

        tk.Button(row, text="+ Thêm chủ đề", command=self._add_cat, bg="#14532D", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=6, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(row, text="Lưu sửa", command=self._save_cat, bg="#9A7210", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=10, pady=6, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(row, text="Xóa", command=self._del_cat, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 9, "bold"), bd=0, padx=10, pady=6, cursor="hand2").pack(side="left")

        self.study_topics_grid = tk.Frame(self.study_topics_view, bg="#F5F6F3")
        self.study_topics_grid.pack(fill="both", expand=True)

        # --- View B: Inside Selected Topic -> Lessons & Multiple Choice Questions ---
        top_bar = tk.Frame(
            self.study_detail_view,
            bg="white",
            padx=14,
            pady=10,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        top_bar.pack(fill="x", pady=(0, 10))
        self.study_topic_title_lbl = tk.Label(
            top_bar,
            text="Chủ đề:",
            bg="white",
            fg="#14532D",
            font=("Segoe UI", 11, "bold"),
        )
        self.study_topic_title_lbl.pack(side="left")

        self.study_btn_q = tk.Button(
            top_bar,
            text="2. Nhập câu hỏi trắc nghiệm",
            command=lambda: self._switch_study_sub("questions"),
            bg="#E7EDE9",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=14,
            pady=6,
            cursor="hand2",
        )
        self.study_btn_q.pack(side="right", padx=(6, 0))

        self.study_btn_lessons = tk.Button(
            top_bar,
            text="1. Nội dung ôn tập (Bài học)",
            command=lambda: self._switch_study_sub("lessons"),
            bg="#14532D",
            fg="white",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=14,
            pady=6,
            cursor="hand2",
        )
        self.study_btn_lessons.pack(side="right")

        self.study_body = tk.Frame(self.study_detail_view, bg="#F5F6F3")
        self.study_body.pack(fill="both", expand=True)

        self.study_lessons_frame = tk.Frame(self.study_body, bg="#F5F6F3")
        self.study_questions_frame = tk.Frame(self.study_body, bg="#F5F6F3")

        # Sub-view 1: Lessons inside selected topic
        self.study_lessons_frame.columnconfigure(0, weight=1)
        self.study_lessons_frame.columnconfigure(1, weight=1)
        self.study_lessons_frame.rowconfigure(0, weight=1)

        l_left = tk.Frame(self.study_lessons_frame, bg="white", padx=12, pady=12)
        l_left.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        tk.Label(l_left, text="Bài ôn tập thuộc chủ đề", bg="white", fg="#142018", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(0, 6))
        self.lesson_tree = ttk.Treeview(l_left, columns=("id", "title"), show="headings", height=16)
        self.lesson_tree.heading("id", text="ID")
        self.lesson_tree.heading("title", text="Tên bài ôn tập")
        self.lesson_tree.column("id", width=50, anchor="center")
        self.lesson_tree.column("title", width=340, anchor="w")
        self.lesson_tree.pack(fill="both", expand=True)
        self.lesson_tree.bind("<<TreeviewSelect>>", self._on_select_lesson)

        l_right = tk.Frame(self.study_lessons_frame, bg="white", padx=16, pady=16)
        l_right.grid(row=0, column=1, sticky="nsew")
        tk.Label(l_right, text="Thêm / Sửa nội dung ôn tập", bg="white", fg="#14532D", font=("Segoe UI", 12, "bold")).pack(anchor="w")

        tk.Label(l_right, text="Tiêu đề bài ôn tập:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(10, 4))
        self.lesson_title_var = tk.StringVar()
        tk.Entry(l_right, textvariable=self.lesson_title_var, font=("Segoe UI", 10)).pack(fill="x")

        tk.Label(l_right, text="Nội dung kiến thức ôn tập:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(10, 4))
        self.lesson_content_text = tk.Text(l_right, height=8, font=("Segoe UI", 10), wrap="word")
        self.lesson_content_text.pack(fill="both", expand=True)

        l_btns = tk.Frame(l_right, bg="white")
        l_btns.pack(fill="x", pady=(12, 0))
        tk.Button(l_btns, text="+ Thêm bài ôn tập", command=self._add_lesson, bg="#14532D", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(l_btns, text="Lưu sửa", command=self._save_lesson, bg="#9A7210", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=10, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(l_btns, text="→ Nhập câu hỏi", command=lambda: self._switch_study_sub("questions"), bg="#991B1B", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=10, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(l_btns, text="Xóa", command=self._del_lesson, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 9, "bold"), bd=0, padx=10, pady=8, cursor="hand2").pack(side="right")

        # Sub-view 2: Multiple-Choice Questions inside selected topic
        self.study_questions_frame.columnconfigure(0, weight=1)
        self.study_questions_frame.columnconfigure(1, weight=1)
        self.study_questions_frame.rowconfigure(0, weight=1)

        tq_left = tk.Frame(self.study_questions_frame, bg="white", padx=12, pady=12)
        tq_left.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        tq_top = tk.Frame(tq_left, bg="white")
        tq_top.pack(fill="x", pady=(0, 6))
        tk.Label(tq_top, text="Câu hỏi trắc nghiệm", bg="white", fg="#142018", font=("Segoe UI", 10, "bold")).pack(side="left")
        tk.Button(
            tq_top,
            text="+ Nhập từ Word (.docx)...",
            command=self._import_word_to_topic,
            bg="#991B1B",
            fg="white",
            font=("Segoe UI", 8, "bold"),
            bd=0,
            padx=9,
            pady=4,
            cursor="hand2",
        ).pack(side="right", padx=(6, 0))
        tk.Button(
            tq_top,
            text="Tải mẫu Word...",
            command=self._download_word_template,
            bg="#E7EDE9",
            fg="#142018",
            font=("Segoe UI", 8, "bold"),
            bd=0,
            padx=8,
            pady=4,
            cursor="hand2",
        ).pack(side="right")
        self.topic_q_tree = ttk.Treeview(tq_left, columns=("id", "content"), show="headings", height=16)
        self.topic_q_tree.heading("id", text="ID")
        self.topic_q_tree.heading("content", text="Nội dung câu hỏi")
        self.topic_q_tree.column("id", width=50, anchor="center")
        self.topic_q_tree.column("content", width=360, anchor="w")
        self.topic_q_tree.pack(fill="both", expand=True)
        self.topic_q_tree.bind("<<TreeviewSelect>>", self._on_select_topic_q)

        tq_right = tk.Frame(self.study_questions_frame, bg="white", padx=16, pady=12)
        tq_right.grid(row=0, column=1, sticky="nsew")
        tk.Label(tq_right, text="Nhập câu hỏi trắc nghiệm", bg="white", fg="#991B1B", font=("Segoe UI", 12, "bold")).pack(anchor="w")

        tk.Label(tq_right, text="Thuộc bài ôn tập:", bg="white", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(8, 2))
        self.topic_q_lesson_var = tk.StringVar()
        self.topic_q_lesson_cb = ttk.Combobox(tq_right, textvariable=self.topic_q_lesson_var, state="readonly")
        self.topic_q_lesson_cb.pack(fill="x")
        self.topic_q_lesson_cb.bind("<<ComboboxSelected>>", lambda _e: self._sync_topic_questions_tree())

        tk.Label(tq_right, text="Nội dung câu hỏi:", bg="white", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(8, 2))
        self.topic_q_content_text = tk.Text(tq_right, height=3, font=("Segoe UI", 10), wrap="word")
        self.topic_q_content_text.pack(fill="x")

        self.topic_q_opt_vars = {}
        for lbl in ("A", "B", "C", "D"):
            r_opt = tk.Frame(tq_right, bg="white")
            r_opt.pack(fill="x", pady=2)
            tk.Label(r_opt, text=f"Đáp án {lbl}:", width=9, anchor="w", bg="white", font=("Segoe UI", 9, "bold")).pack(side="left")
            var = tk.StringVar()
            self.topic_q_opt_vars[lbl] = var
            tk.Entry(r_opt, textvariable=var, font=("Segoe UI", 10)).pack(side="left", fill="x", expand=True)

        tcorr = tk.Frame(tq_right, bg="white")
        tcorr.pack(fill="x", pady=6)
        tk.Label(tcorr, text="Đáp án đúng:", bg="white", font=("Segoe UI", 9, "bold")).pack(side="left")
        self.topic_q_correct_var = tk.StringVar(value="A")
        ttk.Combobox(tcorr, textvariable=self.topic_q_correct_var, values=("A", "B", "C", "D"), width=6, state="readonly").pack(side="left", padx=8)

        tk.Label(tq_right, text="Giải thích đáp án:", bg="white", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(4, 2))
        self.topic_q_expl_var = tk.StringVar()
        tk.Entry(tq_right, textvariable=self.topic_q_expl_var, font=("Segoe UI", 10)).pack(fill="x")

        tq_btns = tk.Frame(tq_right, bg="white")
        tq_btns.pack(fill="x", pady=(12, 0))
        tk.Button(tq_btns, text="+ Thêm câu hỏi", command=self._add_topic_q, bg="#991B1B", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(tq_btns, text="Lưu sửa", command=self._save_topic_q, bg="#9A7210", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=6)
        tk.Button(tq_btns, text="Xóa", command=self._del_topic_q, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="right")

    def _show_study_topics_view(self) -> None:
        self.study_detail_view.pack_forget()
        self.back_btn.config(text="← Quay lại 6. Chỉnh sửa")
        self.header_lbl.config(text="6. CHỈNH SỬA — 1. ÔN TẬP")
        self._render_study_topic_tiles()
        self.study_topics_view.pack(fill="both", expand=True)

    def _render_study_topic_tiles(self) -> None:
        for w in self.study_topics_grid.winfo_children():
            w.destroy()
        for c in range(3):
            self.study_topics_grid.columnconfigure(c, weight=1, uniform="study_topic_tile")

        palettes = [
            ("#14532D", "#166534"),
            ("#991B1B", "#B91C1C"),
            ("#1E3A8A", "#1D4ED8"),
            ("#0F766E", "#0D9488"),
            ("#92400E", "#B45309"),
            ("#312E81", "#4338CA"),
        ]
        for idx, cat in enumerate(self.cats):
            bg, hover_bg = palettes[idx % len(palettes)]
            card = tk.Frame(
                self.study_topics_grid,
                bg=bg,
                highlightbackground="#F2C94C",
                highlightthickness=2,
                padx=16,
                pady=14,
                cursor="hand2",
                height=165,
            )
            card.pack_propagate(False)
            card.grid(row=idx // 3, column=idx % 3, sticky="nsew", padx=8, pady=8)

            top_row = tk.Frame(card, bg=bg)
            top_row.pack(fill="x")

            badge = tk.Label(
                top_row,
                text=f"CHỦ ĐỀ {idx + 1} · {cat['lesson_count']} BÀI · {cat['question_count']} CÂU",
                bg="#FFE999",
                fg="#142018",
                font=("Segoe UI", 8, "bold"),
                padx=8,
                pady=2,
            )
            badge.pack(side="left")

            del_btn = tk.Button(
                top_row,
                text="Xóa",
                command=lambda cid=cat["id"]: self._quick_del_cat(cid),
                bg="#7F1D1D",
                fg="#FECACA",
                font=("Segoe UI", 8, "bold"),
                bd=0,
                padx=6,
                pady=1,
                cursor="hand2",
            )
            del_btn.pack(side="right", padx=(4, 0))

            edit_btn = tk.Button(
                top_row,
                text="Sửa",
                command=lambda c_obj=cat: self._quick_edit_cat(c_obj),
                bg="#1E293B",
                fg="#FFE999",
                font=("Segoe UI", 8, "bold"),
                bd=0,
                padx=6,
                pady=1,
                cursor="hand2",
            )
            edit_btn.pack(side="right")

            title = tk.Label(
                card,
                text=cat["name"],
                bg=bg,
                fg="#FFFDF2",
                font=("Segoe UI", 12, "bold"),
                wraplength=260,
                justify="left",
                anchor="w",
            )
            title.pack(fill="x", pady=(10, 4))

            desc = tk.Label(
                card,
                text=cat["description"] or "Ấn vào để thêm nội dung ôn tập & nhập câu hỏi trắc nghiệm",
                bg=bg,
                fg="#E2E8F0",
                font=("Segoe UI", 9),
                wraplength=260,
                justify="left",
                anchor="nw",
            )
            desc.pack(fill="both", expand=True)

            def on_enter(_e: tk.Event, c=card, tr=top_row, t=title, d=desc, hb=hover_bg) -> None:
                for w in (c, tr, t, d):
                    w.config(bg=hb)
                c.config(highlightbackground="#FFFFFF")

            def on_leave(_e: tk.Event, c=card, tr=top_row, t=title, d=desc, ob=bg) -> None:
                for w in (c, tr, t, d):
                    w.config(bg=ob)
                c.config(highlightbackground="#F2C94C")

            for w in (card, top_row, badge, title, desc):
                w.bind("<Enter>", on_enter)
                w.bind("<Leave>", on_leave)
                w.bind("<Button-1>", lambda _e, cid=cat["id"]: self._open_study_topic(cid))

    def _quick_edit_cat(self, cat: dict) -> None:
        self.selected_cat_id = cat["id"]
        self.cat_name_var.set(cat["name"])
        self.cat_desc_var.set(cat["description"])

    def _quick_del_cat(self, cat_id: int) -> None:
        self.selected_cat_id = cat_id
        self._del_cat()

    def _open_study_topic(self, cat_id: int) -> None:
        cat = next((c for c in self.cats if c["id"] == cat_id), None)
        if not cat:
            return
        self.selected_cat_id = cat_id
        self.cat_name_var.set(cat["name"])
        self.cat_desc_var.set(cat["description"])
        self.active_study_cat_id = cat_id
        self.selected_lesson_id = None
        self.selected_topic_q_id = None
        self.lesson_title_var.set("")
        self.lesson_content_text.delete("1.0", "end")

        self.study_topics_view.pack_forget()
        self.back_btn.config(text="← Quay lại danh sách chủ đề")
        self.header_lbl.config(text=f"1. ÔN TẬP — {cat['name']}")
        self.study_topic_title_lbl.config(text=f"Chủ đề: {cat['name']}")
        self._sync_topic_detail_trees()
        self._switch_study_sub("lessons")
        self.study_detail_view.pack(fill="both", expand=True)

    def _switch_study_sub(self, mode: str) -> None:
        self.study_sub_mode = mode
        self.study_lessons_frame.pack_forget()
        self.study_questions_frame.pack_forget()
        if mode == "lessons":
            self.study_btn_lessons.config(bg="#14532D", fg="white")
            self.study_btn_q.config(bg="#E7EDE9", fg="#142018")
            self.study_lessons_frame.pack(fill="both", expand=True)
        else:
            self.study_btn_q.config(bg="#991B1B", fg="white")
            self.study_btn_lessons.config(bg="#E7EDE9", fg="#142018")
            self._sync_topic_questions_tree()
            self.study_questions_frame.pack(fill="both", expand=True)

    # ==================== 2. KIỂM TRA THEO CÁC BÀI (QUESTIONS + JSON IMPORT) ====================
    def _build_exam_tab(self) -> None:
        self.tab_exam.columnconfigure(0, weight=1)
        self.tab_exam.columnconfigure(1, weight=1)
        self.tab_exam.rowconfigure(0, weight=1)

        left = tk.Frame(self.tab_exam, bg="white", padx=12, pady=12)
        left.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        top_left = tk.Frame(left, bg="white")
        top_left.pack(fill="x", pady=(0, 8))
        tk.Label(top_left, text="Ngân hàng câu hỏi kiểm tra", bg="white", fg="#142018", font=("Segoe UI", 10, "bold")).pack(side="left")
        tk.Button(
            top_left,
            text="+ Nhập từ JSON...",
            command=self._import_json,
            bg="#1E3A8A",
            fg="white",
            font=("Segoe UI", 8, "bold"),
            bd=0,
            padx=8,
            pady=4,
            cursor="hand2",
        ).pack(side="right", padx=(6, 0))
        tk.Button(
            top_left,
            text="+ Nhập từ Word (.docx)...",
            command=self._import_word_exam,
            bg="#991B1B",
            fg="white",
            font=("Segoe UI", 8, "bold"),
            bd=0,
            padx=8,
            pady=4,
            cursor="hand2",
        ).pack(side="right", padx=(6, 0))
        tk.Button(
            top_left,
            text="Tải mẫu Word...",
            command=self._download_word_template,
            bg="#E7EDE9",
            fg="#142018",
            font=("Segoe UI", 8, "bold"),
            bd=0,
            padx=8,
            pady=4,
            cursor="hand2",
        ).pack(side="right")

        self.q_tree = ttk.Treeview(left, columns=("id", "content"), show="headings", height=16)
        self.q_tree.heading("id", text="ID")
        self.q_tree.heading("content", text="Nội dung câu hỏi")
        self.q_tree.column("id", width=50, anchor="center")
        self.q_tree.column("content", width=360, anchor="w")
        self.q_tree.pack(fill="both", expand=True)
        self.q_tree.bind("<<TreeviewSelect>>", self._on_select_q)

        right = tk.Frame(self.tab_exam, bg="white", padx=16, pady=12)
        right.grid(row=0, column=1, sticky="nsew")
        tk.Label(right, text="Biên soạn Câu hỏi trắc nghiệm", bg="white", fg="#991B1B", font=("Segoe UI", 12, "bold")).pack(anchor="w")

        tk.Label(right, text="Thuộc bài học:", bg="white", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(8, 2))
        self.q_lesson_var = tk.StringVar()
        self.q_lesson_cb = ttk.Combobox(right, textvariable=self.q_lesson_var, state="readonly")
        self.q_lesson_cb.pack(fill="x")

        tk.Label(right, text="Nội dung câu hỏi:", bg="white", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(8, 2))
        self.q_content_text = tk.Text(right, height=3, font=("Segoe UI", 10), wrap="word")
        self.q_content_text.pack(fill="x")

        self.q_opt_vars = {}
        for lbl in ("A", "B", "C", "D"):
            row = tk.Frame(right, bg="white")
            row.pack(fill="x", pady=2)
            tk.Label(row, text=f"Đáp án {lbl}:", width=9, anchor="w", bg="white", font=("Segoe UI", 9, "bold")).pack(side="left")
            var = tk.StringVar()
            self.q_opt_vars[lbl] = var
            tk.Entry(row, textvariable=var, font=("Segoe UI", 10)).pack(side="left", fill="x", expand=True)

        corr_row = tk.Frame(right, bg="white")
        corr_row.pack(fill="x", pady=6)
        tk.Label(corr_row, text="Đáp án đúng:", bg="white", font=("Segoe UI", 9, "bold")).pack(side="left")
        self.q_correct_var = tk.StringVar(value="A")
        ttk.Combobox(corr_row, textvariable=self.q_correct_var, values=("A", "B", "C", "D"), width=6, state="readonly").pack(side="left", padx=8)

        tk.Label(right, text="Giải thích đáp án:", bg="white", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(4, 2))
        self.q_expl_var = tk.StringVar()
        tk.Entry(right, textvariable=self.q_expl_var, font=("Segoe UI", 10)).pack(fill="x")

        btns = tk.Frame(right, bg="white")
        btns.pack(fill="x", pady=(12, 0))
        tk.Button(btns, text="+ Thêm mới", command=self._add_q, bg="#991B1B", fg="white", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(btns, text="Lưu sửa", command=self._save_q, bg="#9A7210", fg="white", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=6)
        tk.Button(btns, text="Xóa", command=self._del_q, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="right")

    # ==================== 3. HÁT CÙNG CHIẾN SĨ (SONGS + AUDIO) ====================
    def _build_songs_tab(self) -> None:
        self.tab_songs.columnconfigure(0, weight=1)
        self.tab_songs.columnconfigure(1, weight=1)
        self.tab_songs.rowconfigure(0, weight=1)

        left = tk.Frame(self.tab_songs, bg="white", padx=12, pady=12)
        left.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        self.song_tree = ttk.Treeview(left, columns=("id", "title"), show="headings", height=16)
        self.song_tree.heading("id", text="ID")
        self.song_tree.heading("title", text="Tên bài hát")
        self.song_tree.column("id", width=50, anchor="center")
        self.song_tree.column("title", width=340, anchor="w")
        self.song_tree.pack(fill="both", expand=True)
        self.song_tree.bind("<<TreeviewSelect>>", self._on_select_song)

        right = tk.Frame(self.tab_songs, bg="white", padx=16, pady=16)
        right.grid(row=0, column=1, sticky="nsew")
        tk.Label(right, text="Biên soạn Bài hát chiến sĩ", bg="white", fg="#0F766E", font=("Segoe UI", 12, "bold")).pack(anchor="w")

        tk.Label(right, text="Tên bài hát:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(10, 4))
        self.song_title_var = tk.StringVar()
        tk.Entry(right, textvariable=self.song_title_var, font=("Segoe UI", 10)).pack(fill="x")

        tk.Label(right, text="Tác giả / Nhạc sĩ:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(8, 4))
        self.song_author_var = tk.StringVar()
        tk.Entry(right, textvariable=self.song_author_var, font=("Segoe UI", 10)).pack(fill="x")

        tk.Label(right, text="Nhóm bài hát:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(8, 4))
        self.song_cat_var = tk.StringVar(value="15 bài hát quy định trong Quân đội")
        tk.Entry(right, textvariable=self.song_cat_var, font=("Segoe UI", 10)).pack(fill="x")

        audio_row = tk.Frame(right, bg="white")
        audio_row.pack(fill="x", pady=(8, 4))
        tk.Button(
            audio_row,
            text="Chọn tệp nhạc MP3/WAV...",
            command=self._pick_song_audio,
            bg="#0F766E",
            fg="white",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=10,
            pady=5,
            cursor="hand2",
        ).pack(side="left")
        self.song_audio_lbl = tk.Label(
            audio_row,
            text="(Chưa chọn tệp mới)",
            bg="white",
            fg="#4B5B51",
            font=("Segoe UI", 9),
        )
        self.song_audio_lbl.pack(side="left", padx=8)

        tk.Label(right, text="Lời bài hát:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(6, 4))
        self.song_lyrics_text = tk.Text(right, height=7, font=("Segoe UI", 10), wrap="word")
        self.song_lyrics_text.pack(fill="both", expand=True)

        btns = tk.Frame(right, bg="white")
        btns.pack(fill="x", pady=(12, 0))
        tk.Button(btns, text="+ Thêm mới", command=self._add_song, bg="#0F766E", fg="white", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(btns, text="Lưu sửa", command=self._save_song, bg="#9A7210", fg="white", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=6)
        tk.Button(btns, text="Xóa", command=self._del_song, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="right")

    # ==================== 4. XEM VIDEO BỔ TRỢ (VIDEOS CRUD) ====================
    def _build_videos_tab(self) -> None:
        self.tab_videos.columnconfigure(0, weight=1)
        self.tab_videos.columnconfigure(1, weight=1)
        self.tab_videos.rowconfigure(0, weight=1)

        left = tk.Frame(self.tab_videos, bg="white", padx=12, pady=12)
        left.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        self.video_tree = ttk.Treeview(left, columns=("id", "title"), show="headings", height=16)
        self.video_tree.heading("id", text="ID")
        self.video_tree.heading("title", text="Tiêu đề video")
        self.video_tree.column("id", width=50, anchor="center")
        self.video_tree.column("title", width=340, anchor="w")
        self.video_tree.pack(fill="both", expand=True)
        self.video_tree.bind("<<TreeviewSelect>>", self._on_select_video)

        right = tk.Frame(self.tab_videos, bg="white", padx=16, pady=16)
        right.grid(row=0, column=1, sticky="nsew")
        tk.Label(right, text="Biên soạn Video bổ trợ", bg="white", fg="#1E3A8A", font=("Segoe UI", 12, "bold")).pack(anchor="w")

        file_row = tk.Frame(right, bg="white")
        file_row.pack(fill="x", pady=(10, 4))
        tk.Button(
            file_row,
            text="Chọn tệp video từ máy tính...",
            command=self._pick_video_file,
            bg="#1E3A8A",
            fg="white",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=10,
            pady=6,
            cursor="hand2",
        ).pack(side="left")
        self.video_file_lbl = tk.Label(
            file_row,
            text="(Chọn file khi thêm video mới)",
            bg="white",
            fg="#4B5B51",
            font=("Segoe UI", 9),
        )
        self.video_file_lbl.pack(side="left", padx=8)

        tk.Label(right, text="Tiêu đề video:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(8, 4))
        self.video_title_var = tk.StringVar()
        tk.Entry(right, textvariable=self.video_title_var, font=("Segoe UI", 10)).pack(fill="x")

        tk.Label(right, text="Chủ đề / Nhóm bài giảng:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(8, 4))
        self.video_cat_var = tk.StringVar(value="Nhận thức về Đảng, Tổ quốc và Quân đội")
        tk.Entry(right, textvariable=self.video_cat_var, font=("Segoe UI", 10)).pack(fill="x")

        tk.Label(right, text="Mô tả nội dung:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(8, 4))
        self.video_desc_text = tk.Text(right, height=6, font=("Segoe UI", 10), wrap="word")
        self.video_desc_text.pack(fill="both", expand=True)

        btns = tk.Frame(right, bg="white")
        btns.pack(fill="x", pady=(12, 0))
        tk.Button(btns, text="+ Thêm mới", command=self._add_video, bg="#1E3A8A", fg="white", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(btns, text="Lưu sửa", command=self._save_video, bg="#9A7210", fg="white", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="left", padx=6)
        tk.Button(btns, text="Xóa", command=self._del_video, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 10, "bold"), bd=0, padx=12, pady=8, cursor="hand2").pack(side="right")

    # ==================== 5. LƯU TRỮ KẾT QUẢ & SAO LƯU ====================
    def _build_results_tab(self) -> None:
        self.tab_results.columnconfigure(0, weight=3)
        self.tab_results.columnconfigure(1, weight=2)
        self.tab_results.rowconfigure(0, weight=1)

        left = tk.Frame(self.tab_results, bg="white", padx=12, pady=12)
        left.grid(row=0, column=0, sticky="nsew", padx=(0, 8))
        tk.Label(left, text="Danh sách kết quả kiểm tra đã lưu", bg="white", fg="#92400E", font=("Segoe UI", 11, "bold")).pack(anchor="w", pady=(0, 8))

        self.result_tree = ttk.Treeview(
            left, columns=("id", "title", "score"), show="headings", height=16
        )
        self.result_tree.heading("id", text="ID")
        self.result_tree.heading("title", text="Tên bài kiểm tra")
        self.result_tree.heading("score", text="Điểm")
        self.result_tree.column("id", width=46, anchor="center")
        self.result_tree.column("title", width=290, anchor="w")
        self.result_tree.column("score", width=80, anchor="center")
        self.result_tree.pack(fill="both", expand=True)
        self.result_tree.bind("<<TreeviewSelect>>", self._on_select_result)

        right = tk.Frame(self.tab_results, bg="white", padx=16, pady=16)
        right.grid(row=0, column=1, sticky="nsew")
        tk.Label(right, text="Chỉnh sửa kết quả & Sao lưu", bg="white", fg="#92400E", font=("Segoe UI", 12, "bold")).pack(anchor="w")

        tk.Label(right, text="Tên bài kiểm tra:", bg="white", font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(12, 4))
        self.result_title_var = tk.StringVar()
        tk.Entry(right, textvariable=self.result_title_var, font=("Segoe UI", 10)).pack(fill="x")

        r_btns = tk.Frame(right, bg="white")
        r_btns.pack(fill="x", pady=(10, 16))
        tk.Button(r_btns, text="Lưu đổi tên", command=self._save_result_title, bg="#14532D", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=7, cursor="hand2").pack(side="left", padx=(0, 6))
        tk.Button(r_btns, text="Xóa kết quả", command=self._del_result, bg="#FEE2E2", fg="#B91C1C", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=7, cursor="hand2").pack(side="left")
        tk.Button(r_btns, text="Xóa tất cả", command=self._clear_results, bg="#991B1B", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=12, pady=7, cursor="hand2").pack(side="right")

        tk.Frame(right, bg="#DDE2DC", height=1).pack(fill="x", pady=8)

        tk.Label(
            right,
            text=f"Cơ sở dữ liệu SQLite:\n{self.db.db_path}",
            bg="white",
            fg="#4B5B51",
            justify="left",
            font=("Segoe UI", 9),
        ).pack(anchor="w", pady=(4, 10))

        tk.Button(right, text="Xuất kết quả ra CSV...", command=self._export_csv, bg="#1B3B2B", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=14, pady=8, cursor="hand2").pack(fill="x", pady=4)
        tk.Button(right, text="Xuất kết quả ra JSON...", command=self._export_json, bg="#1E3A8A", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=14, pady=8, cursor="hand2").pack(fill="x", pady=4)
        tk.Button(right, text="Sao lưu toàn bộ cơ sở dữ liệu (.db)...", command=self._backup_db, bg="#9A7210", fg="white", font=("Segoe UI", 9, "bold"), bd=0, padx=14, pady=8, cursor="hand2").pack(fill="x", pady=4)

    # ==================== DATA SYNC & HANDLERS ====================
    def _refresh_all(self) -> None:
        self.cats = self.db.get_categories()
        self.lessons = self.db.get_lessons()
        self.questions = self.db.get_questions()
        self.songs = self.db.get_songs()
        self.videos = self.db.get_videos()
        self.results = self.db.get_exam_results()

        if self.active_section == "study":
            if self.active_study_cat_id is None:
                self._render_study_topic_tiles()
            else:
                self._sync_topic_detail_trees()
                self._sync_topic_questions_tree()

        self.q_lesson_cb["values"] = [f"{l['id']} - {l['title']}" for l in self.lessons]
        if self.lessons and not self.q_lesson_var.get():
            self.q_lesson_var.set(f"{self.lessons[0]['id']} - {self.lessons[0]['title']}")

        for row in self.q_tree.get_children():
            self.q_tree.delete(row)
        for q in self.questions:
            self.q_tree.insert("", "end", iid=str(q["id"]), values=(q["id"], q["content"]))

        for row in self.song_tree.get_children():
            self.song_tree.delete(row)
        for s in self.songs:
            self.song_tree.insert("", "end", iid=str(s["id"]), values=(s["id"], s["title"]))

        for row in self.video_tree.get_children():
            self.video_tree.delete(row)
        for v in self.videos:
            self.video_tree.insert("", "end", iid=str(v["id"]), values=(v["id"], v["title"]))

        for row in self.result_tree.get_children():
            self.result_tree.delete(row)
        for r in self.results:
            self.result_tree.insert(
                "",
                "end",
                iid=str(r["id"]),
                values=(r["id"], r["exam_title"], f"{r['score_100']}/100"),
            )

    def _sync_topic_detail_trees(self) -> None:
        cid = self.active_study_cat_id
        topic_lessons = [l for l in self.lessons if l["category_id"] == cid]
        for row in self.lesson_tree.get_children():
            self.lesson_tree.delete(row)
        for l in topic_lessons:
            self.lesson_tree.insert("", "end", iid=str(l["id"]), values=(l["id"], l["title"]))

        self.topic_q_lesson_cb["values"] = [f"{l['id']} - {l['title']}" for l in topic_lessons]
        if topic_lessons:
            if self.selected_lesson_id:
                match = next((l for l in topic_lessons if l["id"] == self.selected_lesson_id), None)
            else:
                match = None
            target = match or topic_lessons[0]
            self.selected_lesson_id = target["id"]
            self.topic_q_lesson_var.set(f"{target['id']} - {target['title']}")
        else:
            self.selected_lesson_id = None
            self.topic_q_lesson_var.set("")

    def _sync_topic_questions_tree(self) -> None:
        for row in self.topic_q_tree.get_children():
            self.topic_q_tree.delete(row)
        val = self.topic_q_lesson_var.get()
        if not val or " - " not in val:
            return
        lid = int(val.split(" - ", 1)[0])
        self.selected_lesson_id = lid
        for q in self.questions:
            if q["lesson_id"] == lid:
                self.topic_q_tree.insert("", "end", iid=str(q["id"]), values=(q["id"], q["content"]))

    def _add_cat(self) -> None:
        name = self.cat_name_var.get().strip()
        if not name:
            messagebox.showwarning("Thiếu thông tin", "Vui lòng nhập tên chủ đề.")
            return
        new_cid = self.db.add_category(name, self.cat_desc_var.get().strip())
        self.cat_name_var.set("")
        self.cat_desc_var.set("")
        self._refresh_all()
        self._open_study_topic(new_cid)

    def _save_cat(self) -> None:
        if not self.selected_cat_id:
            return
        name = self.cat_name_var.get().strip()
        if not name:
            return
        self.db.update_category(self.selected_cat_id, name, self.cat_desc_var.get().strip())
        self._refresh_all()

    def _del_cat(self) -> None:
        if not self.selected_cat_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa chủ đề sẽ xóa luôn bài học và câu hỏi thuộc chủ đề này?"):
            self.db.delete_category(self.selected_cat_id)
            self.selected_cat_id = None
            self.cat_name_var.set("")
            self.cat_desc_var.set("")
            self._refresh_all()

    def _on_select_lesson(self, _e: tk.Event) -> None:
        sel = self.lesson_tree.selection()
        if not sel:
            return
        lid = int(sel[0])
        l = next((x for x in self.lessons if x["id"] == lid), None)
        if not l:
            return
        self.selected_lesson_id = lid
        self.lesson_title_var.set(l["title"])
        self.lesson_content_text.delete("1.0", "end")
        self.lesson_content_text.insert("1.0", l["content"])
        self.topic_q_lesson_var.set(f"{l['id']} - {l['title']}")
        self._sync_topic_questions_tree()

    def _add_lesson(self) -> None:
        cid = self.active_study_cat_id
        if not cid or not self.lesson_title_var.get().strip():
            messagebox.showwarning("Thiếu thông tin", "Vui lòng nhập tiêu đề bài ôn tập.")
            return
        new_lid = self.db.add_lesson(cid, self.lesson_title_var.get(), self.lesson_content_text.get("1.0", "end"))
        self.selected_lesson_id = new_lid
        self._refresh_all()
        messagebox.showinfo("Thành công", "Đã thêm bài ôn tập mới. Bạn có thể chuyển sang '2. Nhập câu hỏi trắc nghiệm' để thêm câu hỏi cho bài này.")

    def _save_lesson(self) -> None:
        cid = self.active_study_cat_id
        if not self.selected_lesson_id or not cid:
            return
        self.db.update_lesson(
            self.selected_lesson_id,
            cid,
            self.lesson_title_var.get(),
            self.lesson_content_text.get("1.0", "end"),
        )
        self._refresh_all()

    def _del_lesson(self) -> None:
        if not self.selected_lesson_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa bài ôn tập và các câu hỏi thuộc bài này?"):
            self.db.delete_lesson(self.selected_lesson_id)
            self.selected_lesson_id = None
            self.lesson_title_var.set("")
            self.lesson_content_text.delete("1.0", "end")
            self._refresh_all()

    def _on_select_topic_q(self, _e: tk.Event) -> None:
        sel = self.topic_q_tree.selection()
        if not sel:
            return
        qid = int(sel[0])
        q = next((x for x in self.questions if x["id"] == qid), None)
        if not q:
            return
        self.selected_topic_q_id = qid
        self.topic_q_content_text.delete("1.0", "end")
        self.topic_q_content_text.insert("1.0", q["content"])
        for lbl in ("A", "B", "C", "D"):
            self.topic_q_opt_vars[lbl].set(q["options"][lbl])
        self.topic_q_correct_var.set(q["correct_option"])
        self.topic_q_expl_var.set(q["explanation"])

    def _add_topic_q(self) -> None:
        if not self.topic_q_lesson_var.get():
            messagebox.showwarning("Chưa có bài học", "Vui lòng thêm ít nhất 1 bài ôn tập ở Phần 1 trước.")
            return
        lid = int(self.topic_q_lesson_var.get().split(" - ", 1)[0])
        lesson = next((x for x in self.lessons if x["id"] == lid), None)
        content = self.topic_q_content_text.get("1.0", "end").strip()
        if not lesson or not content:
            messagebox.showwarning("Thiếu thông tin", "Vui lòng nhập nội dung câu hỏi trắc nghiệm.")
            return
        opts = {lbl: self.topic_q_opt_vars[lbl].get() for lbl in ("A", "B", "C", "D")}
        self.db.add_question(
            lesson["category_id"], lid, content, opts, self.topic_q_correct_var.get(), self.topic_q_expl_var.get()
        )
        self.topic_q_content_text.delete("1.0", "end")
        for lbl in ("A", "B", "C", "D"):
            self.topic_q_opt_vars[lbl].set("")
        self.topic_q_expl_var.set("")
        self._refresh_all()

    def _save_topic_q(self) -> None:
        if not self.selected_topic_q_id or not self.topic_q_lesson_var.get():
            return
        lid = int(self.topic_q_lesson_var.get().split(" - ", 1)[0])
        lesson = next((x for x in self.lessons if x["id"] == lid), None)
        content = self.topic_q_content_text.get("1.0", "end").strip()
        if not lesson or not content:
            return
        opts = {lbl: self.topic_q_opt_vars[lbl].get() for lbl in ("A", "B", "C", "D")}
        self.db.update_question(
            self.selected_topic_q_id,
            lesson["category_id"],
            lid,
            content,
            opts,
            self.topic_q_correct_var.get(),
            self.topic_q_expl_var.get(),
        )
        self._refresh_all()

    def _del_topic_q(self) -> None:
        if not self.selected_topic_q_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa câu hỏi trắc nghiệm này?"):
            self.db.delete_question(self.selected_topic_q_id)
            self.selected_topic_q_id = None
            self.topic_q_content_text.delete("1.0", "end")
            for lbl in ("A", "B", "C", "D"):
                self.topic_q_opt_vars[lbl].set("")
            self.topic_q_expl_var.set("")
            self._refresh_all()

    def _on_select_q(self, _e: tk.Event) -> None:
        sel = self.q_tree.selection()
        if not sel:
            return
        qid = int(sel[0])
        q = next((x for x in self.questions if x["id"] == qid), None)
        if not q:
            return
        self.selected_q_id = qid
        self.q_lesson_var.set(f"{q['lesson_id']} - {q['lesson_title']}")
        self.q_content_text.delete("1.0", "end")
        self.q_content_text.insert("1.0", q["content"])
        for lbl in ("A", "B", "C", "D"):
            self.q_opt_vars[lbl].set(q["options"][lbl])
        self.q_correct_var.set(q["correct_option"])
        self.q_expl_var.set(q["explanation"])

    def _add_q(self) -> None:
        if not self.q_lesson_var.get():
            return
        lid = int(self.q_lesson_var.get().split(" - ", 1)[0])
        lesson = next((x for x in self.lessons if x["id"] == lid), None)
        content = self.q_content_text.get("1.0", "end").strip()
        if not lesson or not content:
            messagebox.showwarning("Thiếu thông tin", "Vui lòng nhập nội dung câu hỏi.")
            return
        opts = {lbl: self.q_opt_vars[lbl].get() for lbl in ("A", "B", "C", "D")}
        self.db.add_question(
            lesson["category_id"], lid, content, opts, self.q_correct_var.get(), self.q_expl_var.get()
        )
        self._refresh_all()

    def _save_q(self) -> None:
        if not self.selected_q_id or not self.q_lesson_var.get():
            return
        lid = int(self.q_lesson_var.get().split(" - ", 1)[0])
        lesson = next((x for x in self.lessons if x["id"] == lid), None)
        content = self.q_content_text.get("1.0", "end").strip()
        if not lesson or not content:
            return
        opts = {lbl: self.q_opt_vars[lbl].get() for lbl in ("A", "B", "C", "D")}
        self.db.update_question(
            self.selected_q_id,
            lesson["category_id"],
            lid,
            content,
            opts,
            self.q_correct_var.get(),
            self.q_expl_var.get(),
        )
        self._refresh_all()

    def _del_q(self) -> None:
        if not self.selected_q_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa câu hỏi này khỏi ngân hàng câu hỏi?"):
            self.db.delete_question(self.selected_q_id)
            self.selected_q_id = None
            self.q_content_text.delete("1.0", "end")
            for lbl in ("A", "B", "C", "D"):
                self.q_opt_vars[lbl].set("")
            self.q_expl_var.set("")
            self._refresh_all()

    def _pick_song_audio(self) -> None:
        path = filedialog.askopenfilename(
            title="Chọn tệp nhạc đệm",
            filetypes=[("Audio files", "*.mp3 *.wav *.ogg *.m4a"), ("All files", "*.*")],
        )
        if not path:
            return
        self.selected_song_audio_path = Path(path)
        self.song_audio_lbl.config(text=self.selected_song_audio_path.name)

    def _on_select_song(self, _e: tk.Event) -> None:
        sel = self.song_tree.selection()
        if not sel:
            return
        sid = int(sel[0])
        s = next((x for x in self.songs if x["id"] == sid), None)
        if not s:
            return
        self.selected_song_id = sid
        self.selected_song_audio_path = None
        self.song_audio_lbl.config(text="(Giữ nhạc hiện có hoặc chọn file mới)")
        self.song_title_var.set(s["title"])
        self.song_author_var.set(s["author"])
        self.song_cat_var.set(s["category_name"])
        self.song_lyrics_text.delete("1.0", "end")
        self.song_lyrics_text.insert("1.0", s["lyrics"])

    def _add_song(self) -> None:
        title = self.song_title_var.get().strip()
        if not title:
            messagebox.showwarning("Thiếu thông tin", "Vui lòng nhập tên bài hát.")
            return
        self.db.add_song(
            title=title,
            author=self.song_author_var.get(),
            category_name=self.song_cat_var.get(),
            lyrics=self.song_lyrics_text.get("1.0", "end"),
            source_file=self.selected_song_audio_path,
        )
        self.selected_song_audio_path = None
        self.song_audio_lbl.config(text="(Chưa chọn tệp mới)")
        self._refresh_all()

    def _save_song(self) -> None:
        if not self.selected_song_id:
            return
        title = self.song_title_var.get().strip()
        if not title:
            return
        self.db.update_song(
            self.selected_song_id,
            title=title,
            author=self.song_author_var.get(),
            category_name=self.song_cat_var.get(),
            lyrics=self.song_lyrics_text.get("1.0", "end"),
            source_file=self.selected_song_audio_path,
        )
        self.selected_song_audio_path = None
        self.song_audio_lbl.config(text="(Đã cập nhật)")
        self._refresh_all()

    def _del_song(self) -> None:
        if not self.selected_song_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa bài hát này khỏi danh sách?"):
            self.db.delete_song(self.selected_song_id)
            self.selected_song_id = None
            self.selected_song_audio_path = None
            self.song_title_var.set("")
            self.song_author_var.set("")
            self.song_lyrics_text.delete("1.0", "end")
            self.song_audio_lbl.config(text="(Chưa chọn tệp mới)")
            self._refresh_all()

    def _pick_video_file(self) -> None:
        path = filedialog.askopenfilename(
            title="Chọn tệp video bài giảng",
            filetypes=[("Video files", "*.mp4 *.avi *.mkv *.mov *.webm"), ("All files", "*.*")],
        )
        if not path:
            return
        p = Path(path)
        self.selected_video_file_path = p
        self.video_file_lbl.config(text=p.name)
        if not self.video_title_var.get().strip():
            self.video_title_var.set(p.stem)

    def _on_select_video(self, _e: tk.Event) -> None:
        sel = self.video_tree.selection()
        if not sel:
            return
        vid = int(sel[0])
        v = next((x for x in self.videos if x["id"] == vid), None)
        if not v:
            return
        self.selected_video_id = vid
        self.selected_video_file_path = None
        self.video_file_lbl.config(text=Path(v["file_path"]).name)
        self.video_title_var.set(v["title"])
        self.video_cat_var.set(v["category_name"])
        self.video_desc_text.delete("1.0", "end")
        self.video_desc_text.insert("1.0", v["description"])

    def _add_video(self) -> None:
        if self.selected_video_file_path is None or not self.selected_video_file_path.exists():
            messagebox.showwarning("Thiếu tệp video", "Vui lòng chọn tệp video từ máy tính để thêm mới.")
            return
        self.db.add_local_video(
            title=self.video_title_var.get() or self.selected_video_file_path.stem,
            category_name=self.video_cat_var.get(),
            description=self.video_desc_text.get("1.0", "end"),
            source_file=self.selected_video_file_path,
        )
        self.selected_video_file_path = None
        self.video_file_lbl.config(text="(Chọn file khi thêm video mới)")
        self._refresh_all()

    def _save_video(self) -> None:
        if not self.selected_video_id:
            return
        title = self.video_title_var.get().strip()
        if not title:
            return
        self.db.update_video(
            self.selected_video_id,
            title=title,
            category_name=self.video_cat_var.get(),
            description=self.video_desc_text.get("1.0", "end"),
        )
        self._refresh_all()

    def _del_video(self) -> None:
        if not self.selected_video_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa video này khỏi mục 4. Xem video bổ trợ?"):
            self.db.delete_video(self.selected_video_id)
            self.selected_video_id = None
            self.selected_video_file_path = None
            self.video_title_var.set("")
            self.video_desc_text.delete("1.0", "end")
            self.video_file_lbl.config(text="(Chọn file khi thêm video mới)")
            self._refresh_all()

    def _on_select_result(self, _e: tk.Event) -> None:
        sel = self.result_tree.selection()
        if not sel:
            return
        rid = int(sel[0])
        r = next((x for x in self.results if x["id"] == rid), None)
        if not r:
            return
        self.selected_result_id = rid
        self.selected_result_session_id = int(r["session_id"])
        self.result_title_var.set(r["exam_title"])

    def _save_result_title(self) -> None:
        if not self.selected_result_session_id:
            return
        title = self.result_title_var.get().strip()
        if not title:
            return
        self.db.update_exam_result_title(self.selected_result_session_id, title)
        self._refresh_all()

    def _del_result(self) -> None:
        if not self.selected_result_id:
            return
        if messagebox.askyesno("Xác nhận", "Xóa bản ghi kết quả kiểm tra này?"):
            self.db.delete_exam_result(self.selected_result_id)
            self.selected_result_id = None
            self.selected_result_session_id = None
            self.result_title_var.set("")
            self._refresh_all()

    def _clear_results(self) -> None:
        if not self.results:
            return
        if messagebox.askyesno("Xác nhận", "Xóa toàn bộ lịch sử kết quả kiểm tra đã lưu?"):
            self.db.clear_all_exam_results()
            self.selected_result_id = None
            self.selected_result_session_id = None
            self.result_title_var.set("")
            self._refresh_all()

    def _export_csv(self) -> None:
        path = filedialog.asksaveasfilename(defaultextension=".csv", filetypes=[("CSV", "*.csv")])
        if path:
            self.db.export_results_csv(Path(path))
            messagebox.showinfo("Thành công", "Đã xuất bảng điểm ra tệp CSV.")

    def _export_json(self) -> None:
        path = filedialog.asksaveasfilename(defaultextension=".json", filetypes=[("JSON", "*.json")])
        if path:
            self.db.export_results_json(Path(path))
            messagebox.showinfo("Thành công", "Đã xuất kết quả chi tiết ra tệp JSON.")

    def _download_word_template(self) -> None:
        path = filedialog.asksaveasfilename(
            title="Lưu file Word mẫu (.docx)",
            defaultextension=".docx",
            initialfile="mau-nhap-cau-hoi-word.docx",
            filetypes=[("Word Document", "*.docx")],
        )
        if not path:
            return
        try:
            self.db.export_word_template(Path(path))
            messagebox.showinfo("Thành công", "Đã lưu file Word (.docx) mẫu.")
        except Exception as exc:
            messagebox.showerror("Lỗi", f"Không thể lưu file mẫu Word: {exc}")

    def _import_word_to_topic(self) -> None:
        if not self.topic_q_lesson_var.get() or not self.active_study_cat_id:
            messagebox.showwarning("Chưa có bài học", "Vui lòng thêm ít nhất 1 bài ôn tập ở Phần 1 trước khi nhập từ file Word.")
            return
        lid = int(self.topic_q_lesson_var.get().split(" - ", 1)[0])
        path = filedialog.askopenfilename(
            title="Chọn file Word (.docx) chứa câu hỏi trắc nghiệm",
            filetypes=[("Word Document", "*.docx"), ("Word 97-2003", "*.doc")],
        )
        if not path:
            return
        try:
            res = self.db.import_questions_docx(
                Path(path),
                default_category_id=self.active_study_cat_id,
                default_lesson_id=lid,
                force_default_target=True,
            )
            self._refresh_all()
            msg = f"Đã nhập {res['inserted']} câu hỏi từ file Word vào bài học đang chọn."
            if res["errors"]:
                msg += f"\n\nLưu ý ({len(res['errors'])} mục bỏ qua):\n- " + "\n- ".join(res["errors"][:4])
            messagebox.showinfo("Kết quả nhập từ Word", msg)
        except Exception as exc:
            messagebox.showerror("Lỗi", f"Không thể đọc file Word: {exc}")

    def _import_word_exam(self) -> None:
        default_cat_id = self.cats[0]["id"] if self.cats else None
        default_lesson_id = None
        if self.q_lesson_var.get() and " - " in self.q_lesson_var.get():
            default_lesson_id = int(self.q_lesson_var.get().split(" - ", 1)[0])
            l_obj = next((x for x in self.lessons if x["id"] == default_lesson_id), None)
            if l_obj:
                default_cat_id = l_obj["category_id"]
        elif self.lessons:
            default_lesson_id = self.lessons[0]["id"]
            default_cat_id = self.lessons[0]["category_id"]

        path = filedialog.askopenfilename(
            title="Chọn file Word (.docx) chứa câu hỏi trắc nghiệm",
            filetypes=[("Word Document", "*.docx"), ("Word 97-2003", "*.doc")],
        )
        if not path:
            return
        try:
            res = self.db.import_questions_docx(
                Path(path),
                default_category_id=default_cat_id,
                default_lesson_id=default_lesson_id,
                force_default_target=False,
            )
            self._refresh_all()
            msg = f"Đã nhập {res['inserted']} câu hỏi từ file Word vào ngân hàng câu hỏi."
            if res["errors"]:
                msg += f"\n\nLưu ý ({len(res['errors'])} mục bỏ qua):\n- " + "\n- ".join(res["errors"][:4])
            messagebox.showinfo("Kết quả nhập từ Word", msg)
        except Exception as exc:
            messagebox.showerror("Lỗi", f"Không thể đọc file Word: {exc}")

    def _import_json(self) -> None:
        path = filedialog.askopenfilename(filetypes=[("JSON files", "*.json")])
        if not path:
            return
        try:
            count = self.db.import_questions_json(Path(path))
            self._refresh_all()
            messagebox.showinfo("Thành công", f"Đã nhập {count} câu hỏi mới vào SQLite.")
        except Exception as exc:
            messagebox.showerror("Lỗi", f"Không thể nhập tệp JSON: {exc}")

    def _backup_db(self) -> None:
        path = filedialog.asksaveasfilename(defaultextension=".db", filetypes=[("SQLite DB", "*.db")])
        if not path:
            return
        self.db.backup_database(Path(path))
        messagebox.showinfo("Thành công", "Đã sao lưu toàn bộ cơ sở dữ liệu offline.")
