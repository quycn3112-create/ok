import os
import subprocess
import sys
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, simpledialog, ttk
from typing import Callable, Optional
from database import PoliticalDatabase
from emblem_canvas import resource_path


TILE_COLORS = [
    ("#0F766E", "#0D9488"),
    ("#14532D", "#166534"),
    ("#991B1B", "#B91C1C"),
    ("#1E3A8A", "#1D4ED8"),
    ("#92400E", "#B45309"),
    ("#312E81", "#4338CA"),
]

BUILTIN_KARAOKE_FILES = [
    ("tiến quân ca", "assets/audio/bai_1_tien_quan_ca_karaoke.mp4"),
    ("quốc tế ca", "assets/audio/bai_2_quoc_te_ca_karaoke.mp4"),
    ("chào mừng đảng", "assets/audio/bai_3_chao_mung_dang_csvn_karaoke.mp4"),
    ("hát mãi khúc quân hành", "assets/audio/bai_4_hat_mai_khuc_quan_hanh_karaoke.mp4"),
    ("vì nhân dân quên mình", "assets/audio/bai_5_vi_nhan_dan_quen_minh_karaoke.mp4"),
    ("bác đang cùng chúng cháu hành quân", "assets/audio/bai_6_bac_dang_cung_chung_chau_hanh_quan_karaoke.mp4"),
    ("tiến bước dưới quân kỳ", "assets/audio/bai_7_tien_buoc_duoi_quan_ky_karaoke.mp4"),
    ("như có bác hồ", "assets/audio/bai_8_nhu_co_bac_ho_trong_ngay_vui_dai_thang_karaoke.mp4"),
    ("tổ quốc trong tim", "assets/audio/bai_9_to_quoc_trong_tim_karaoke.mp4"),
    ("ước mơ chiến sĩ", "assets/audio/bai_10_uoc_mo_chien_si_karaoke.mp4"),
    ("trái tim chiến sĩ", "assets/audio/bai_11_trai_tim_chien_si_karaoke.mp4"),
    ("thanh niên làm theo lời bác", "assets/audio/bai_12_thanh_nien_lam_theo_loi_bac_karaoke.mp4"),
    ("đoàn ca", "assets/audio/bai_12_thanh_nien_lam_theo_loi_bac_karaoke.mp4"),
    ("cuộc đời vẫn đẹp sao", "assets/audio/bai_13_cuoc_doi_van_dep_sao_karaoke.mp4"),
    ("giải phóng điện biên", "assets/audio/bai_14_giai_phong_dien_bien_karaoke.mp4"),
    ("chiến thắng điện biên", "assets/audio/bai_14_giai_phong_dien_bien_karaoke.mp4"),
    ("ca ngợi hồ chủ tịch", "assets/audio/bai_15_ca_ngoi_ho_chu_tich_karaoke.mp4"),
]


