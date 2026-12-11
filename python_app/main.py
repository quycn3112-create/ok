import tkinter as tk
from typing import Optional
from database import PoliticalDatabase
from screens.editor_screen import EditorScreen
from screens.exam_screen import ExamScreen
from screens.main_menu_screen import MainMenuScreen
from screens.practice_screen import PracticeScreen
from screens.results_screen import ResultsScreen
from screens.songs_screen import SongsScreen
from screens.video_screen import VideoScreen
from screens.welcome_screen import WelcomeScreen


class OnLuyenChinhTriApp(tk.Tk):
    def __init__(self) -> None:
        super().__init__()
        self.title("PHẦN MỀM BỔ TRỢ HỌC TẬP CHÍNH TRỊ — OFFLINE")
        self.geometry("1160x780")
        self.minsize(920, 640)
        self.configure(bg="#F5F6F3")

        self.db = PoliticalDatabase()
        self.current_frame: Optional[tk.Frame] = None
        self.protocol("WM_DELETE_WINDOW", self._on_close)

        self.show_welcome()

    def _switch_screen(self, new_frame: tk.Frame) -> None:
        if self.current_frame is not None:
            self.current_frame.destroy()
        self.current_frame = new_frame
        self.current_frame.pack(fill="both", expand=True)

    def show_welcome(self) -> None:
        self._switch_screen(WelcomeScreen(self, self.db, on_enter=self.show_main_menu))

    def show_main_menu(self) -> None:
        self._switch_screen(
            MainMenuScreen(
                self,
                self.db,
                on_open_practice=self.show_practice,
                on_open_exam=self.show_exam,
                on_open_songs=self.show_songs,
                on_open_videos=self.show_videos,
                on_open_results=lambda: self.show_results(None),
                on_open_editor=self.show_editor,
                on_back_welcome=self.show_welcome,
            )
        )

    def show_practice(self) -> None:
        self._switch_screen(
            PracticeScreen(
                self, self.db, on_back=self.show_main_menu, on_open_editor=self.show_editor
            )
        )

    def show_exam(self) -> None:
        self._switch_screen(
            ExamScreen(self, self.db, on_back=self.show_main_menu, on_finish=self.show_results)
        )

    def show_songs(self) -> None:
        self._switch_screen(SongsScreen(self, self.db, on_back=self.show_main_menu))

    def show_videos(self) -> None:
        self._switch_screen(VideoScreen(self, self.db, on_back=self.show_main_menu))

    def show_results(self, result_id: Optional[int] = None) -> None:
        self._switch_screen(
            ResultsScreen(self, self.db, on_back=self.show_main_menu, initial_result_id=result_id)
        )

    def show_editor(self) -> None:
        self._switch_screen(EditorScreen(self, self.db, on_back=self.show_main_menu))

    def _on_close(self) -> None:
        self.db.close()
        self.destroy()


if __name__ == "__main__":
    app = OnLuyenChinhTriApp()
    app.mainloop()
