import tkinter as tk
from typing import Callable
from database import PoliticalDatabase
from emblem_canvas import resource_path

try:
    from PIL import Image, ImageTk
    HAS_PIL = True
except ImportError:
    HAS_PIL = False


class MainMenuScreen(tk.Frame):
    def __init__(
        self,
        master: tk.Misc,
        db: PoliticalDatabase,
        on_open_practice: Callable[[], None],
        on_open_exam: Callable[[], None],
        on_open_songs: Callable[[], None],
        on_open_videos: Callable[[], None],
        on_open_results: Callable[[], None],
        on_open_editor: Callable[[], None],
        on_back_welcome: Callable[[], None],
    ) -> None:
        super().__init__(master, bg="#FCEAA6")
        self.db = db
        self.on_open_practice = on_open_practice
        self.on_open_exam = on_open_exam
        self.on_open_songs = on_open_songs
        self.on_open_videos = on_open_videos
        self.on_open_results = on_open_results
        self.on_open_editor = on_open_editor
        self.on_back_welcome = on_back_welcome

        self._raw_bg = None
        self._bg_photo = None
        bg_file = resource_path("assets/B_O_C_O_THAM_LU_N__1__d636f6c8.png")
        if HAS_PIL and bg_file.exists():
            self._raw_bg = Image.open(bg_file)

        self._build_ui()

    def _build_ui(self) -> None:
        # Rich crimson ceremonial top header bar with gold bottom border (no account/login bar)
        header = tk.Frame(self, bg="#8E0E0E", pady=12, padx=24)
        header.pack(fill="x")

        tk.Button(
            header,
            text="← Trang chủ",
            command=self.on_back_welcome,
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
        ).pack(side="left")

        tk.Label(
            header,
            text="PHẦN MỀM BỔ TRỢ HỌC TẬP CHÍNH TRỊ",
            bg="#8E0E0E",
            fg="#FFFDF2",
            font=("Segoe UI", 15, "bold"),
        ).pack(side="left", padx=20)

        tk.Frame(self, bg="#F2C94C", height=3).pack(fill="x")

        self.canvas = tk.Canvas(self, highlightthickness=0, bg="#FCEAA6")
        self.canvas.pack(fill="both", expand=True)

        self.tiles = [
            {
                "icon": "📖",
                "title": "1. ÔN TẬP",
                "bg": "#14532D",
                "hover_bg": "#166534",
                "command": self.on_open_practice,
            },
            {
                "icon": "📝",
                "title": "2. KIỂM TRA THEO CÁC BÀI",
                "bg": "#991B1B",
                "hover_bg": "#B91C1C",
                "command": self.on_open_exam,
            },
            {
                "icon": "🎵",
                "title": "3. HÁT CÙNG CHIẾN SĨ",
                "bg": "#0F766E",
                "hover_bg": "#0D9488",
                "command": self.on_open_songs,
            },
            {
                "icon": "🎬",
                "title": "4. XEM VIDEO BỔ TRỢ",
                "bg": "#1E3A8A",
                "hover_bg": "#1D4ED8",
                "command": self.on_open_videos,
            },
            {
                "icon": "💾",
                "title": "5. LƯU TRỮ KẾT QUẢ",
                "bg": "#92400E",
                "hover_bg": "#B45309",
                "command": self.on_open_results,
            },
            {
                "icon": "⚙️",
                "title": "6. CHỈNH SỬA",
                "bg": "#312E81",
                "hover_bg": "#4338CA",
                "command": self.on_open_editor,
            },
        ]

        self.canvas.bind("<Configure>", self._render_scene)

    def _render_scene(self, event: tk.Event) -> None:
        w = max(event.width, 760)
        h = max(event.height, 520)
        self.canvas.delete("all")

        if self._raw_bg is not None:
            resized = self._raw_bg.resize((w, h), Image.Resampling.LANCZOS)
            self._bg_photo = ImageTk.PhotoImage(resized)
            self.canvas.create_image(0, 0, anchor="nw", image=self._bg_photo)

        banner = tk.Label(
            self.canvas,
            text="BẢNG CHỨC NĂNG",
            bg="#991B1B",
            fg="#FFE999",
            font=("Segoe UI", 16, "bold"),
            padx=28,
            pady=8,
            bd=2,
            relief="ridge",
        )
        self.canvas.create_window(w / 2, 36, window=banner)

        gap = 22
        tile_h = max(165, min(200, int((h - 170 - gap) / 2)))
        tile_w = max(210, min(250, int((w - 140 - gap * 2) / 3)))

        total_w = tile_w * 3 + gap * 2
        total_h = tile_h * 2 + gap
        start_y = max(72, (h - total_h) / 2 - 6)
        start_x = (w - total_w) / 2

        positions = [
            (start_x + (tile_w + gap) * col, start_y + (tile_h + gap) * row)
            for row in range(2)
            for col in range(3)
        ]

        for idx, (tile, (tx, ty)) in enumerate(zip(self.tiles, positions)):
            self.after(
                idx * 60,
                lambda t=tile, x=tx, y=ty, tw=tile_w, th=tile_h: self._spawn_tile(t, x, y, tw, th),
            )

    def _spawn_tile(self, tile: dict, tx: float, ty: float, width: int, height: int) -> None:
        if not self.winfo_exists():
            return
        card = self._build_square_tile(tile, width)
        self.canvas.create_window(tx, ty, anchor="nw", width=width, height=height, window=card)

    def _build_square_tile(self, tile: dict, width: int) -> tk.Frame:
        bg = tile["bg"]
        hover_bg = tile["hover_bg"]
        card = tk.Frame(
            self.canvas,
            bg=bg,
            highlightbackground="#F2C94C",
            highlightthickness=2,
            padx=12,
            pady=12,
            cursor="hand2",
        )

        inner = tk.Frame(card, bg=bg)
        inner.place(relx=0.5, rely=0.5, anchor="center")

        icon_lbl = tk.Label(
            inner,
            text=tile["icon"],
            bg=bg,
            fg="#FFE999",
            font=("Segoe UI", 28),
        )
        icon_lbl.pack(pady=(0, 8))

        title_lbl = tk.Label(
            inner,
            text=tile["title"],
            bg=bg,
            fg="#FFFDF2",
            font=("Segoe UI", 13, "bold"),
            wraplength=max(160, width - 28),
            justify="center",
        )
        title_lbl.pack()

        def on_enter(_e: tk.Event) -> None:
            for w in (card, inner, icon_lbl, title_lbl):
                w.config(bg=hover_bg)
            card.config(highlightbackground="#FFFFFF")

        def on_leave(_e: tk.Event) -> None:
            for w in (card, inner, icon_lbl, title_lbl):
                w.config(bg=bg)
            card.config(highlightbackground="#F2C94C")

        for widget in (card, inner, icon_lbl, title_lbl):
            widget.bind("<Enter>", on_enter)
            widget.bind("<Leave>", on_leave)
            widget.bind("<Button-1>", lambda _e, cmd=tile["command"]: cmd())

        return card