class SongsScreen(tk.Frame):
    def __init__(
        self, master: tk.Misc, db: PoliticalDatabase, on_back: Callable[[], None]
    ) -> None:
        super().__init__(master, bg="#F5F6F3")
        self.db = db
        self.on_back = on_back
        self.songs = self.db.get_songs()
        self.selected_song: Optional[dict] = None
        self.font_size = 15

        self.grid_frame = tk.Frame(self, bg="#F5F6F3")
        self.player_frame = tk.Frame(self, bg="#F5F6F3")

        self._build_top_header()
        self._build_grid_view()
        self._build_player_view()
        self._show_grid_view()

    def _build_top_header(self) -> None:
        top = tk.Frame(self, bg="#0F766E", padx=20, pady=12)
        top.pack(fill="x")

        self.back_btn = tk.Button(
            top,
            text="← Quay lại",
            command=self._handle_back,
            bg="#115E59",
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
            text="3. HÁT CÙNG CHIẾN SĨ",
            bg="#0F766E",
            fg="white",
            font=("Segoe UI", 13, "bold"),
        )
        self.header_lbl.pack(side="left", padx=16)

        tk.Button(
            top,
            text="+ Thêm bài hát / nhạc MP3",
            command=self._add_song_dialog,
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
        if self.selected_song is not None:
            self._show_grid_view()
        else:
            self.on_back()

    # ==================== VIEW 1: SONG TILES GRID ====================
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
            text="Chọn ô bài hát bên dưới để phát nhạc đệm offline và xem lời hát cỡ chữ lớn",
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

    def _populate_song_tiles(self) -> None:
        for w in self.tiles_inner.winfo_children():
            w.destroy()

        self.songs = self.db.get_songs()
        if not self.songs:
            tk.Label(
                self.tiles_inner,
                text="Chưa có bài hát nào. Nhấn '+ Thêm bài hát / nhạc MP3' để thêm bài hát.",
                bg="#F5F6F3",
                fg="#4B5B51",
                font=("Segoe UI", 11, "bold"),
                pady=40,
            ).pack(fill="x")
            return

        cols = 3
        for c in range(cols):
            self.tiles_inner.columnconfigure(c, weight=1, uniform="song_tile")

        for i, song in enumerate(self.songs):
            bg, hover = TILE_COLORS[i % len(TILE_COLORS)]
            tile = self._make_song_tile(self.tiles_inner, song, i + 1, bg, hover)
            tile.grid(row=i // cols, column=i % cols, sticky="nsew", padx=8, pady=8)

    def _make_song_tile(
        self, parent: tk.Misc, song: dict, num: int, bg: str, hover_bg: str
    ) -> tk.Frame:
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
            text=f"BÀI HÁT {num}",
            bg="#FFE999",
            fg="#142018",
            font=("Segoe UI", 9, "bold"),
            padx=8,
            pady=2,
        )
        badge_lbl.pack(side="left")

        audio_path = self._resolve_audio_path(song, song_index=num - 1)
        has_audio = bool(audio_path and audio_path.exists())
        is_video = bool(
            has_audio and audio_path and audio_path.suffix.lower() in (".mp4", ".mkv", ".avi", ".mov", ".webm")
        )
        status_text = "🎬 Video Karaoke" if is_video else ("♫ Có nhạc đệm" if has_audio else "Lời bài hát")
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
            text=song["title"],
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
            text=f"{song.get('author') or 'Quân đội NDVN'}  ·  {song.get('category_name', '')}",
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
            widget.bind("<Button-1>", lambda _e, s=song, idx=num - 1: self._open_song(s, idx))

        return card

    # ==================== VIEW 2: FULL-WIDTH PLAYER & LYRICS ====================
    def _build_player_view(self) -> None:
        container = tk.Frame(
            self.player_frame,
            bg="white",
            highlightbackground="#DDE2DC",
            highlightthickness=1,
            padx=24,
            pady=20,
        )
        container.pack(fill="both", expand=True, padx=24, pady=18)

        head_card = tk.Frame(container, bg="#134E4A", padx=20, pady=16)
        head_card.pack(fill="x")

        self.cat_lbl = tk.Label(
            head_card, text="", bg="#134E4A", fg="#FDE68A", font=("Segoe UI", 9, "bold"), anchor="w"
        )
        self.cat_lbl.pack(fill="x")

        self.title_lbl = tk.Label(
            head_card, text="", bg="#134E4A", fg="#FFFDF2", font=("Segoe UI", 18, "bold"), anchor="w"
        )
        self.title_lbl.pack(fill="x", pady=(2, 2))

        self.author_lbl = tk.Label(
            head_card, text="", bg="#134E4A", fg="#CCFBF1", font=("Segoe UI", 10), anchor="w"
        )
        self.author_lbl.pack(fill="x")

        ctrl_bar = tk.Frame(container, bg="white", pady=12)
        ctrl_bar.pack(fill="x")

        self.play_btn = tk.Button(
            ctrl_bar,
            text="▶  PHÁT NHẠC ĐỆM OFFLINE",
            command=self._play_audio,
            bg="#0F766E",
            fg="white",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=18,
            pady=9,
            cursor="hand2",
        )
        self.play_btn.pack(side="left")

        self.font_plus_btn = tk.Button(
            ctrl_bar,
            text="A+",
            command=lambda: self._change_font(2),
            bg="#E7EDE9",
            fg="#142018",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=10,
            pady=6,
            cursor="hand2",
        )
        self.font_plus_btn.pack(side="right", padx=(4, 0))

        self.font_minus_btn = tk.Button(
            ctrl_bar,
            text="A-",
            command=lambda: self._change_font(-2),
            bg="#E7EDE9",
            fg="#142018",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=10,
            pady=6,
            cursor="hand2",
        )
        self.font_minus_btn.pack(side="right")

        self.delete_btn = tk.Button(
            ctrl_bar,
            text="Xóa bài hát",
            command=self._delete_selected,
            bg="#FEE2E2",
            fg="#B91C1C",
            font=("Segoe UI", 10, "bold"),
            bd=0,
            padx=12,
            pady=8,
            cursor="hand2",
        )
        self.delete_btn.pack(side="right", padx=12)

        self.video_stage_frame = tk.Frame(
            container,
            bg="#090D0B",
            highlightbackground="#D4A62A",
            highlightthickness=2,
            padx=28,
            pady=36,
        )
        tk.Label(
            self.video_stage_frame,
            text="🎬  VIDEO KARAOKE CÓ TIẾNG (OFFLINE)",
            bg="#090D0B",
            fg="#FDE68A",
            font=("Segoe UI", 12, "bold"),
        ).pack(pady=(12, 8))
        self.video_stage_title = tk.Label(
            self.video_stage_frame,
            text="",
            bg="#090D0B",
            fg="#FFFFFF",
            font=("Segoe UI", 20, "bold"),
            wraplength=760,
            justify="center",
        )
        self.video_stage_title.pack(pady=(0, 10))
        self.video_stage_hint = tk.Label(
            self.video_stage_frame,
            text="Video karaoke đang tự động mở bằng trình phát của máy tính có đầy đủ hình ảnh và âm thanh.\nNhấn nút bên dưới nếu muốn mở phát lại.",
            bg="#090D0B",
            fg="#CBD5E1",
            font=("Segoe UI", 10),
            justify="center",
        )
        self.video_stage_hint.pack(pady=(0, 22))
        tk.Button(
            self.video_stage_frame,
            text="▶   MỞ PHÁT VIDEO KARAOKE NGAY",
            command=self._play_audio,
            bg="#0F766E",
            fg="#FFE999",
            activebackground="#115E59",
            activeforeground="#FFFFFF",
            font=("Segoe UI", 12, "bold"),
            bd=0,
            padx=28,
            pady=14,
            cursor="hand2",
        ).pack(pady=(0, 12))

        self.lyrics_wrap = tk.Frame(
            container, bg="#FAFBFA", highlightbackground="#E7EDE9", highlightthickness=1
        )
        self.lyrics_wrap.pack(fill="both", expand=True, pady=(6, 0))

        scroll = ttk.Scrollbar(self.lyrics_wrap)
        scroll.pack(side="right", fill="y")

        self.lyrics_text = tk.Text(
            self.lyrics_wrap,
            wrap="word",
            bg="#FAFBFA",
            fg="#142018",
            font=("Segoe UI", self.font_size),
            padx=22,
            pady=18,
            bd=0,
            yscrollcommand=scroll.set,
            spacing2=8,
        )
        self.lyrics_text.pack(fill="both", expand=True)
        scroll.config(command=self.lyrics_text.yview)

    def _show_grid_view(self) -> None:
        self.selected_song = None
        self.player_frame.pack_forget()
        self.back_btn.config(text="← Quay lại")
        self.header_lbl.config(text="3. HÁT CÙNG CHIẾN SĨ")
        self._populate_song_tiles()
        self.grid_frame.pack(fill="both", expand=True)

    def _open_song(self, song: dict, song_index: Optional[int] = None) -> None:
        self.selected_song = song
        if song_index is None:
            song_index = next((idx for idx, s in enumerate(self.songs) if s["id"] == song["id"]), None)
        self.selected_song_index = song_index
        self.grid_frame.pack_forget()
        self.back_btn.config(text="← Danh sách bài hát")
        self.header_lbl.config(text=f"3. HÁT CÙNG CHIẾN SĨ — {song['title']}")

        self.cat_lbl.config(text=song["category_name"])
        self.title_lbl.config(text=song["title"])
        self.author_lbl.config(text=f"Nhạc & Lời: {song['author'] or 'Truyền thống Quân đội'}")

        audio_path = self._resolve_audio_path(song, song_index=song_index)
        has_media = bool(audio_path and audio_path.exists())
        is_video = bool(
            has_media and audio_path and audio_path.suffix.lower() in (".mp4", ".mkv", ".avi", ".mov", ".webm")
        )
        lyrics_clean = str(song.get("lyrics") or "").strip()

        if is_video:
            self.lyrics_wrap.pack_forget()
            self.font_plus_btn.pack_forget()
            self.font_minus_btn.pack_forget()
            self.video_stage_title.config(text=song["title"])
            self.video_stage_frame.pack(fill="both", expand=True, pady=(8, 0))
        elif not lyrics_clean:
            self.video_stage_frame.pack_forget()
            self.lyrics_wrap.pack_forget()
            self.font_plus_btn.pack_forget()
            self.font_minus_btn.pack_forget()
        else:
            self.video_stage_frame.pack_forget()
            self.lyrics_text.config(state="normal")
            self.lyrics_text.delete("1.0", "end")
            self.lyrics_text.insert("1.0", lyrics_clean)
            self.lyrics_text.config(state="disabled")
            self.font_plus_btn.pack(side="right", padx=(4, 0))
            self.font_minus_btn.pack(side="right")
            self.lyrics_wrap.pack(fill="both", expand=True, pady=(6, 0))

        self.play_btn.config(
            text="▶  PHÁT VIDEO KARAOKE CÓ TIẾNG" if is_video else "▶  PHÁT NHẠC ĐỆM OFFLINE",
            state="normal" if has_media else "disabled",
        )
        self.delete_btn.config(state="normal" if song.get("is_builtin", 0) == 0 else "disabled")
        self.player_frame.pack(fill="both", expand=True)
        if is_video and has_media:
            self.after(100, self._play_audio)

    def _resolve_audio_path(self, song: dict, song_index: Optional[int] = None) -> Optional[Path]:
        if song.get("is_builtin") == 1:
            title_lower = str(song.get("title") or "").lower()
            for keyword, rel_path in BUILTIN_KARAOKE_FILES:
                if keyword in title_lower or (keyword == "tiến quân ca" and "quốc ca" in title_lower):
                    candidate = resource_path(rel_path)
                    if candidate.exists():
                        return candidate
            if song_index is not None and 0 <= song_index < len(BUILTIN_KARAOKE_FILES):
                candidate = resource_path(BUILTIN_KARAOKE_FILES[song_index][1])
                if candidate.exists():
                    return candidate
        raw = str(song.get("file_path") or "").strip()
        if not raw:
            return None
        if song.get("is_builtin") == 1:
            return resource_path(raw)
        return Path(raw)

    def _change_font(self, delta: int) -> None:
        self.font_size = max(11, min(26, self.font_size + delta))
        self.lyrics_text.config(font=("Segoe UI", self.font_size))

    def _play_audio(self) -> None:
        if not self.selected_song:
            return
        idx = getattr(self, "selected_song_index", None)
        path = self._resolve_audio_path(self.selected_song, song_index=idx)
        if not path or not path.exists():
            messagebox.showinfo("Thông báo", "Bài hát này hiện chỉ có lời văn bản, chưa gắn tệp âm thanh.")
            return
        resolved = str(path.resolve())
        try:
            if sys.platform.startswith("win"):
                os.startfile(resolved)  # type: ignore[attr-defined]
            elif sys.platform == "darwin":
                subprocess.Popen(["open", resolved])
            else:
                subprocess.Popen(["xdg-open", resolved])
        except Exception as exc:
            messagebox.showerror("Lỗi phát nhạc", f"Không thể mở tệp âm thanh: {exc}")

    def _add_song_dialog(self) -> None:
        title = simpledialog.askstring("Thêm bài hát", "Nhập tên bài hát:", parent=self)
        if not title or not title.strip():
            return
        author = simpledialog.askstring("Tác giả", "Tên nhạc sĩ / Tác giả (tùy chọn):", parent=self) or ""
        audio_path = filedialog.askopenfilename(
            title="Chọn tệp nhạc MP3/WAV hoặc Video Karaoke MP4 (hoặc Cancel nếu chỉ lưu lời)",
            filetypes=[
                ("Âm thanh / Video Karaoke", "*.mp3 *.wav *.ogg *.m4a *.mp4 *.webm *.mkv"),
                ("Tất cả tệp", "*.*"),
            ],
        )
        src = Path(audio_path) if audio_path else None
        new_id = self.db.add_song(
            title=title.strip(),
            author=author.strip(),
            category_name="Bài hát đơn vị",
            lyrics="(Bạn có thể cập nhật đầy đủ lời bài hát trong mục 6. Chỉnh sửa)",
            source_file=src,
        )
        self.songs = self.db.get_songs()
        found = next((s for s in self.songs if s["id"] == new_id), None)
        messagebox.showinfo("Thành công", f"Đã lưu bài hát '{title.strip()}' vào kho offline.")
        if found:
            self._open_song(found)
        else:
            self._show_grid_view()

    def _delete_selected(self) -> None:
        if not self.selected_song or self.selected_song.get("is_builtin", 0) == 1:
            return
        if not messagebox.askyesno(
            "Xác nhận xóa",
            f"Bạn có chắc chắn muốn xóa bài hát '{self.selected_song['title']}'?",
        ):
            return
        self.db.delete_song(self.selected_song["id"])
        self._show_grid_view()
