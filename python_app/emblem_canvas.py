import math
import sys
import tkinter as tk
from pathlib import Path


def resource_path(relative_path: str) -> Path:
    """Resolve asset paths in dev mode, PyInstaller --onefile, and --onedir bundles."""
    candidates = []
    if getattr(sys, "_MEIPASS", None):
        candidates.append(Path(sys._MEIPASS) / relative_path)
    if getattr(sys, "frozen", False):
        exe_dir = Path(sys.executable).resolve().parent
        candidates.append(exe_dir / relative_path)
        candidates.append(exe_dir / "_internal" / relative_path)
    candidates.append(Path(__file__).resolve().parent / relative_path)
    for candidate in candidates:
        if candidate.exists():
            return candidate
    return candidates[0]


def draw_national_emblem(canvas: tk.Canvas, cx: float, cy: float, size: float = 150) -> None:
    """Draw Quốc huy nước Cộng hòa Xã hội Chủ nghĩa Việt Nam onto a Tkinter Canvas."""
    scale = size / 200.0

    def pt(x: float, y: float):
        return (cx + (x - 100) * scale, cy + (y - 96) * scale)

    # Outer gold ring
    r_outer = 88 * scale
    canvas.create_oval(
        cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer,
        outline="#C98A0E", width=max(2, int(2.5 * scale)), fill="#FFF8DC",
    )

    # Crimson circular shield
    r_shield = 64 * scale
    canvas.create_oval(
        cx - r_shield, cy - r_shield, cx + r_shield, cy + r_shield,
        fill="#C81010", outline="#E5A91A", width=max(2, int(3 * scale)),
    )

    # Symmetrical golden rice grains around the shield
    for i in range(16):
        t = i / 15.0
        angle_deg = 128 + t * 108
        rad = math.radians(angle_deg)
        r_grain = 78 * scale
        for offset in (-5 * scale, 5 * scale):
            gx = cx + math.cos(rad) * (r_grain + offset)
            gy = cy + math.sin(rad) * (r_grain + offset)
            gr = 4.2 * scale
            canvas.create_oval(
                gx - gr, gy - gr * 1.4, gx + gr, gy + gr * 1.4,
                fill="#E5A91A", outline="#8C5D05", width=1,
            )

            right_rad = math.radians(180 - angle_deg)
            rx = cx + math.cos(right_rad) * (r_grain + offset)
            ry = cy + math.sin(right_rad) * (r_grain + offset)
            canvas.create_oval(
                rx - gr, ry - gr * 1.4, rx + gr, ry + gr * 1.4,
                fill="#E5A91A", outline="#8C5D05", width=1,
            )

    # Five-pointed golden star in the center
    star_points = []
    r_star_out = 46 * scale
    r_star_in = 18 * scale
    for k in range(10):
        ang = math.radians(-90 + k * 36)
        rad_len = r_star_out if k % 2 == 0 else r_star_in
        star_points.extend([cx + math.cos(ang) * rad_len, cy + math.sin(ang) * rad_len])
    canvas.create_polygon(star_points, fill="#FFD43B", outline="#8C5D05", width=1)

    # Cogwheel arc at base
    cog_y = cy + 60 * scale
    canvas.create_rectangle(
        cx - 26 * scale, cog_y - 5 * scale, cx + 26 * scale, cog_y + 7 * scale,
        fill="#E5A91A", outline="#8C5D05", width=1,
    )

    # Ceremonial crimson ribbon banner at bottom
    banner_pts = [
        *pt(32, 156), *pt(100, 168), *pt(168, 156),
        *pt(175, 174), *pt(100, 188), *pt(25, 174),
    ]
    canvas.create_polygon(banner_pts, fill="#B91C1C", outline="#E5A91A", width=2)
    canvas.create_text(
        cx, cy + 77 * scale,
        text="CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
        fill="#FFE169",
        font=("Segoe UI", max(6, int(7 * scale)), "bold"),
    )
