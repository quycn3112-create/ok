import tkinter as tk
from tkinter import messagebox
from typing import Callable, Optional
from database import PoliticalDatabase
from emblem_canvas import resource_path

try:
    from PIL import Image, ImageTk
    HAS_PIL = True
except ImportError:
    HAS_PIL = False


class WelcomeScreen(tk.Frame):
    def __init__(
        self,
        master: tk.Misc,
        db: Optional[PoliticalDatabase] = None,
        on_enter: Callable[[], None] = lambda: None,
    ) -> None:
        super().__init__(master, bg="#FDF8E4")
        self.db = db
        self.on_enter = on_enter
        self._bg_photo = None
        self._left_logo_photo = None
        self._right_logo_photo = None
        self._raw_bg = None
        self._raw_left = None
        self._raw_right = None
        self._plaque_win_id: Optional[int] = None
        self._info_win_id: Optional[int] = None
        self._show_info_form = False

        profile = self.db.get_learner_profile() if self.db else None
        self.full_name_var = tk.StringVar(value=profile["full_name"] if profile else "")
        self.rank_var = tk.StringVar(value=profile["rank"] if profile else "")
        self.position_var = tk.StringVar(value=profile["position"] if profile else "")
        self.unit_var = tk.StringVar(value=profile["unit"] if profile else "")

        bg_file = resource_path("assets/image_af25d5d9.png")
        if HAS_PIL and bg_file.exists():
            self._raw_bg = Image.open(bg_file)

        left_file = resource_path("assets/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png")
        if HAS_PIL and left_file.exists():
            self._raw_left = Image.open(left_file)

        right_file = resource_path("assets/image_32338283.png")
        if HAS_PIL and right_file.exists():
            self._raw_right = Image.open(right_file)

        self.canvas = tk.Canvas(self, highlightthickness=0, bg="#FDF8E4")
        self.canvas.pack(fill="both", expand=True)
        self.canvas.bind("<Configure>", self._render)

    def _fit_in_square(self, img: "Image.Image", box_size: int) -> "Image.Image":
        scale = min(box_size / max(1, img.width), box_size / max(1, img.height))
        new_w = max(1, int(img.width * scale))
        new_h = max(1, int(img.height * scale))
        return img.resize((new_w, new_h), Image.Resampling.LANCZOS)

    def _open_info_panel(self) -> None:
        self._show_info_form = True
        self._draw_center_overlay()

    def _close_info_panel(self) -> None:
        self._show_info_form = False
        self._draw_center_overlay()

    def _submit_and_enter(self) -> None:
        full_name = self.full_name_var.get().strip()
        rank = self.rank_var.get().strip()
        position = self.position_var.get().strip()
        unit = self.unit_var.get().strip()

        if not (full_name and rank and position and unit):
            messagebox.showwarning(
                "Thiếu thông tin",
                "Vui lòng nhập đầy đủ Họ và tên, Cấp bậc, Chức vụ và Đơn vị trước khi vào phần mềm.",
            )
            return

        if self.db is not None:
            self.db.save_learner_profile(full_name, rank, position, unit)
        self.on_enter()

    def _render(self, event: tk.Event) -> None:
        w = max(event.width, 640)
        h = max(event.height, 480)
        self._last_w = w
        self._last_h = h
        self.canvas.delete("all")

        if self._raw_bg is not None:
            resized = self._raw_bg.resize((w, h), Image.Resampling.LANCZOS)
            self._bg_photo = ImageTk.PhotoImage(resized)
            self.canvas.create_image(0, 0, anchor="nw", image=self._bg_photo)
        else:
            self.canvas.create_rectangle(0, h - 90, w, h, fill="#B91C1C", outline="")

        logo_box = int(min(196, max(118, h * 0.25)))
        pad_x = max(44, int(w * 0.055))
        pad_y = max(26, int(h * 0.04))

        if self._raw_left is not None:
            self._left_logo_photo = ImageTk.PhotoImage(self._fit_in_square(self._raw_left, logo_box))
            self.canvas.create_image(
                pad_x + logo_box / 2, pad_y + logo_box / 2, anchor="center", image=self._left_logo_photo
            )

        if self._raw_right is not None:
            self._right_logo_photo = ImageTk.PhotoImage(self._fit_in_square(self._raw_right, logo_box))
            self.canvas.create_image(
                w - pad_x - logo_box / 2, pad_y + logo_box / 2, anchor="center", image=self._right_logo_photo
            )

        self._draw_center_overlay()

    def _draw_center_overlay(self) -> None:
        w = getattr(self, "_last_w", max(self.winfo_width(), 640))
        h = getattr(self, "_last_h", max(self.winfo_height(), 480))
        cx = w / 2

        if self._plaque_win_id is not None:
            try:
                self.canvas.delete(self._plaque_win_id)
            except tk.TclError:
                pass
            self._plaque_win_id = None

        if self._info_win_id is not None:
            try:
                self.canvas.delete(self._info_win_id)
            except tk.TclError:
                pass
            self._info_win_id = None

        if not self._show_info_form:
            outer_frame = tk.Frame(self.canvas, bg="#F2C94C", padx=4, pady=4)
            plaque_btn = tk.Button(
                outer_frame,
                text="PHẦN MỀM\nBỔ TRỢ HỌC TẬP CHÍNH TRỊ",
                command=self._open_info_panel,
                bg="#991B1B",
                fg="#FFFDF2",
                activebackground="#7F1D1D",
                activeforeground="#FFFFFF",
                font=("Segoe UI", 28, "bold"),
                padx=52,
                pady=24,
                bd=2,
                relief="ridge",
                highlightbackground="#FDE68A",
                highlightthickness=2,
                justify="center",
                cursor="hand2",
            )
            plaque_btn.pack()
            plaque_btn.bind("<Enter>", lambda _e: plaque_btn.config(bg="#B91C1C", fg="#FFE999"))
            plaque_btn.bind("<Leave>", lambda _e: plaque_btn.config(bg="#991B1B", fg="#FFFDF2"))

            target_y = h * 0.52
            start_y = target_y + 24
            self._plaque_win_id = self.canvas.create_window(cx, start_y, window=outer_frame)
            self._animate_plaque(cx, start_y, target_y, step=0)
            return

        # Revealed Modal Card: NHẬP THÔNG TIN CỦA BẠN
        info_outer = tk.Frame(
            self.canvas,
            bg="white",
            highlightbackground="#F2C94C",
            highlightthickness=3,
        )

        hdr = tk.Frame(info_outer, bg="#8E0E0E", padx=18, pady=12)
        hdr.pack(fill="x")
        tk.Label(
            hdr,
            text="NHẬP THÔNG TIN CỦA BẠN",
            bg="#8E0E0E",
            fg="#FFE999",
            font=("Segoe UI", 13, "bold"),
        ).pack(side="left")
        tk.Button(
            hdr,
            text="✕",
            command=self._close_info_panel,
            bg="#8E0E0E",
            fg="#FFE999",
            activebackground="#6D0A0A",
            activeforeground="white",
            font=("Segoe UI", 12, "bold"),
            bd=0,
            cursor="hand2",
        ).pack(side="right")

        tk.Frame(info_outer, bg="#F2C94C", height=2).pack(fill="x")

        body = tk.Frame(info_outer, bg="white", padx=24, pady=20)
        body.pack(fill="both", expand=True)

        fields = [
            ("Họ và tên *:", self.full_name_var, 0, 0),
            ("Cấp bậc *:", self.rank_var, 0, 2),
            ("Chức vụ *:", self.position_var, 1, 0),
            ("Đơn vị *:", self.unit_var, 1, 2),
        ]
        for label_text, var, row_idx, col_idx in fields:
            tk.Label(
                body,
                text=label_text,
                bg="white",
                fg="#142018",
                font=("Segoe UI", 10, "bold"),
                anchor="w",
            ).grid(row=row_idx, column=col_idx, sticky="w", padx=(0, 8), pady=8)
            entry = tk.Entry(
                body,
                textvariable=var,
                font=("Segoe UI", 10),
                width=24,
                relief="solid",
                bd=1,
            )
            entry.grid(row=row_idx, column=col_idx + 1, sticky="ew", padx=(0, 14), pady=8)
            if row_idx == 0 and col_idx == 0:
                entry.focus_set()

        btn_row = tk.Frame(body, bg="white")
        btn_row.grid(row=2, column=0, columnspan=4, sticky="e", pady=(14, 0))

        tk.Button(
            btn_row,
            text="Quay lại",
            command=self._close_info_panel,
            bg="#E7EDE9",
            fg="#334139",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=16,
            pady=9,
            cursor="hand2",
        ).pack(side="left", padx=(0, 10))

        tk.Button(
            btn_row,
            text="Xác nhận & Vào bảng chức năng  →",
            command=self._submit_and_enter,
            bg="#991B1B",
            fg="#FFE999",
            activebackground="#7F1D1D",
            activeforeground="white",
            font=("Segoe UI", 11, "bold"),
            bd=1,
            relief="ridge",
            padx=20,
            pady=9,
            cursor="hand2",
        ).pack(side="left")

        self._info_win_id = self.canvas.create_window(cx, h * 0.54, window=info_outer)

    def _animate_plaque(self, cx: float, start_y: float, target_y: float, step: int) -> None:
        if not self.winfo_exists() or self._plaque_win_id is None:
            return
        total_steps = 10
        if step <= total_steps:
            t = step / total_steps
            eased = 1 - (1 - t) ** 2
            cur_y = start_y + (target_y - start_y) * eased
            try:
                self.canvas.coords(self._plaque_win_id, cx, cur_y)
            except tk.TclError:
                return
            self.after(20, lambda: self._animate_plaque(cx, start_y, target_y, step + 1))
