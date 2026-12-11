import json
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk
from typing import Callable, Dict, List, Optional
from database import PoliticalDatabase


TILE_COLORS = [
    ("#14532D", "#166534"),
    ("#991B1B", "#B91C1C"),
    ("#0F766E", "#0D9488"),
    ("#1E3A8A", "#1D4ED8"),
    ("#92400E", "#B45309"),
    ("#312E81", "#4338CA"),
]


class PracticeScreen(tk.Frame):
    def __init__(
        self,
        master: tk.Misc,
        db: PoliticalDatabase,
        on_back: Callable[[], None],
        on_open_editor: Optional[Callable[[], None]] = None,
    ) -> None:
        super().__init__(master, bg="#F5F6F3")
        self.db = db
        self.on_back = on_back
        self.on_open_editor = on_open_editor

        self.categories: List[dict] = []
        self.all_lessons: List[dict] = []
        self.selected_category: Optional[dict] = None
        self.selected_lesson: Optional[dict] = None
        self.practice_all_topic = False
        self.questions: List[dict] = []
        self.q_index = 0
        self.answered: Dict[int, str] = {}

        self.topics_view_frame = tk.Frame(self, bg="#F5F6F3")
        self.topic_detail_frame = tk.Frame(self, bg="#F5F6F3")
        self.study_view_frame = tk.Frame(self, bg="#F5F6F3")

        self._build_top_header()
        self._build_topics_view()
        self._build_topic_detail_view()
        self._build_study_view()
        self._show_topics_view()

    def _build_top_header(self) -> None:
        self.header = tk.Frame(self, bg="#8E0E0E", pady=12, padx=20)
        self.header.pack(fill="x")

        self.back_btn = tk.Button(
            self.header,
            text="← Quay lại",
            command=self._handle_header_back,
            bg="#6D0A0A",
            fg="#FFE999",
            activebackground="#550707",
            activeforeground="white",
            font=("Segoe UI", 10, "bold"),
            bd=1,
            relief="ridge",
            padx=12,
            pady=6,
            cursor="hand2",
        )
        self.back_btn.pack(side="left")

        self.header_title_lbl = tk.Label(
            self.header,
            text="1. ÔN TẬP — CÁC CHỦ ĐỀ HỌC TẬP",
            bg="#8E0E0E",
            fg="#FFFDF2",
            font=("Segoe UI", 13, "bold"),
        )
        self.header_title_lbl.pack(side="left", padx=16)

        tk.Frame(self, bg="#F2C94C", height=3).pack(fill="x")

    def _handle_header_back(self) -> None:
        if self.selected_lesson is not None or self.practice_all_topic:
            self._show_topic_detail_view()
        elif self.selected_category is not None:
            self._show_topics_view()
        else:
            self.on_back()

    # ==================== LEVEL 1: TOPIC TILES GRID (+ THÊM CHỦ ĐỀ) ====================
    def _build_topics_view(self) -> None:
        add_bar = tk.Frame(
            self.topics_view_frame,
            bg="white",
            padx=18,
            pady=12,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        add_bar.pack(fill="x", padx=20, pady=(14, 10))

        tk.Label(
            add_bar,
            text="Thêm chủ đề mới:",
            bg="white",
            fg="#14532D",
            font=("Segoe UI", 10, "bold"),
        ).pack(side="left")

        self.new_cat_name_var = tk.StringVar()
        tk.Entry(
            add_bar,
            textvariable=self.new_cat_name_var,
            width=28,
            font=("Segoe UI", 10),
        ).pack(side="left", padx=(8, 12))

        tk.Label(
            add_bar,
            text="Mô tả:",
            bg="white",
            fg="#4B5B51",
            font=("Segoe UI", 9, "bold"),
        ).pack(side="left")

        self.new_cat_desc_var = tk.StringVar()
        tk.Entry(
            add_bar,
            textvariable=self.new_cat_desc_var,
            width=28,
            font=("Segoe UI", 10),
        ).pack(side="left", padx=(6, 12), fill="x", expand=True)

        tk.Button(
            add_bar,
            text="+ Thêm chủ đề",
            command=self._add_topic,
            bg="#14532D",
            fg="white",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=14,
            pady=6,
            cursor="hand2",
        ).pack(side="right")

        wrap = tk.Frame(self.topics_view_frame, bg="#F5F6F3")
        wrap.pack(fill="both", expand=True, padx=20, pady=(0, 16))

        self.topics_canvas = tk.Canvas(wrap, bg="#F5F6F3", highlightthickness=0)
        scrollbar = ttk.Scrollbar(wrap, orient="vertical", command=self.topics_canvas.yview)
        self.topics_inner = tk.Frame(self.topics_canvas, bg="#F5F6F3")

        self.topics_inner.bind(
            "<Configure>",
            lambda _e: self.topics_canvas.configure(scrollregion=self.topics_canvas.bbox("all")),
        )
        self._topics_win = self.topics_canvas.create_window(
            (0, 0), window=self.topics_inner, anchor="nw"
        )
        self.topics_canvas.bind(
            "<Configure>",
            lambda e: self.topics_canvas.itemconfig(self._topics_win, width=e.width),
        )
        self.topics_canvas.configure(yscrollcommand=scrollbar.set)

        self.topics_canvas.pack(side="left", fill="both", expand=True)
        scrollbar.pack(side="right", fill="y")

    def _add_topic(self) -> None:
        name = self.new_cat_name_var.get().strip()
        if not name:
            messagebox.showwarning("Thiếu thông tin", "Vui lòng nhập tên chủ đề ôn tập.")
            return
        new_id = self.db.add_category(name, self.new_cat_desc_var.get().strip())
        self.new_cat_name_var.set("")
        self.new_cat_desc_var.set("")
        self.categories = self.db.get_categories()
        created = next((c for c in self.categories if c["id"] == new_id), None)
        if created:
            self._open_topic(created)
        else:
            self._populate_topic_tiles()

    def _populate_topic_tiles(self) -> None:
        for w in self.topics_inner.winfo_children():
            w.destroy()

        self.categories = self.db.get_categories()
        if not self.categories:
            tk.Label(
                self.topics_inner,
                text="Chưa có chủ đề nào. Nhập tên chủ đề ở trên rồi bấm '+ Thêm chủ đề'.",
                bg="#F5F6F3",
                fg="#4B5B51",
                font=("Segoe UI", 11, "bold"),
                pady=40,
            ).pack(fill="x")
            return

        cols = 3
        for c in range(cols):
            self.topics_inner.columnconfigure(c, weight=1, uniform="topic_tile")

        for idx, cat in enumerate(self.categories):
            bg, hover_bg = TILE_COLORS[idx % len(TILE_COLORS)]
            self.after(
                idx * 35,
                lambda c_obj=cat, i=idx, b=bg, hb=hover_bg: self._spawn_topic_tile(
                    c_obj, i, b, hb
                ),
            )

    def _spawn_topic_tile(self, cat: dict, idx: int, bg: str, hover_bg: str) -> None:
        if not self.winfo_exists() or not self.topics_inner.winfo_exists():
            return
        card = tk.Frame(
            self.topics_inner,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=16,
            pady=14,
            cursor="hand2",
            height=175,
        )
        card.pack_propagate(False)
        card.grid(row=idx // 3, column=idx % 3, sticky="nsew", padx=8, pady=8)

        top_row = tk.Frame(card, bg=bg)
        top_row.pack(fill="x")
        badge = tk.Label(
            top_row,
            text=f"CHỦ ĐỀ {idx + 1}",
            bg="#FFE999",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            padx=8,
            pady=2,
        )
        badge.pack(side="left")

        q_lbl = tk.Label(
            top_row,
            text=f"{cat.get('question_count', 0)} câu hỏi",
            bg=bg,
            fg="#FFE999",
            font=("Segoe UI", 9, "bold"),
        )
        q_lbl.pack(side="right")

        title_lbl = tk.Label(
            card,
            text=cat["name"],
            bg=bg,
            fg="#FFFDF2",
            font=("Segoe UI", 12, "bold"),
            wraplength=280,
            justify="left",
            anchor="nw",
        )
        title_lbl.pack(fill="x", pady=(10, 4))

        desc_lbl = tk.Label(
            card,
            text=cat.get("description") or "Ấn vào chủ đề để ôn luyện hoặc nhập câu hỏi từ file.",
            bg=bg,
            fg="#E2E8F0",
            font=("Segoe UI", 9),
            wraplength=280,
            justify="left",
            anchor="nw",
        )
        desc_lbl.pack(fill="both", expand=True)

        foot_lbl = tk.Label(
            card,
            text=f"{cat.get('lesson_count', 0)} bài ôn tập   ·   Mở chủ đề →",
            bg=bg,
            fg="#FFE999",
            font=("Segoe UI", 8, "bold"),
            anchor="w",
        )
        foot_lbl.pack(fill="x", side="bottom")

        def on_enter(_e: tk.Event) -> None:
            for w in (card, top_row, q_lbl, title_lbl, desc_lbl, foot_lbl):
                w.config(bg=hover_bg)
            card.config(highlightbackground="#FFFFFF")

        def on_leave(_e: tk.Event) -> None:
            for w in (card, top_row, q_lbl, title_lbl, desc_lbl, foot_lbl):
                w.config(bg=bg)
            card.config(highlightbackground="#F2C94C")

        for widget in (card, top_row, badge, q_lbl, title_lbl, desc_lbl, foot_lbl):
            widget.bind("<Enter>", on_enter)
            widget.bind("<Leave>", on_leave)
            widget.bind("<Button-1>", lambda _e, c_obj=cat: self._open_topic(c_obj))

    # ==================== LEVEL 2: INSIDE SELECTED TOPIC ====================
    def _build_topic_detail_view(self) -> None:
        top_card = tk.Frame(
            self.topic_detail_frame,
            bg="white",
            padx=18,
            pady=12,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        top_card.pack(fill="x", padx=20, pady=(14, 10))

        self.topic_detail_title = tk.Label(
            top_card,
            text="Chủ đề",
            bg="white",
            fg="#142018",
            font=("Segoe UI", 12, "bold"),
        )
        self.topic_detail_title.pack(side="left")

        btn_row = tk.Frame(top_card, bg="white")
        btn_row.pack(side="right")

        tk.Button(
            btn_row,
            text="Tải mẫu Word...",
            command=self._download_word_template,
            bg="#E7EDE9",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=10,
            pady=6,
            cursor="hand2",
        ).pack(side="left", padx=(0, 6))

        tk.Button(
            btn_row,
            text="+ Nhập câu hỏi từ Word (.docx)...",
            command=self._import_word_for_topic,
            bg="#991B1B",
            fg="#FFE999",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        ).pack(side="left", padx=(0, 6))

        tk.Button(
            btn_row,
            text="+ Nhập từ JSON...",
            command=self._import_json_for_topic,
            bg="#1E3A8A",
            fg="white",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=10,
            pady=6,
            cursor="hand2",
        ).pack(side="left")

        self.practice_all_banner = tk.Button(
            self.topic_detail_frame,
            text="▶ ÔN TẬP TRẮC NGHIỆM TOÀN BỘ CHỦ ĐỀ",
            command=self._open_all_topic_questions,
            bg="#14532D",
            fg="#FFE999",
            activebackground="#0F2D1E",
            activeforeground="white",
            font=("Segoe UI", 11, "bold"),
            bd=2,
            relief="ridge",
            padx=16,
            pady=10,
            cursor="hand2",
        )
        self.practice_all_banner.pack(fill="x", padx=20, pady=(0, 10))

        wrap = tk.Frame(self.topic_detail_frame, bg="#F5F6F3")
        wrap.pack(fill="both", expand=True, padx=20, pady=(0, 16))

        self.tiles_canvas = tk.Canvas(wrap, bg="#F5F6F3", highlightthickness=0)
        scrollbar = ttk.Scrollbar(wrap, orient="vertical", command=self.tiles_canvas.yview)
        self.tiles_inner = tk.Frame(self.tiles_canvas, bg="#F5F6F3")

        self.tiles_inner.bind(
            "<Configure>",
            lambda _e: self.tiles_canvas.configure(scrollregion=self.tiles_canvas.bbox("all")),
        )
        self._canvas_win = self.tiles_canvas.create_window(
            (0, 0), window=self.tiles_inner, anchor="nw"
        )
        self.tiles_canvas.bind(
            "<Configure>",
            lambda e: self.tiles_canvas.itemconfig(self._canvas_win, width=e.width),
        )
        self.tiles_canvas.configure(yscrollcommand=scrollbar.set)

        self.tiles_canvas.pack(side="left", fill="both", expand=True)
        scrollbar.pack(side="right", fill="y")

    def _populate_topic_lessons(self) -> None:
        for w in self.tiles_inner.winfo_children():
            w.destroy()

        if not self.selected_category:
            return
        cat_id = self.selected_category["id"]
        self.all_lessons = self.db.get_lessons(category_id=cat_id)
        topic_qs = self.db.get_questions(category_id=cat_id)

        self.topic_detail_title.config(
            text=f"{self.selected_category['name']} ({len(self.all_lessons)} bài · {len(topic_qs)} câu hỏi)"
        )
        if topic_qs:
            self.practice_all_banner.config(
                text=f"▶  ÔN TẬP TRẮC NGHIỆM TOÀN BỘ CHỦ ĐỀ ({len(topic_qs)} câu hỏi)",
                state="normal",
            )
        else:
            self.practice_all_banner.config(
                text="Chủ đề chưa có câu hỏi — Nhấn '+ Nhập câu hỏi từ Word (.docx)...' ở góc trên để thêm ngay",
                state="disabled",
            )

        if not self.all_lessons:
            tk.Label(
                self.tiles_inner,
                text="Chưa có bài học nào trong chủ đề này. Nhấn '+ Nhập câu hỏi từ Word (.docx)...' để tạo bài & nạp câu hỏi tự động.",
                bg="#F5F6F3",
                fg="#4B5B51",
                font=("Segoe UI", 10, "bold"),
                pady=36,
            ).pack(fill="x")
            return

        cols = 3
        for c in range(cols):
            self.tiles_inner.columnconfigure(c, weight=1, uniform="lesson_tile")

        for i, lesson in enumerate(self.all_lessons):
            bg, hover_bg = TILE_COLORS[i % len(TILE_COLORS)]
            tile = self._make_lesson_tile(self.tiles_inner, lesson, i + 1, bg, hover_bg)
            tile.grid(row=i // cols, column=i % cols, sticky="nsew", padx=8, pady=8)

    def _make_lesson_tile(
        self, parent: tk.Misc, lesson: dict, num: int, bg: str, hover_bg: str
    ) -> tk.Frame:
        card = tk.Frame(
            parent,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=16,
            pady=14,
            cursor="hand2",
            height=160,
        )
        card.pack_propagate(False)

        top_row = tk.Frame(card, bg=bg)
        top_row.pack(fill="x")
        badge_lbl = tk.Label(
            top_row,
            text=f"BÀI {num}",
            bg="#FFE999",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            padx=8,
            pady=2,
        )
        badge_lbl.pack(side="left")

        status_text = (
            "✓ Đã ôn"
            if lesson.get("is_studied") == 1
            else f"{lesson.get('question_count', 0)} câu hỏi"
        )
        status_lbl = tk.Label(
            top_row,
            text=status_text,
            bg=bg,
            fg="#FDE68A",
            font=("Segoe UI", 9, "bold"),
        )
        status_lbl.pack(side="right")

        title_lbl = tk.Label(
            card,
            text=lesson["title"],
            bg=bg,
            fg="#FFFDF2",
            font=("Segoe UI", 11, "bold"),
            wraplength=280,
            justify="left",
            anchor="nw",
        )
        title_lbl.pack(fill="both", expand=True, pady=(10, 6))

        foot_lbl = tk.Label(
            card,
            text=f"{lesson.get('question_count', 0)} câu trắc nghiệm   →",
            bg=bg,
            fg="#FFE999",
            font=("Segoe UI", 8, "bold"),
            anchor="w",
        )
        foot_lbl.pack(fill="x", side="bottom")

        def on_enter(_e: tk.Event) -> None:
            for w in (card, top_row, status_lbl, title_lbl, foot_lbl):
                w.config(bg=hover_bg)
            card.config(highlightbackground="#FFFFFF")

        def on_leave(_e: tk.Event) -> None:
            for w in (card, top_row, status_lbl, title_lbl, foot_lbl):
                w.config(bg=bg)
            card.config(highlightbackground="#F2C94C")

        for widget in (card, top_row, badge_lbl, status_lbl, title_lbl, foot_lbl):
            widget.bind("<Enter>", on_enter)
            widget.bind("<Leave>", on_leave)
            widget.bind("<Button-1>", lambda _e, l=lesson: self._open_lesson(l))

        return card

    # ==================== LEVEL 3: MULTIPLE-CHOICE PRACTICE WORKSPACE ====================
    def _build_study_view(self) -> None:
        body = tk.Frame(self.study_view_frame, bg="#F5F6F3", padx=20, pady=12)
        body.pack(fill="both", expand=True)

        action_bar = tk.Frame(body, bg="#F5F6F3")
        action_bar.pack(fill="x", pady=(0, 8))
        tk.Button(
            action_bar,
            text="+ Nhập thêm câu hỏi từ Word (.docx)...",
            command=self._import_word_for_topic,
            bg="#991B1B",
            fg="#FFE999",
            font=("Segoe UI", 9, "bold"),
            bd=0,
            padx=12,
            pady=5,
            cursor="hand2",
        ).pack(side="right")

        self.lesson_text = tk.Text(
            body,
            height=5,
            wrap="word",
            bg="white",
            fg="#25332A",
            font=("Segoe UI", 10),
            relief="solid",
            bd=1,
            padx=12,
            pady=8,
        )
        self.lesson_text.pack(fill="x", pady=(0, 12))
        self.lesson_text.config(state="disabled")

        q_card = tk.Frame(
            body,
            bg="white",
            padx=20,
            pady=18,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        q_card.pack(fill="both", expand=True)

        self.q_counter_lbl = tk.Label(
            q_card, text="Câu 0/0", bg="white", fg="#1B3B2B", font=("Consolas", 11, "bold")
        )
        self.q_counter_lbl.pack(anchor="w")

        self.q_content_lbl = tk.Label(
            q_card,
            text="",
            bg="white",
            fg="#142018",
            font=("Segoe UI", 12, "bold"),
            wraplength=920,
            justify="left",
        )
        self.q_content_lbl.pack(anchor="w", pady=(8, 12))

        self.option_buttons: Dict[str, tk.Button] = {}
        for lbl in ("A", "B", "C", "D"):
            btn = tk.Button(
                q_card,
                text="",
                anchor="w",
                justify="left",
                wraplength=880,
                bg="#F5F6F3",
                fg="#142018",
                font=("Segoe UI", 10),
                relief="solid",
                bd=1,
                padx=12,
                pady=8,
                cursor="hand2",
                command=lambda l=lbl: self._select_option(l),
            )
            btn.pack(fill="x", pady=4)
            self.option_buttons[lbl] = btn

        self.feedback_lbl = tk.Label(
            q_card,
            text="",
            bg="white",
            fg="#15803D",
            font=("Segoe UI", 10),
            wraplength=920,
            justify="left",
        )
        self.feedback_lbl.pack(anchor="w", pady=(10, 8))

        nav = tk.Frame(q_card, bg="white")
        nav.pack(fill="x", side="bottom", pady=(8, 0))
        self.prev_btn = tk.Button(
            nav,
            text="← Câu trước",
            command=self._prev_q,
            bg="#E7EDE9",
            fg="#142018",
            bd=0,
            padx=14,
            pady=8,
            cursor="hand2",
        )
        self.prev_btn.pack(side="left")
        self.next_btn = tk.Button(
            nav,
            text="Câu tiếp theo →",
            command=self._next_q,
            bg="#1B3B2B",
            fg="white",
            bd=0,
            padx=16,
            pady=8,
            cursor="hand2",
        )
        self.next_btn.pack(side="right")

    # ==================== NAVIGATION & FILE IMPORT ====================
    def _show_topics_view(self) -> None:
        self.selected_category = None
        self.selected_lesson = None
        self.practice_all_topic = False
        self.topic_detail_frame.pack_forget()
        self.study_view_frame.pack_forget()
        self.back_btn.config(text="← Quay lại")
        self.header_title_lbl.config(text="1. ÔN TẬP — CÁC CHỦ ĐỀ HỌC TẬP")
        self._populate_topic_tiles()
        self.topics_view_frame.pack(fill="both", expand=True)

    def _open_topic(self, cat: dict) -> None:
        self.selected_category = cat
        self.selected_lesson = None
        self.practice_all_topic = False
        self._show_topic_detail_view()

    def _show_topic_detail_view(self) -> None:
        if not self.selected_category:
            self._show_topics_view()
            return
        self.selected_lesson = None
        self.practice_all_topic = False
        self.topics_view_frame.pack_forget()
        self.study_view_frame.pack_forget()
        self.back_btn.config(text="← Quay lại danh sách chủ đề")
        self.header_title_lbl.config(text=f"1. ÔN TẬP — {self.selected_category['name']}")
        self._populate_topic_lessons()
        self.topic_detail_frame.pack(fill="both", expand=True)

    def _open_all_topic_questions(self) -> None:
        if not self.selected_category:
            return
        self.selected_lesson = None
        self.practice_all_topic = True
        self.topic_detail_frame.pack_forget()
        self.back_btn.config(text="← Quay lại chủ đề")
        self.header_title_lbl.config(
            text=f"ÔN TRẮC NGHIỆM — {self.selected_category['name']}"
        )

        self.lesson_text.config(state="normal")
        self.lesson_text.delete("1.0", "end")
        self.lesson_text.insert(
            "1.0",
            self.selected_category.get("description")
            or f"Ôn tập toàn bộ câu hỏi trắc nghiệm thuộc chủ đề {self.selected_category['name']}.",
        )
        self.lesson_text.config(state="disabled")

        self.questions = self.db.get_questions(category_id=self.selected_category["id"])
        self.q_index = 0
        self.answered.clear()
        self._render_question()
        self.study_view_frame.pack(fill="both", expand=True)

    def _open_lesson(self, lesson: dict) -> None:
        self.selected_lesson = lesson
        self.practice_all_topic = False
        self.topic_detail_frame.pack_forget()
        self.back_btn.config(text="← Quay lại chủ đề")
        self.header_title_lbl.config(text=f"1. ÔN TẬP — {lesson['title']}")

        self.lesson_text.config(state="normal")
        self.lesson_text.delete("1.0", "end")
        self.lesson_text.insert("1.0", lesson["content"] or "Chưa có nội dung bài học.")
        self.lesson_text.config(state="disabled")

        self.questions = self.db.get_questions(lesson_id=lesson["id"])
        self.q_index = 0
        self.answered.clear()
        self._render_question()
        self.study_view_frame.pack(fill="both", expand=True)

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

    def _import_word_for_topic(self) -> None:
        if not self.selected_category:
            return
        path = filedialog.askopenfilename(
            title="Chọn file Word (.docx) chứa câu hỏi trắc nghiệm",
            filetypes=[("Word Document", "*.docx"), ("Word 97-2003", "*.doc")],
        )
        if not path:
            return
        p = Path(path)
        cat_id = self.selected_category["id"]
        if self.selected_lesson is not None:
            target_lid = self.selected_lesson["id"]
        else:
            lesson_title = p.stem.strip() or f"Câu hỏi ôn tập — {self.selected_category['name']}"
            target_lid = self.db.add_lesson(
                cat_id, lesson_title, f'Bộ câu hỏi trắc nghiệm nhập từ tệp "{p.name}".'
            )
        try:
            res = self.db.import_questions_docx(
                p,
                default_category_id=cat_id,
                default_lesson_id=target_lid,
                force_default_target=True,
            )
            msg = f"Đã nhập {res['inserted']} câu hỏi từ file Word vào chủ đề."
            if res["errors"]:
                msg += f"\n\nLưu ý ({len(res['errors'])} mục bỏ qua):\n- " + "\n- ".join(
                    res["errors"][:4]
                )
            messagebox.showinfo("Kết quả nhập từ Word", msg)
            if self.selected_lesson is not None:
                self.questions = self.db.get_questions(lesson_id=self.selected_lesson["id"])
                self._render_question()
            elif self.practice_all_topic:
                self.questions = self.db.get_questions(category_id=cat_id)
                self._render_question()
            else:
                self._populate_topic_lessons()
        except Exception as exc:
            messagebox.showerror("Lỗi", f"Không thể đọc file Word: {exc}")

    def _import_json_for_topic(self) -> None:
        if not self.selected_category:
            return
        path = filedialog.askopenfilename(
            title="Chọn file JSON chứa câu hỏi trắc nghiệm",
            filetypes=[("JSON files", "*.json")],
        )
        if not path:
            return
        p = Path(path)
        cat_id = self.selected_category["id"]
        try:
            with open(p, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, list):
                raise ValueError("Tệp JSON phải là danh sách câu hỏi.")
            lesson_title = p.stem.strip() or f"Câu hỏi ôn tập — {self.selected_category['name']}"
            target_lid = self.db.add_lesson(
                cat_id, lesson_title, f'Bộ câu hỏi trắc nghiệm nhập từ tệp "{p.name}".'
            )
            inserted = 0
            for row in data:
                content = str(row.get("cau_hoi") or row.get("content") or "").strip()
                opts = {
                    "A": str(row.get("phuong_an_a") or row.get("A") or "").strip(),
                    "B": str(row.get("phuong_an_b") or row.get("B") or "").strip(),
                    "C": str(row.get("phuong_an_c") or row.get("C") or "").strip(),
                    "D": str(row.get("phuong_an_d") or row.get("D") or "").strip(),
                }
                correct = str(row.get("dap_an_dung") or row.get("correct") or "A").strip().upper()
                expl = str(row.get("giai_thich") or row.get("explanation") or "").strip()
                if content and all(opts.values()) and correct in ("A", "B", "C", "D"):
                    self.db.add_question(cat_id, target_lid, content, opts, correct, expl)
                    inserted += 1
            messagebox.showinfo("Thành công", f"Đã nhập {inserted} câu hỏi từ JSON vào chủ đề.")
            self._populate_topic_lessons()
        except Exception as exc:
            messagebox.showerror("Lỗi", f"Không thể nhập tệp JSON: {exc}")

    # ==================== QUESTION RENDERING ====================
    def _render_question(self) -> None:
        if not self.questions:
            self.q_counter_lbl.config(text="Chưa có câu hỏi trong mục này")
            self.q_content_lbl.config(text="")
            self.feedback_lbl.config(text="")
            for btn in self.option_buttons.values():
                btn.config(text="", state="disabled", bg="#F5F6F3")
            self.prev_btn.config(state="disabled")
            self.next_btn.config(state="disabled")
            return

        q = self.questions[self.q_index]
        self.q_counter_lbl.config(text=f"Câu {self.q_index + 1} / {len(self.questions)}")
        self.q_content_lbl.config(text=q["content"])

        chosen = self.answered.get(q["id"])
        correct = q["correct_option"]
        for lbl in ("A", "B", "C", "D"):
            btn = self.option_buttons[lbl]
            btn.config(text=f"{lbl}. {q['options'][lbl]}")
            if chosen is None:
                btn.config(state="normal", bg="#F5F6F3", fg="#142018")
            else:
                btn.config(state="disabled")
                if lbl == correct:
                    btn.config(bg="#DCFCE7", fg="#15803D")
                elif lbl == chosen:
                    btn.config(bg="#FEE2E2", fg="#B91C1C")
                else:
                    btn.config(bg="#F5F6F3", fg="#6C7A71")

        if chosen is not None:
            is_ok = chosen == correct
            prefix = "Chính xác!" if is_ok else f"Chưa đúng. Đáp án đúng là {correct}."
            self.feedback_lbl.config(
                text=f"{prefix} Giải thích: {q['explanation']}",
                fg="#15803D" if is_ok else "#B91C1C",
            )
        else:
            self.feedback_lbl.config(text="")

        self.prev_btn.config(state="normal" if self.q_index > 0 else "disabled")
        self.next_btn.config(
            state="normal" if self.q_index < len(self.questions) - 1 else "disabled"
        )

    def _select_option(self, label: str) -> None:
        if not self.questions:
            return
        q = self.questions[self.q_index]
        self.answered[q["id"]] = label
        if self.selected_lesson is not None:
            self.db.mark_lesson_studied(self.selected_lesson["id"], True)
        self._render_question()

    def _prev_q(self) -> None:
        if self.q_index > 0:
            self.q_index -= 1
            self._render_question()

    def _next_q(self) -> None:
        if self.q_index < len(self.questions) - 1:
            self.q_index += 1
            self._render_question()
