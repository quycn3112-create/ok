import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk
from typing import Callable, Optional
from database import PoliticalDatabase


class ResultsScreen(tk.Frame):
    def __init__(
        self,
        master: tk.Misc,
        db: PoliticalDatabase,
        on_back: Callable[[], None],
        initial_result_id: Optional[int] = None,
    ) -> None:
        super().__init__(master, bg="#F5F6F3")
        self.db = db
        self.on_back = on_back
        self.selected_result: Optional[dict] = None

        self.grid_frame = tk.Frame(self, bg="#F5F6F3")
        self.detail_frame = tk.Frame(self, bg="#F5F6F3")

        self._build_header()
        self._build_grid_view()
        self._build_detail_view()

        if initial_result_id is not None:
            results = self.db.get_exam_results()
            match = next((r for r in results if r["id"] == initial_result_id), None)
            if match:
                self._open_result(match)
            else:
                self._show_grid_view()
        else:
            self._show_grid_view()

    def _build_header(self) -> None:
        header = tk.Frame(self, bg="#92400E", pady=12, padx=20)
        header.pack(fill="x")
        self.back_btn = tk.Button(
            header,
            text="← Quay lại",
            command=self._handle_back,
            bg="#78350F",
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
            text="5. LƯU TRỮ KẾT QUẢ",
            bg="#92400E",
            fg="#FFFDF2",
            font=("Segoe UI", 13, "bold"),
        )
        self.header_lbl.pack(side="left", padx=16)

        tk.Frame(self, bg="#F2C94C", height=3).pack(fill="x")

    def _handle_back(self) -> None:
        if self.selected_result is not None:
            self._show_grid_view()
        else:
            self.on_back()

    # ==================== VIEW 1: SAVED RESULT TILES GRID ====================
    def _build_grid_view(self) -> None:
        tools = tk.Frame(
            self.grid_frame,
            bg="white",
            padx=18,
            pady=10,
            highlightbackground="#DDE2DC",
            highlightthickness=1,
        )
        tools.pack(fill="x", padx=20, pady=(14, 10))

        self.stats_lbl = tk.Label(
            tools, text="", bg="white", fg="#142018", font=("Segoe UI", 10, "bold")
        )
        self.stats_lbl.pack(side="left")

        tk.Button(
            tools,
            text="Sao lưu SQLite (.db)",
            command=self._backup_db,
            bg="#1B3B2B",
            fg="white",
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        ).pack(side="right", padx=4)
        tk.Button(
            tools,
            text="Xuất kết quả CSV",
            command=self._export_csv,
            bg="#E7EDE9",
            fg="#142018",
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        ).pack(side="right", padx=4)
        tk.Button(
            tools,
            text="Xuất kết quả JSON",
            command=self._export_json,
            bg="#E7EDE9",
            fg="#142018",
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        ).pack(side="right", padx=4)
        tk.Button(
            tools,
            text="Nhập câu hỏi JSON",
            command=self._import_json,
            bg="#FAF3DC",
            fg="#9A7210",
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        ).pack(side="right", padx=4)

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

    def _populate_result_tiles(self) -> None:
        for w in self.tiles_inner.winfo_children():
            w.destroy()

        counts = self.db.get_summary_counts()
        self.stats_lbl.config(
            text=f"Tổng lượt thi: {counts['exams']}  ·  Điểm TB: {counts['avg_score']}/100  ·  Cao nhất: {counts['max_score']}/100"
        )

        results = self.db.get_exam_results()
        if not results:
            tk.Label(
                self.tiles_inner,
                text="Chưa có kết quả bài kiểm tra nào được lưu.",
                bg="#F5F6F3",
                fg="#4B5B51",
                font=("Segoe UI", 11, "bold"),
                pady=40,
            ).pack(fill="x")
            return

        cols = 3
        for c in range(cols):
            self.tiles_inner.columnconfigure(c, weight=1, uniform="res_tile")

        for i, res in enumerate(results):
            tile = self._make_result_tile(self.tiles_inner, res)
            tile.grid(row=i // cols, column=i % cols, sticky="nsew", padx=8, pady=8)

    def _make_result_tile(self, parent: tk.Misc, r: dict) -> tk.Frame:
        passed = r["score_100"] >= 50
        bg = "#14532D" if passed else "#92400E"
        hover_bg = "#166534" if passed else "#B45309"

        card = tk.Frame(
            parent,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=16,
            pady=14,
            cursor="hand2",
            height=175,
        )
        card.pack_propagate(False)

        top_row = tk.Frame(card, bg=bg)
        top_row.pack(fill="x")
        badge_lbl = tk.Label(
            top_row,
            text=f"{r['score_100']}/100 ĐIỂM",
            bg="#FFE999",
            fg="#142018",
            font=("Consolas", 10, "bold"),
            padx=8,
            pady=2,
        )
        badge_lbl.pack(side="left")

        status_lbl = tk.Label(
            top_row,
            text="Đạt yêu cầu" if passed else "Chưa đạt",
            bg=bg,
            fg="#FFFDF2",
            font=("Segoe UI", 9, "bold"),
        )
        status_lbl.pack(side="right")

        title_lbl = tk.Label(
            card,
            text=r["exam_title"],
            bg=bg,
            fg="#FFFDF2",
            font=("Segoe UI", 11, "bold"),
            wraplength=280,
            justify="left",
            anchor="nw",
        )
        title_lbl.pack(fill="both", expand=True, pady=(10, 4))

        meta_lbl = tk.Label(
            card,
            text=f"{r['learner_name']} ({r['learner_unit']})\n{r['submitted_at']} · Đúng {r['correct_count']}/{r['total_questions']}",
            bg=bg,
            fg="#E2E8F0",
            font=("Segoe UI", 8),
            justify="left",
            anchor="w",
        )
        meta_lbl.pack(fill="x", side="bottom")

        def on_enter(_e: tk.Event) -> None:
            for w in (card, top_row, status_lbl, title_lbl, meta_lbl):
                w.config(bg=hover_bg)
            card.config(highlightbackground="#FFFFFF")

        def on_leave(_e: tk.Event) -> None:
            for w in (card, top_row, status_lbl, title_lbl, meta_lbl):
                w.config(bg=bg)
            card.config(highlightbackground="#F2C94C")

        for widget in (card, top_row, badge_lbl, status_lbl, title_lbl, meta_lbl):
            widget.bind("<Enter>", on_enter)
            widget.bind("<Leave>", on_leave)
            widget.bind("<Button-1>", lambda _e, res=r: self._open_result(res))

        return card

    # ==================== VIEW 2: FULL-WIDTH RESULT DETAILS ====================
    def _build_detail_view(self) -> None:
        container = tk.Frame(
            self.detail_frame,
            bg="white",
            highlightbackground="#DDE2DC",
            highlightthickness=1,
            padx=22,
            pady=18,
        )
        container.pack(fill="both", expand=True, padx=24, pady=18)

        self.summary_card = tk.Frame(container, bg="#F5F6F3", padx=18, pady=14)
        self.summary_card.pack(fill="x", pady=(0, 12))

        self.detail_title_lbl = tk.Label(
            self.summary_card, text="", bg="#F5F6F3", fg="#142018", font=("Segoe UI", 14, "bold"), anchor="w"
        )
        self.detail_title_lbl.pack(fill="x")

        self.detail_meta_lbl = tk.Label(
            self.summary_card, text="", bg="#F5F6F3", fg="#4B5B51", font=("Segoe UI", 10), anchor="w"
        )
        self.detail_meta_lbl.pack(fill="x", pady=(4, 0))

        wrap = tk.Frame(container, bg="white", highlightbackground="#E7EDE9", highlightthickness=1)
        wrap.pack(fill="both", expand=True)

        scroll = ttk.Scrollbar(wrap)
        scroll.pack(side="right", fill="y")

        self.detail_text = tk.Text(
            wrap,
            wrap="word",
            bg="white",
            fg="#142018",
            font=("Segoe UI", 10),
            padx=16,
            pady=14,
            bd=0,
            yscrollcommand=scroll.set,
            spacing2=4,
        )
        self.detail_text.pack(fill="both", expand=True)
        scroll.config(command=self.detail_text.yview)

    def _show_grid_view(self) -> None:
        self.selected_result = None
        self.detail_frame.pack_forget()
        self.back_btn.config(text="← Quay lại")
        self.header_lbl.config(text="5. LƯU TRỮ KẾT QUẢ")
        self._populate_result_tiles()
        self.grid_frame.pack(fill="both", expand=True)

    def _open_result(self, r: dict) -> None:
        self.selected_result = r
        self.grid_frame.pack_forget()
        self.back_btn.config(text="← Danh sách kết quả")
        self.header_lbl.config(text=f"CHI TIẾT ĐIỂM — {r['exam_title']}")

        self.detail_title_lbl.config(
            text=f"{r['exam_title']}  —  Điểm: {r['score_100']}/100 ({'Đạt' if r['score_100'] >= 50 else 'Chưa đạt'})"
        )
        self.detail_meta_lbl.config(
            text=f"Học viên: {r['learner_name']} · Đơn vị: {r['learner_unit']} · Đúng: {r['correct_count']}/{r['total_questions']} · Thời gian: {r['submitted_at']}"
        )

        details = self.db.get_exam_result_details(r["id"])
        self.detail_text.config(state="normal")
        self.detail_text.delete("1.0", "end")
        if not details:
            self.detail_text.insert("1.0", "Không có chi tiết câu trả lời.")
        else:
            for idx, d in enumerate(details, start=1):
                status = "ĐÚNG" if d["is_correct"] else "SAI"
                chosen = d["selected_option"] or "Chưa chọn"
                self.detail_text.insert(
                    "end",
                    f"Câu {idx} [{status}]: {d['question_text']}\n"
                    f"  • Bạn chọn: {chosen}  |  Đáp án đúng: {d['correct_option']} ({d['options'][d['correct_option']]})\n"
                    f"  • Giải thích: {d['explanation']}\n\n",
                )
        self.detail_text.config(state="disabled")
        self.detail_frame.pack(fill="both", expand=True)

    def _export_csv(self) -> None:
        path = filedialog.asksaveasfilename(defaultextension=".csv", filetypes=[("CSV", "*.csv")])
        if path:
            self.db.export_results_csv(Path(path))
            messagebox.showinfo("Thành công", f"Đã lưu báo cáo CSV tại:\n{path}")

    def _export_json(self) -> None:
        path = filedialog.asksaveasfilename(defaultextension=".json", filetypes=[("JSON", "*.json")])
        if path:
            self.db.export_results_json(Path(path))
            messagebox.showinfo("Thành công", f"Đã lưu kết quả JSON tại:\n{path}")

    def _backup_db(self) -> None:
        path = filedialog.asksaveasfilename(defaultextension=".db", filetypes=[("SQLite DB", "*.db")])
        if path:
            self.db.backup_database(Path(path))
            messagebox.showinfo("Thành công", f"Đã sao lưu cơ sở dữ liệu SQLite tại:\n{path}")

    def _import_json(self) -> None:
        path = filedialog.askopenfilename(filetypes=[("JSON", "*.json")])
        if path:
            try:
                cnt = self.db.import_questions_json(Path(path))
                messagebox.showinfo("Thành công", f"Đã nhập {cnt} câu hỏi vào ngân hàng SQLite.")
            except Exception as exc:
                messagebox.showerror("Lỗi nhập dữ liệu", str(exc))
