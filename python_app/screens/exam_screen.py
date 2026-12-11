import random
import tkinter as tk
from tkinter import messagebox, ttk
from typing import Any, Callable, Dict, List, Optional
from database import PoliticalDatabase


TILE_COLORS = [
    ("#991B1B", "#B91C1C"),
    ("#14532D", "#166534"),
    ("#1E3A8A", "#1D4ED8"),
    ("#0F766E", "#0D9488"),
    ("#92400E", "#B45309"),
    ("#312E81", "#4338CA"),
]


class ExamScreen(tk.Frame):
    def __init__(
        self,
        master: tk.Misc,
        db: PoliticalDatabase,
        on_back: Callable[[], None],
        on_finish: Callable[[int], None],
    ) -> None:
        super().__init__(master, bg="#F5F6F3")
        self.db = db
        self.on_back = on_back
        self.on_finish = on_finish

        self.categories = self.db.get_categories()
        self.lessons = self.db.get_lessons()

        self.selected_scope_kind: Optional[str] = None  # 'lesson' | 'category' | 'all'
        self.selected_scope_id: Optional[int] = None
        self.selected_scope_label: str = ""

        self.exam_items: List[Dict[str, Any]] = []
        self.selected_answers: Dict[int, str] = {}
        self.current_idx = 0
        self.remaining_seconds = 0
        self.total_duration_minutes = 15
        self.exam_title = "Kiểm tra tổng hợp"
        self._timer_id: Optional[str] = None
        self._view_mode = "grid"  # 'grid' | 'setup' | 'run'

        self.grid_frame = tk.Frame(self, bg="#F5F6F3")
        self.setup_frame = tk.Frame(self, bg="#F5F6F3")
        self.run_frame = tk.Frame(self, bg="#F5F6F3")

        self._build_header()
        self._build_grid_view()
        self._build_setup()
        self._show_grid_view()

    def _build_header(self) -> None:
        header = tk.Frame(self, bg="#8E0E0E", pady=12, padx=20)
        header.pack(fill="x")
        self.back_btn = tk.Button(
            header,
            text="← Quay lại",
            command=self._handle_back,
            bg="#6D0A0A",
            fg="#FFE999",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        )
        self.back_btn.pack(side="left")

        self.header_lbl = tk.Label(
            header,
            text="2. KIỂM TRA THEO CÁC BÀI",
            bg="#8E0E0E",
            fg="#FFFDF2",
            font=("Segoe UI", 13, "bold"),
        )
        self.header_lbl.pack(side="left", padx=16)

        tk.Frame(self, bg="#F2C94C", height=3).pack(fill="x")

    def _handle_back(self) -> None:
        if self._view_mode == "run":
            if self._timer_id is not None:
                if not messagebox.askyesno("Xác nhận", "Đang làm bài thi. Bạn có muốn hủy bài thi này?"):
                    return
                self.after_cancel(self._timer_id)
                self._timer_id = None
            self._show_setup_view()
            return

        if self._view_mode == "setup":
            self._show_grid_view()
            return

        self.on_back()

    # ==================== VIEW 1: LESSON & MODE TILES GRID ====================
    def _build_grid_view(self) -> None:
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
            text="Chọn ô bài học bên dưới để thiết lập và làm bài kiểm tra (Câu hỏi quản lý ở Mục 6. Chỉnh sửa)",
            bg="white",
            fg="#4B5B51",
            font=("Segoe UI", 10, "bold"),
        ).pack(side="left")

        wrap = tk.Frame(self.grid_frame, bg="#F5F6F3")
        wrap.pack(fill="both", expand=True, padx=20, pady=(0, 16))

        self.tiles_canvas = tk.Canvas(wrap, bg="#F5F6F3", highlightthickness=0)
        scrollbar = ttk.Scrollbar(wrap, orient="vertical", command=self.tiles_canvas.yview)
        self.tiles_inner = tk.Frame(self.tiles_canvas, bg="#F5F6F3")

        self.tiles_inner.bind(
            "<Configure>",
            lambda _e: self.tiles_canvas.configure(scrollregion=self.tiles_canvas.bbox("all")),
        )
        self._canvas_win = self.tiles_canvas.create_window((0, 0), window=self.tiles_inner, anchor="nw")
        self.tiles_canvas.bind(
            "<Configure>",
            lambda e: self.tiles_canvas.itemconfig(self._canvas_win, width=e.width),
        )
        self.tiles_canvas.configure(yscrollcommand=scrollbar.set)

        self.tiles_canvas.pack(side="left", fill="both", expand=True)
        scrollbar.pack(side="right", fill="y")

    def _populate_tiles(self) -> None:
        for w in self.tiles_inner.winfo_children():
            w.destroy()

        self.categories = self.db.get_categories()
        self.lessons = self.db.get_lessons()

        tiles_data: List[Dict[str, Any]] = [
            {
                "kind": "all",
                "ref_id": None,
                "badge": "TỔNG HỢP",
                "meta": "Tất cả các bài học",
                "title": "Kiểm tra tổng hợp nhiều bài học",
                "footer": "Ngân hàng câu hỏi chung",
                "bg": "#7F1D1D",
                "hover": "#991B1B",
            },
            {
                "kind": "category",
                "ref_id": self.categories[0]["id"] if self.categories else None,
                "badge": "CHỦ ĐỀ",
                "meta": f"{len(self.categories)} chủ đề",
                "title": "Kiểm tra theo chuyên đề / chủ đề",
                "footer": "Chọn 1 chuyên đề chính trị",
                "bg": "#312E81",
                "hover": "#4338CA",
            },
        ]

        for idx, lesson in enumerate(self.lessons, start=1):
            bg, hover = TILE_COLORS[idx % len(TILE_COLORS)]
            q_cnt = lesson.get("question_count", 0)
            tiles_data.append(
                {
                    "kind": "lesson",
                    "ref_id": lesson["id"],
                    "badge": f"KIỂM TRA BÀI {idx}",
                    "meta": f"{q_cnt} câu hỏi",
                    "title": lesson["title"],
                    "footer": lesson.get("category_name", ""),
                    "bg": bg,
                    "hover": hover,
                }
            )

        cols = 3
        for c in range(cols):
            self.tiles_inner.columnconfigure(c, weight=1, uniform="exam_tile")

        for i, td in enumerate(tiles_data):
            card = self._make_tile(self.tiles_inner, td)
            card.grid(row=i // cols, column=i % cols, sticky="nsew", padx=8, pady=8)

    def _make_tile(self, parent: tk.Misc, td: Dict[str, Any]) -> tk.Frame:
        bg = td["bg"]
        hover_bg = td["hover"]
        card = tk.Frame(
            parent,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=16,
            pady=14,
            cursor="hand2",
            height=165,
        )
        card.pack_propagate(False)

        top_row = tk.Frame(card, bg=bg)
        top_row.pack(fill="x")
        badge_lbl = tk.Label(
            top_row,
            text=td["badge"],
            bg="#FFE999",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            padx=8,
            pady=2,
        )
        badge_lbl.pack(side="left")

        meta_lbl = tk.Label(
            top_row,
            text=td["meta"],
            bg=bg,
            fg="#FDE68A",
            font=("Segoe UI", 9, "bold"),
        )
        meta_lbl.pack(side="right")

        title_lbl = tk.Label(
            card,
            text=td["title"],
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
            text=td["footer"],
            bg=bg,
            fg="#E2E8F0",
            font=("Segoe UI", 8),
            anchor="w",
        )
        foot_lbl.pack(fill="x", side="bottom")

        def on_enter(_e: tk.Event) -> None:
            for w in (card, top_row, meta_lbl, title_lbl, foot_lbl):
                w.config(bg=hover_bg)
            card.config(highlightbackground="#FFFFFF")

        def on_leave(_e: tk.Event) -> None:
            for w in (card, top_row, meta_lbl, title_lbl, foot_lbl):
                w.config(bg=bg)
            card.config(highlightbackground="#F2C94C")

        for widget in (card, top_row, badge_lbl, meta_lbl, title_lbl, foot_lbl):
            widget.bind("<Enter>", on_enter)
            widget.bind("<Leave>", on_leave)
            widget.bind("<Button-1>", lambda _e, data=td: self._open_scope_setup(data))

        return card

    def _open_scope_setup(self, td: Dict[str, Any]) -> None:
        self.selected_scope_kind = td["kind"]
        self.selected_scope_id = td["ref_id"]
        self.selected_scope_label = td["title"]
        self._show_setup_view()

    # ==================== VIEW 2: EXAM SETUP ====================
    def _build_setup(self) -> None:
        card = tk.Frame(
            self.setup_frame,
            bg="white",
            padx=28,
            pady=24,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        card.pack(padx=40, pady=28, fill="x")

        self.setup_title_lbl = tk.Label(
            card,
            text="Thiết lập bài kiểm tra",
            bg="white",
            fg="#142018",
            font=("Segoe UI", 14, "bold"),
        )
        self.setup_title_lbl.grid(row=0, column=0, columnspan=2, sticky="w", pady=(0, 14))

        profile = self.db.get_learner_profile()
        default_name = "Học viên"
        default_unit = "Đơn vị"
        if profile:
            rank = profile.get("rank", "").strip()
            name = profile.get("full_name", "").strip()
            unit = profile.get("unit", "").strip()
            if name:
                default_name = f"{rank} {name}".strip()
            if unit:
                default_unit = unit

        tk.Label(card, text="Họ tên học viên:", bg="white").grid(row=1, column=0, sticky="w", pady=6)
        self.name_var = tk.StringVar(value=default_name)
        tk.Entry(card, textvariable=self.name_var, width=42).grid(row=1, column=1, sticky="w", pady=6)

        tk.Label(card, text="Đơn vị:", bg="white").grid(row=2, column=0, sticky="w", pady=6)
        self.unit_var = tk.StringVar(value=default_unit)
        tk.Entry(card, textvariable=self.unit_var, width=42).grid(row=2, column=1, sticky="w", pady=6)

        self.cat_label = tk.Label(card, text="Chọn Chủ đề:", bg="white")
        self.cat_combo = ttk.Combobox(card, state="readonly", width=44)
        self.cat_label.grid(row=3, column=0, sticky="w", pady=6)
        self.cat_combo.grid(row=3, column=1, sticky="w", pady=6)

        tk.Label(card, text="Số lượng câu hỏi:", bg="white").grid(row=4, column=0, sticky="w", pady=6)
        self.count_var = tk.IntVar(value=10)
        tk.Spinbox(card, from_=1, to=100, textvariable=self.count_var, width=12).grid(
            row=4, column=1, sticky="w", pady=6
        )

        tk.Label(card, text="Thời gian làm bài (phút):", bg="white").grid(row=5, column=0, sticky="w", pady=6)
        self.minutes_var = tk.IntVar(value=15)
        tk.Spinbox(card, from_=1, to=180, textvariable=self.minutes_var, width=12).grid(
            row=5, column=1, sticky="w", pady=6
        )

        self.shuffle_q_var = tk.BooleanVar(value=True)
        self.shuffle_a_var = tk.BooleanVar(value=True)
        tk.Checkbutton(card, text="Trộn thứ tự câu hỏi", variable=self.shuffle_q_var, bg="white").grid(
            row=6, column=1, sticky="w", pady=4
        )
        tk.Checkbutton(
            card, text="Trộn phương án trả lời (A, B, C, D)", variable=self.shuffle_a_var, bg="white"
        ).grid(row=7, column=1, sticky="w", pady=4)

        tk.Button(
            card,
            text="BẮT ĐẦU LÀM BÀI KIỂM TRA",
            command=self._start_exam,
            bg="#A81616",
            fg="white",
            font=("Segoe UI", 11, "bold"),
            bd=0,
            padx=22,
            pady=10,
            cursor="hand2",
        ).grid(row=8, column=1, sticky="w", pady=(16, 4))

    def _show_grid_view(self) -> None:
        self._view_mode = "grid"
        self.setup_frame.pack_forget()
        self.run_frame.pack_forget()
        self.back_btn.config(text="← Quay lại")
        self.header_lbl.config(text="2. KIỂM TRA THEO CÁC BÀI")
        self._populate_tiles()
        self.grid_frame.pack(fill="both", expand=True)

    def _show_setup_view(self) -> None:
        self._view_mode = "setup"
        self.grid_frame.pack_forget()
        self.run_frame.pack_forget()
        self.back_btn.config(text="← Danh sách bài kiểm tra")
        self.header_lbl.config(text=f"2. KIỂM TRA — {self.selected_scope_label}")
        self.setup_title_lbl.config(text=f"Thiết lập bài thi: {self.selected_scope_label}")

        if self.selected_scope_kind == "category":
            self.cat_combo["values"] = [c["name"] for c in self.categories]
            if self.categories:
                self.cat_combo.current(0)
            self.cat_label.grid()
            self.cat_combo.grid()
        else:
            self.cat_label.grid_remove()
            self.cat_combo.grid_remove()

        self.setup_frame.pack(fill="both", expand=True)

    def _start_exam(self) -> None:
        if self.selected_scope_kind == "lesson" and self.selected_scope_id is not None:
            pool = self.db.get_questions(lesson_id=self.selected_scope_id)
            self.exam_title = f"Kiểm tra: {self.selected_scope_label}"
        elif self.selected_scope_kind == "category":
            idx = max(0, self.cat_combo.current())
            if self.categories:
                cat = self.categories[idx]
                pool = self.db.get_questions(category_id=cat["id"])
                self.exam_title = f"Kiểm tra chủ đề: {cat['name']}"
            else:
                pool = []
        else:
            pool = self.db.get_questions()
            self.exam_title = "Kiểm tra tổng hợp các bài học"

        if not pool:
            messagebox.showwarning("Thông báo", "Chưa có câu hỏi trong phạm vi đã chọn.")
            return

        if self.shuffle_q_var.get():
            random.shuffle(pool)
        count = max(1, min(self.count_var.get(), len(pool)))
        chosen = pool[:count]

        self.exam_items = []
        for q in chosen:
            orig_labels = ["A", "B", "C", "D"]
            if self.shuffle_a_var.get():
                random.shuffle(orig_labels)
            display_map = {
                disp: {"orig": orig, "text": q["options"][orig]}
                for disp, orig in zip(["A", "B", "C", "D"], orig_labels)
            }
            self.exam_items.append({"question": q, "display_map": display_map})

        self.selected_answers.clear()
        self.current_idx = 0
        self.total_duration_minutes = max(1, self.minutes_var.get())
        self.remaining_seconds = self.total_duration_minutes * 60

        self._view_mode = "run"
        self.back_btn.config(text="← Hủy bài kiểm tra")
        self.setup_frame.pack_forget()
        self._build_run_ui()
        self.run_frame.pack(fill="both", expand=True)
        self._render_exam_question()
        self._tick()

    def _build_run_ui(self) -> None:
        for w in self.run_frame.winfo_children():
            w.destroy()

        top = tk.Frame(self.run_frame, bg="#132A1E", padx=20, pady=10)
        top.pack(fill="x")
        tk.Label(top, text=self.exam_title, bg="#132A1E", fg="white", font=("Segoe UI", 11, "bold")).pack(
            side="left"
        )

        tk.Button(
            top,
            text="NỘP BÀI",
            command=self._confirm_submit,
            bg="#D9B44A",
            fg="#132A1E",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=16,
            pady=6,
            cursor="hand2",
        ).pack(side="right")

        self.timer_lbl = tk.Label(
            top, text="00:00", bg="#132A1E", fg="#D9B44A", font=("Consolas", 14, "bold")
        )
        self.timer_lbl.pack(side="right", padx=18)

        card = tk.Frame(
            self.run_frame, bg="white", padx=24, pady=20, highlightbackground="#DDE2DC", highlightthickness=1
        )
        card.pack(fill="both", expand=True, padx=24, pady=18)

        self.run_counter = tk.Label(card, text="", bg="white", fg="#1B3B2B", font=("Consolas", 11, "bold"))
        self.run_counter.pack(anchor="w")

        self.run_q_text = tk.Label(
            card, text="", bg="white", fg="#142018", font=("Segoe UI", 12, "bold"), wraplength=900, justify="left"
        )
        self.run_q_text.pack(anchor="w", pady=(8, 14))

        self.run_opt_btns: Dict[str, tk.Button] = {}
        for lbl in ("A", "B", "C", "D"):
            btn = tk.Button(
                card,
                text="",
                anchor="w",
                justify="left",
                wraplength=860,
                bg="#F5F6F3",
                fg="#142018",
                font=("Segoe UI", 10),
                relief="solid",
                bd=1,
                padx=12,
                pady=10,
                cursor="hand2",
                command=lambda l=lbl: self._pick_exam_option(l),
            )
            btn.pack(fill="x", pady=4)
            self.run_opt_btns[lbl] = btn

        nav = tk.Frame(card, bg="white")
        nav.pack(fill="x", side="bottom", pady=(16, 0))
        self.run_prev = tk.Button(
            nav, text="← Câu trước", command=self._prev_exam_q, bg="#E7EDE9", bd=0, padx=14, pady=8
        )
        self.run_prev.pack(side="left")
        self.run_next = tk.Button(
            nav, text="Câu tiếp theo →", command=self._next_exam_q, bg="#1B3B2B", fg="white", bd=0, padx=16, pady=8
        )
        self.run_next.pack(side="right")

    def _render_exam_question(self) -> None:
        item = self.exam_items[self.current_idx]
        q = item["question"]
        self.run_counter.config(
            text=f"Câu {self.current_idx + 1}/{len(self.exam_items)} · Đã chọn {len(self.selected_answers)}/{len(self.exam_items)}"
        )
        self.run_q_text.config(text=q["content"])

        chosen_disp = self.selected_answers.get(q["id"])
        for lbl in ("A", "B", "C", "D"):
            btn = self.run_opt_btns[lbl]
            btn.config(text=f"{lbl}. {item['display_map'][lbl]['text']}")
            if chosen_disp == lbl:
                btn.config(bg="#1B3B2B", fg="white")
            else:
                btn.config(bg="#F5F6F3", fg="#142018")

        self.run_prev.config(state="normal" if self.current_idx > 0 else "disabled")
        self.run_next.config(state="normal" if self.current_idx < len(self.exam_items) - 1 else "disabled")

    def _pick_exam_option(self, disp_lbl: str) -> None:
        q_id = self.exam_items[self.current_idx]["question"]["id"]
        self.selected_answers[q_id] = disp_lbl
        self._render_exam_question()

    def _prev_exam_q(self) -> None:
        if self.current_idx > 0:
            self.current_idx -= 1
            self._render_exam_question()

    def _next_exam_q(self) -> None:
        if self.current_idx < len(self.exam_items) - 1:
            self.current_idx += 1
            self._render_exam_question()

    def _tick(self) -> None:
        mins, secs = divmod(max(0, self.remaining_seconds), 60)
        self.timer_lbl.config(text=f"{mins:02d}:{secs:02d}")
        if self.remaining_seconds <= 0:
            self._submit_exam(timed_out=True)
            return
        self.remaining_seconds -= 1
        self._timer_id = self.after(1000, self._tick)

    def _confirm_submit(self) -> None:
        answered = len(self.selected_answers)
        total = len(self.exam_items)
        msg = f"Bạn đã trả lời {answered}/{total} câu hỏi. Xác nhận nộp bài để chấm điểm và lưu kết quả?"
        if messagebox.askyesno("Xác nhận nộp bài", msg):
            self._submit_exam(timed_out=False)

    def _submit_exam(self, timed_out: bool) -> None:
        if self._timer_id is not None:
            self.after_cancel(self._timer_id)
            self._timer_id = None

        total_sec = self.total_duration_minutes * 60
        elapsed = total_sec if timed_out else max(1, total_sec - self.remaining_seconds)

        payload_items = []
        for item in self.exam_items:
            q = item["question"]
            disp = self.selected_answers.get(q["id"])
            orig_selected = item["display_map"][disp]["orig"] if disp else None
            payload_items.append(
                {
                    "question_id": q["id"],
                    "question_text": q["content"],
                    "selected_option": orig_selected,
                    "correct_option": q["correct_option"],
                    "options": q["options"],
                    "explanation": q["explanation"],
                }
            )

        result_id = self.db.save_exam_result(
            learner_name=self.name_var.get(),
            learner_unit=self.unit_var.get(),
            title=self.exam_title,
            mode="exam",
            duration_minutes=self.total_duration_minutes,
            elapsed_seconds=elapsed,
            timed_out=timed_out,
            items=payload_items,
        )
        self.on_finish(result_id)
