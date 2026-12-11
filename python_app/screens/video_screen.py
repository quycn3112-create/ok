import os
import subprocess
import sys
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk
from typing import Callable, Optional
from database import PoliticalDatabase
from emblem_canvas import resource_path

try:
    from PIL import Image, ImageTk
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

try:
    import cv2  # type: ignore
    HAS_CV2 = True
except ImportError:
    HAS_CV2 = False


TILE_COLORS = [
    ("#1E3A8A", "#1D4ED8"),
    ("#14532D", "#166534"),
    ("#991B1B", "#B91C1C"),
    ("#0F766E", "#0D9488"),
    ("#312E81", "#4338CA"),
    ("#92400E", "#B45309"),
]


class VideoScreen(tk.Frame):
    def __init__(
        self, master: tk.Misc, db: PoliticalDatabase, on_back: Callable[[], None]
    ) -> None:
        super().__init__(master, bg="#F5F6F3")
        self.db = db
        self.on_back = on_back
        self.videos = self.db.get_videos()
        self.selected_video: Optional[dict] = None
        self._cap = None
        self._playing = False
        self._after_id: Optional[str] = None
        self._frame_photo = None
        self._poster_raw = None

        poster_file = resource_path("assets/B_O_C_O_THAM_LU_N__1__d636f6c8.png")
        if HAS_PIL and poster_file.exists():
            self._poster_raw = Image.open(poster_file)

        self.grid_frame = tk.Frame(self, bg="#F5F6F3")
        self.player_frame = tk.Frame(self, bg="#F5F6F3")

        self._build_top_header()
        self._build_grid_view()
        self._build_player_view()
        self._show_grid_view()

    def destroy(self) -> None:
        self._stop_embedded()
        super().destroy()

    def _build_top_header(self) -> None:
        top = tk.Frame(self, bg="#1E3A8A", padx=20, pady=12)
        top.pack(fill="x")

        self.back_btn = tk.Button(
            top,
            text="← Quay lại",
            command=self._handle_back,
            bg="#172554",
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
            text="4. XEM VIDEO BỔ TRỢ",
            bg="#1E3A8A",
            fg="white",
            font=("Segoe UI", 13, "bold"),
        )
        self.header_lbl.pack(side="left", padx=16)

        tk.Button(
            top,
            text="+ Thêm video từ máy tính",
            command=self._add_video,
            bg="#991B1B",
            fg="#FFE999",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=12,
            pady=6,
            cursor="hand2",
        ).pack(side="right")

        tk.Frame(self, bg="#F2C94C", height=3).pack(fill="x")

    def _handle_back(self) -> None:
        if self.selected_video is not None:
            self._stop_embedded()
            self._show_grid_view()
        else:
            self.on_back()

    # ==================== VIEW 1: VIDEO TILES GRID ====================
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
            text="Chọn ô video bên dưới để xem video bài giảng chính trị offline hoặc thêm video mới từ máy tính",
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

    def _populate_video_tiles(self) -> None:
        for w in self.tiles_inner.winfo_children():
            w.destroy()

        self.videos = self.db.get_videos()
        if not self.videos:
            tk.Label(
                self.tiles_inner,
                text="Chưa có video nào. Nhấn '+ Thêm video từ máy tính' để thêm video.",
                bg="#F5F6F3",
                fg="#4B5B51",
                font=("Segoe UI", 11, "bold"),
                pady=40,
            ).pack(fill="x")
            return

        cols = 3
        for c in range(cols):
            self.tiles_inner.columnconfigure(c, weight=1, uniform="video_tile")

        for i, vid in enumerate(self.videos):
            bg, hover = TILE_COLORS[i % len(TILE_COLORS)]
            tile = self._make_video_tile(self.tiles_inner, vid, i + 1, bg, hover)
            tile.grid(row=i // cols, column=i % cols, sticky="nsew", padx=8, pady=8)

    def _make_video_tile(
        self, parent: tk.Misc, vid: dict, num: int, bg: str, hover_bg: str
    ) -> tk.Frame:
        card = tk.Frame(
            parent,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=16,
            pady=14,
            cursor="hand2",
            height=170,
        )
        card.pack_propagate(False)

        top_row = tk.Frame(card, bg=bg)
        top_row.pack(fill="x")
        badge_lbl = tk.Label(
            top_row,
            text=f"VIDEO {num}",
            bg="#FFE999",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            padx=8,
            pady=2,
        )
        badge_lbl.pack(side="left")

        status_lbl = tk.Label(
            top_row,
            text="🎬 Offline",
            bg=bg,
            fg="#FDE68A",
            font=("Segoe UI", 9, "bold"),
        )
        status_lbl.pack(side="right")

        title_lbl = tk.Label(
            card,
            text=vid["title"],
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
            text=vid.get("category_name", "Video bổ trợ"),
            bg=bg,
            fg="#E2E8F0",
            font=("Segoe UI", 8),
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
            widget.bind("<Button-1>", lambda _e, v=vid: self._open_video(v))

        return card

    # ==================== VIEW 2: FULL-WIDTH VIDEO PLAYER ====================
    def _build_player_view(self) -> None:
        container = tk.Frame(
            self.player_frame,
            bg="white",
            highlightbackground="#DDE2DC",
            highlightthickness=1,
            padx=22,
            pady=20,
        )
        container.pack(fill="both", expand=True, padx=24, pady=18)

        self.video_canvas = tk.Canvas(container, bg="#0F172A", height=380, highlightthickness=0)
        self.video_canvas.pack(fill="x")
        self.video_canvas.bind("<Configure>", lambda _e: self._draw_idle_poster())

        self.title_lbl = tk.Label(
            container, text="", bg="white", fg="#142018", font=("Segoe UI", 15, "bold"), anchor="w"
        )
        self.title_lbl.pack(fill="x", pady=(14, 4))

        self.cat_lbl = tk.Label(
            container, text="", bg="white", fg="#1E40AF", font=("Segoe UI", 10, "bold"), anchor="w"
        )
        self.cat_lbl.pack(fill="x")

        self.desc_lbl = tk.Label(
            container,
            text="",
            bg="white",
            fg="#4B5B51",
            font=("Segoe UI", 10),
            wraplength=900,
            justify="left",
            anchor="w",
        )
        self.desc_lbl.pack(fill="x", pady=(8, 16))

        btn_bar = tk.Frame(container, bg="white")
        btn_bar.pack(fill="x", side="bottom")

        self.play_ext_btn = tk.Button(
            btn_bar,
            text="▶  MỞ VIDEO TRÌNH PHÁT HỆ THỐNG (CÓ ÂM THANH)",
            command=self._open_system_player,
            bg="#1E40AF",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=18,
            pady=10,
            cursor="hand2",
        )
        self.play_ext_btn.pack(side="left")

        if HAS_CV2 and HAS_PIL:
            self.play_inline_btn = tk.Button(
                btn_bar,
                text="Phát xem trước tại đây",
                command=self._toggle_embedded,
                bg="#1B3B2B",
                fg="white",
                font=("Segoe UI", 10, "bold"),
                bd=0,
                padx=14,
                pady=10,
                cursor="hand2",
            )
            self.play_inline_btn.pack(side="left", padx=10)

        self.delete_btn = tk.Button(
            btn_bar,
            text="Xóa video",
            command=self._delete_selected,
            bg="#FEE2E2",
            fg="#B91C1C",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=12,
            pady=10,
            cursor="hand2",
        )
        self.delete_btn.pack(side="right")

    def _show_grid_view(self) -> None:
        self.selected_video = None
        self.player_frame.pack_forget()
        self.back_btn.config(text="← Quay lại")
        self.header_lbl.config(text="4. XEM VIDEO BỔ TRỢ")
        self._populate_video_tiles()
        self.grid_frame.pack(fill="both", expand=True)

    def _open_video(self, vid: dict) -> None:
        self._stop_embedded()
        self.selected_video = vid
        self.grid_frame.pack_forget()
        self.back_btn.config(text="← Danh sách video")
        self.header_lbl.config(text=f"4. XEM VIDEO — {vid['title']}")

        self.title_lbl.config(text=vid["title"])
        self.cat_lbl.config(text=f"Chủ đề: {vid['category_name']}")
        self.desc_lbl.config(text=vid["description"] or "Video phục vụ học tập chính trị offline.")
        self.delete_btn.config(state="normal" if vid["is_builtin"] == 0 else "disabled")
        self.player_frame.pack(fill="both", expand=True)
        self._draw_idle_poster()

    def _resolve_video_path(self, vid: dict) -> Path:
        raw = vid["file_path"]
        if vid["is_builtin"] == 1:
            return resource_path(raw)
        return Path(raw)

    def _draw_idle_poster(self) -> None:
        if self._playing or not self.winfo_exists():
            return
        self.video_canvas.delete("all")
        w = max(self.video_canvas.winfo_width(), 560)
        h = max(self.video_canvas.winfo_height(), 320)

        if self._poster_raw is not None:
            resized = self._poster_raw.resize((w, h), Image.Resampling.LANCZOS)
            self._frame_photo = ImageTk.PhotoImage(resized)
            self.video_canvas.create_image(0, 0, anchor="nw", image=self._frame_photo)
        else:
            self.video_canvas.create_rectangle(0, 0, w, h, fill="#132A1E", outline="")

        self.video_canvas.create_rectangle(
            w * 0.12, h * 0.25, w * 0.88, h * 0.75, fill="#1B3B2B", outline="#D9B44A", width=2
        )
        title = self.selected_video["title"] if self.selected_video else "Chưa chọn video"
        self.video_canvas.create_text(
            w / 2,
            h * 0.44,
            text=title,
            fill="white",
            font=("Segoe UI", 14, "bold"),
            width=w * 0.68,
            justify="center",
        )
        self.video_canvas.create_text(
            w / 2,
            h * 0.62,
            text="Nhấn nút 'MỞ VIDEO TRÌNH PHÁT HỆ THỐNG' bên dưới để phát toàn màn hình có âm thanh",
            fill="#D9B44A",
            font=("Segoe UI", 10, "bold"),
            width=w * 0.68,
            justify="center",
        )

    def _open_system_player(self) -> None:
        if not self.selected_video:
            return
        path = self._resolve_video_path(self.selected_video)
        if not path.exists():
            messagebox.showwarning(
                "Không tìm thấy tệp video",
                f"Tệp video không còn tồn tại tại:\n{path}",
            )
            return
        try:
            if sys.platform.startswith("win"):
                os.startfile(str(path))  # type: ignore[attr-defined]
            elif sys.platform == "darwin":
                subprocess.Popen(["open", str(path)])
            else:
                subprocess.Popen(["xdg-open", str(path)])
        except Exception as exc:
            messagebox.showerror("Lỗi phát video", f"Không thể mở trình phát hệ thống: {exc}")

    def _toggle_embedded(self) -> None:
        if not (HAS_CV2 and HAS_PIL) or not self.selected_video:
            return
        if self._playing:
            self._stop_embedded()
            return
        path = self._resolve_video_path(self.selected_video)
        if not path.exists():
            return
        self._cap = cv2.VideoCapture(str(path))
        if not self._cap.isOpened():
            self._cap = None
            return
        self._playing = True
        self._play_next_frame()

    def _play_next_frame(self) -> None:
        if not self._playing or self._cap is None:
            return
        ok, frame = self._cap.read()
        if not ok:
            self._stop_embedded()
            return
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        w = max(self.video_canvas.winfo_width(), 560)
        h = max(self.video_canvas.winfo_height(), 320)
        img = Image.fromarray(rgb).resize((w, h), Image.Resampling.BILINEAR)
        self._frame_photo = ImageTk.PhotoImage(img)
        self.video_canvas.delete("all")
        self.video_canvas.create_image(0, 0, anchor="nw", image=self._frame_photo)
        self._after_id = self.after(33, self._play_next_frame)

    def _stop_embedded(self) -> None:
        self._playing = False
        if self._after_id is not None:
            try:
                self.after_cancel(self._after_id)
            except Exception:
                pass
            self._after_id = None
        if self._cap is not None:
            try:
                self._cap.release()
            except Exception:
                pass
            self._cap = None
        if self.winfo_exists():
            self._draw_idle_poster()

    def _add_video(self) -> None:
        file_path = filedialog.askopenfilename(
            title="Chọn tệp video bài giảng (Offline)",
            filetypes=[
                ("Tệp Video", "*.mp4 *.avi *.mkv *.mov *.wmv *.webm"),
                ("Tất cả tệp", "*.*"),
            ],
        )
        if not file_path:
            return
        src = Path(file_path)
        new_id = self.db.add_local_video(
            title=src.stem,
            category_name="Video đơn vị bổ sung",
            description=f"Video được nạp offline từ tệp {src.name}.",
            source_file=src,
        )
        self.videos = self.db.get_videos()
        found = next((v for v in self.videos if v["id"] == new_id), None)
        messagebox.showinfo("Thành công", f"Đã lưu video '{src.name}' vào thư viện offline.")
        if found:
            self._open_video(found)
        else:
            self._show_grid_view()

    def _delete_selected(self) -> None:
        if not self.selected_video or self.selected_video["is_builtin"] == 1:
            return
        if not messagebox.askyesno(
            "Xác nhận xóa",
            f"Bạn có chắc chắn muốn xóa video '{self.selected_video['title']}' khỏi máy?",
        ):
            return
        self.db.delete_video(self.selected_video["id"])
        self._show_grid_view()
