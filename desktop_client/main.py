import sys
import time
import requests
import psutil
import os
import ctypes
import subprocess
from PyQt6.QtWidgets import (
    QApplication, QWidget, QVBoxLayout, QPushButton,
    QLabel, QLineEdit, QMessageBox, QHBoxLayout, QFrame,
    QSystemTrayIcon, QMenu, QStyle, QGridLayout, QScrollArea,
    QSizePolicy, QFileIconProvider, QGraphicsDropShadowEffect, QDialog
)
from PyQt6.QtCore import Qt, QTimer, QThread, pyqtSignal, QFileInfo, QSize
from PyQt6.QtGui import QFont, QIcon, QKeyEvent, QAction, QPixmap, QColor
import signal
import winreg
import re
import atexit
import asyncio
import websockets
import json
from PyQt6.QtWidgets import QTextEdit

import system_keys
import ai_api

def set_taskbar_visibility(visible):
    """Hides or shows the Windows taskbar and Start Menu button"""
    try:
        SW_HIDE = 0
        SW_SHOW = 5
        cmd = SW_SHOW if visible else SW_HIDE
        
        # Hide/Show Taskbar
        hwnd = ctypes.windll.user32.FindWindowW("Shell_TrayWnd", None)
        if hwnd:
            ctypes.windll.user32.ShowWindow(hwnd, cmd)
            
        # Hide/Show Start Button
        hwnd_startex = ctypes.windll.user32.FindWindowW("Button", "Start")
        if hwnd_startex:
            ctypes.windll.user32.ShowWindow(hwnd_startex, cmd)
            
        # Toggle System Keys (Windows Key, Alt+Tab, etc)
        if visible:
            system_keys.enable_system_keys()
        else:
            system_keys.disable_system_keys()
    except Exception as e:
        print(f"Error toggling taskbar: {e}")

# Ensure taskbar returns if app closes abruptly
atexit.register(lambda: set_taskbar_visibility(True))

API_BASE = "http://127.0.0.1:8000/api"
WS_BASE = "ws://127.0.0.1:8000/ws/sync/"

# These global values are set at runtime by the ChildSelectorWindow
DEVICE_ID = None
CHILD_AGE = 10
CHILD_NAME = "Child"
CHILD_TOTAL_SCORE = 0

# Safe Context Keywords (Educational/Scientific content)
SAFE_CONTEXT_WORDS = [
    "biology", "science", "human anatomy", "wikipedia", "education", 
    "lesson", "teacher", "school", "university", "research", "medical",
    "doctor", "health", "encyclopedia", "study", "learning"
]

# Universal AI Safety rules (Auto-blocked even if not in parent list)
GLOBAL_SAFETY_RULES = {
    # Level 1: Mild (Common words, low violence - Monitor)
    "fight": 1, "punch": 1, "kick": 1, "blood": 1, "scar": 1, "ghost": 1, "monster": 1,
    "knife": 1, "gun": 1, "die": 1, "dead": 1, "hell": 1, "damn": 1, "shit": 1, "ass": 1,
    "piss": 1, "beer": 1, "wine": 1, "smoke": 1, "lottery": 1, "poker": 1, "dice": 1,
    "sword": 1, "vampire": 1, "zombie": 1, "steal": 1, "bully": 1,

    # Level 2: Moderate (Swearing, alcohol, mild gambling/violence - Filter)
    "kill": 2, "shoot": 2, "stab": 2, "drunk": 2, "vodka": 2, "casino": 2, "betting": 2,
    "slots": 2, "jackpot": 2, "fuck": 2, "bitch": 2, "asshole": 2, "bastard": 2,
    "weed": 2, "joint": 2, "cigarette": 2, "robbery": 2, "hacker": 2,

    # Level 3: SEVERE (Explicit/block immediately)
    # Sexual
    "porn": 3, "abc": 3, "hentai": 3, "nsfw": 3, "horny": 3, "masturbate": 3, "blowjob": 3,
    "anal": 3, "penis": 3, "dick": 3, "cock": 3, "pussy": 3, "tits": 3, "orgasm": 3,
    "rape": 3, "pedophile": 3, "incest": 3, "prostitute": 3, "hooker": 3, "onlyfans": 3,
    "cum": 3,"fucking": 3,"sex": 3,"pornography": 3,"boobs": 3,"vagina": 3,"breast": 3,
    "nipple": 3,"naked": 3,"nude": 3,"nakedboobs": 3,"nakedboobs": 3,"nakedboobs": 3,
    
    # Violence/Death
    "suicide": 3, "murder": 3, "gore": 3, "torture": 3, "bomb": 3, "serialkiller": 3,
    
    # Drugs
    "cocaine": 3, "heroin": 3, "meth": 3, "lsd": 3, "ecstasy": 3, "overdose": 3, "drug dealer": 3,
    
    # Profanity/Crime
    "cunt": 3, "faggot": 3, "whore": 3, "terrorism": 3, "darkweb": 3, "grooming": 3,
    
    # Gambling High-Risk
    "sportsbet": 3, "draftkings": 3, "fanduel": 3
}

import shutil

def resolve_exe_path(exe_name):
    if not exe_name: return ""
    
    # 1. Check if it's already a valid absolute path
    if os.path.exists(exe_name):
        return exe_name
        
    # 2. Try shutil.which
    which_path = shutil.which(exe_name)
    if which_path and os.path.exists(which_path):
        return which_path
        
    # 3. Try App Paths registry
    search_name = exe_name if exe_name.lower().endswith('.exe') else exe_name + '.exe'
        
    for hkey in (winreg.HKEY_LOCAL_MACHINE, winreg.HKEY_CURRENT_USER):
        try:
            key_path = r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\\" + search_name
            key = winreg.OpenKey(hkey, key_path)
            val, _ = winreg.QueryValueEx(key, "")
            winreg.CloseKey(key)
            # Remove quotes if present
            if val:
                val = val.strip('"')
            if val and os.path.exists(val):
                return val
        except FileNotFoundError:
            continue
            
    return exe_name # Fallback

class AppIconWidget(QWidget):
    clicked = pyqtSignal(str) # Emits exe_path

    def __init__(self, name, exe_path, unlock_score=0, current_score=0):
        super().__init__()
        self.exe_path = resolve_exe_path(exe_path)
        self.setFixedSize(140, 160)
        self.is_locked = (unlock_score > current_score)
        
        layout = QVBoxLayout()
        layout.setContentsMargins(10, 10, 10, 10)
        layout.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        # Icon Container
        self.icon_btn = QPushButton()
        self.icon_btn.setFixedSize(80, 80)
        self.icon_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        
        # Extract Icon
        if os.path.exists(self.exe_path):
            provider = QFileIconProvider()
            icon = provider.icon(QFileInfo(self.exe_path))
            self.icon_btn.setIcon(icon)
            self.icon_btn.setIconSize(QSize(64, 64))
        else:
            # Placeholder for missing apps
            self.icon_btn.setText("?")
            self.icon_btn.setFont(QFont("Segoe UI", 24, QFont.Weight.Bold))
            
        shadow = QGraphicsDropShadowEffect()
        shadow.setBlurRadius(20)
        shadow.setXOffset(0)
        shadow.setYOffset(5)
        shadow.setColor(QColor(0, 0, 0, 80))
        self.icon_btn.setGraphicsEffect(shadow)

        self.icon_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(255, 255, 255, 0.08);
                border: 1px solid rgba(255, 255, 255, 0.15);
                border-radius: 20px;
            }
            QPushButton:hover {
                background-color: rgba(255, 255, 255, 0.15);
                border: 1px solid rgba(255, 255, 255, 0.4);
            }
            QPushButton:pressed {
                background-color: rgba(255, 255, 255, 0.25);
                border: 1px solid rgba(255, 255, 255, 0.6);
            }
        """)
        
        if self.is_locked:
            self.icon_btn.setEnabled(False)
            self.icon_btn.setStyleSheet("""
                QPushButton { background-color: rgba(0, 0, 0, 0.5); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 20px; }
            """)
            lock_overlay = QLabel("🔒", self.icon_btn)
            lock_overlay.setFont(QFont("Segoe UI", 32))
            lock_overlay.setAlignment(Qt.AlignmentFlag.AlignCenter)
            lock_overlay.setGeometry(0, 0, 80, 80)
        else:
            self.icon_btn.clicked.connect(lambda: self.clicked.emit(self.exe_path))
        
        # App Name
        self.name_label = QLabel(name)
        self.name_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.name_label.setWordWrap(True)
        self.name_label.setFont(QFont("Segoe UI", 10, QFont.Weight.Bold))
        
        if self.is_locked:
            self.name_label.setText(f"{name}\n(Cost: {unlock_score} pt)")
            self.name_label.setStyleSheet("color: #FF5252; margin-top: 5px;")
        else:
            self.name_label.setStyleSheet("color: white; margin-top: 5px;")
        
        layout.addWidget(self.icon_btn, 0, Qt.AlignmentFlag.AlignCenter)
        layout.addWidget(self.name_label)
        self.setLayout(layout)

class GroqSafetyCheckThread(QThread):
    result_signal = pyqtSignal(bool, str, str, int, bool) # is_safe, explanation, keyword, level, is_global

    def __init__(self, text, keyword, level, is_global, child_age):
        super().__init__()
        self.text = text
        self.keyword = keyword
        self.level = level
        self.is_global = is_global
        self.child_age = child_age

    def run(self):
        is_safe, explanation = ai_api.analyze_screen_text_for_safety(self.text, self.keyword, self.child_age)
        self.result_signal.emit(is_safe, explanation, self.keyword, self.level, self.is_global)

class ProactiveGroqScannerThread(QThread):
    result_signal = pyqtSignal(bool, str, int, str) # is_harmful, extracted_keyword, level, explanation

    def __init__(self, text, child_age):
        super().__init__()
        self.text = text
        self.child_age = child_age

    def run(self):
        import ai_api
        is_harmful, extracted_keyword, level, explanation = ai_api.proactive_screen_scan(self.text, self.child_age)
        self.result_signal.emit(is_harmful, extracted_keyword, level, explanation)

class SyncListenerThread(QThread):
    sync_requested = pyqtSignal()

    def __init__(self, device_id, server_url):
        super().__init__()
        self.device_id = device_id
        self.server_url = server_url
        self.running = True

    def run(self):
        try:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            loop.run_until_complete(self.listen())
        except Exception as e:
            print(f"SyncListenerThread loop error: {e}")

    async def listen(self):
        ws_url = f"{self.server_url}{self.device_id}/"
        while self.running:
            try:
                async with websockets.connect(ws_url) as websocket:
                    print(f"Connected to sync server at {ws_url}")
                    while self.running:
                        message = await websocket.recv()
                        data = json.loads(message)
                        if data.get('type') == 'sync':
                            print("Real-time sync signal received!")
                            self.sync_requested.emit()
            except Exception as e:
                print(f"WebSocket sync error: {e}. Retrying in 10s...")
                await asyncio.sleep(10)

class BlockerThread(QThread):
    lock_system_signal = pyqtSignal()
    warning_signal = pyqtSignal(str)
    clear_warning_signal = pyqtSignal()
    rules_synced = pyqtSignal(list) # Emits allowed_apps list
    reports_synced = pyqtSignal(list) # Emits reports list

    def __init__(self):
        super().__init__()
        self.is_running = True
        self.restricted_apps = []
        self.restricted_keywords = []
        self.pause_until = 0 # Admin grace period
        
        # AI Scanning State
        self.last_ai_check = 0
        
        # Self-Learning State
        self.last_ai_violation = None # {keyword, timestamp, snippet}
        self.false_positive_history = {} # {keyword: count}
        self._active_Groq_checks = [] # Keeping track of async Groq threads
        self.last_general_ai_scan = 0 # Timer for autonomous scans
        
    def stop(self):
        """Stops the thread safely"""
        self.is_running = False
        self.quit()
        self.wait()
        
    def get_active_window_title(self):
        """Unified helper to get the current foreground window title"""
        try:
            hwnd = ctypes.windll.user32.GetForegroundWindow()
            length = ctypes.windll.user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buff = ctypes.create_unicode_buffer(length + 1)
                ctypes.windll.user32.GetWindowTextW(hwnd, buff, length + 1)
                return buff.value.lower()
        except:
            pass
        return ""

    def is_content_whitelisted(self, text, is_ocr=False):
        """Check if the provided text (window title or OCR result) contains admin-safe keywords"""
        if not text: return False
        
        text_lower = text.lower()
        
        # 2. Safe Context Detection (Learning/Educational)
        # If a safe context word is found, we might treat restricted words as less severe
        self.found_safe_context = any(word in text_lower for word in SAFE_CONTEXT_WORDS)
        
        # 1. Admin/Dashboard/Lock-Screen Whitelist
        if not is_ocr:
            whitelist = [
                "http://localhost:5173","http://localhost:5173/keywords", "localhost 5173", "127.0.0.1:8000", "127.0.0.1 8000","localhost:5173/keywords",
                "localhost:3000", "localhost 3000", "django administration", "localhost:5173/activity","http://localhost:5173/activity",
                "antigravity", "🛡️", "kiosk", "visual studio code", "terminal", "powershell", "cmd.exe", "python main.py", 
                "managed restricted keywords", "antigravity.exe", "visualstudio.exe",
                "unlock system", "password", "enter password", "confirm password", "admin123"
            ]
            if any(item in text_lower for item in whitelist):
                return True
        else:
            # Overly strict whitelist for OCR to prevent bypassing by having 'antigravity' in the background
            strict_whitelist = [
                "localhost:5173", "127.0.0.1:8000", "managed restricted keywords"
            ]
            if any(item in text_lower for item in strict_whitelist):
                return True
                
        return False

    def report_unlock(self):
        """Called when parent unlocks system - used for learning feedback"""
        if self.last_ai_violation:
            time_since = time.time() - self.last_ai_violation['timestamp']
            # If unlocked within 30 seconds, it's likely a false positive/parental override
            if time_since < 30:
                keyword = self.last_ai_violation['keyword']
                self.false_positive_history[keyword] = self.false_positive_history.get(keyword, 0) + 1
                print(f"🧠 AI Learning: Marked '{keyword}' as potential false positive. (Count: {self.false_positive_history[keyword]})")
                
                # If reported 3+ times, we'll demote this word for this session
                if self.false_positive_history[keyword] >= 3:
                    print(f"🧠 AI Improvement: Demoting '{keyword}' severity due to frequent parent overrides.")
            
            self.last_ai_violation = None

    def check_violation_match(self, keyword, text):
        """Perform whole-word matching for short keywords to prevent false positives"""
        if not keyword or not text: return False
        
        # Whole-word matching for keywords <= 5 characters (e.g., 'sword', 'ass', 'sex', 'porn')
        # to avoid substrings like 'password', 'class', 'essex', 'assets'
        if len(keyword) <= 5:
            pattern = rf"\b{re.escape(keyword)}\b"
            return bool(re.search(pattern, text, re.IGNORECASE))
        else:
            # Substring matching for longer keywords (e.g. 'pornography')
            return keyword.lower() in text.lower()

    def run(self):
        try:
            print("Blocker daemon started... (AI Enhanced)")
            while self.is_running:
                if time.time() < self.pause_until:
                    time.sleep(1)
                    continue
                    
                self._warning_active_this_cycle = False
                
                # Sync rules every 60 seconds (WebSocket handles real-time sync)
                if not hasattr(self, 'last_sync_time') or time.time() - self.last_sync_time > 60:
                    self.sync_rules()
                    self.last_sync_time = time.time()

                self.enforce_app_restrictions()
                self.enforce_content_restrictions()
                
                # AI Screen Analysis (Run every 2 seconds for snappy detection)
                if time.time() - self.last_ai_check > 2.0:
                    self.enforce_ai_content_check()
                    self.last_ai_check = time.time()
                    
                if getattr(self, '_warning_active_this_cycle', False) == False:
                    self.clear_warning_signal.emit()
                    
                time.sleep(1) # Base loop sleep
        except Exception as e:
            import traceback
            print(f"CRITICAL ERROR in BlockerThread: {e}")
            traceback.print_exc()
            
    def enforce_ai_content_check(self):
        try:
            import winocr
            from PIL import ImageGrab

            # 1. Check if the active window is whitelisted (Admin Dashboard)
            active_title = self.get_active_window_title()
            if self.is_content_whitelisted(active_title, is_ocr=False):
                return

            # Capture screen
            screenshot = ImageGrab.grab()
            if not screenshot:
                return

            # DIAGNOSIS: Print winocr methods once
            if not hasattr(self, "_winocr_checked"):
                print(f"DEBUG: winocr methods: {[m for m in dir(winocr) if not m.startswith('_')]}")
                self._winocr_checked = True
            
            # Run Native OCR
            result = winocr.recognize_pil_sync(screenshot)
            screen_text = result['text'].lower().strip()
            
            if screen_text:
                # 2. Check if the detected text itself contains whitelisted keywords (Dashboard URLs)
                if self.is_content_whitelisted(screen_text, is_ocr=True):
                    # print(f"DEBUG: AI Scan - Dashboard detected on screen. Safe mode.")
                    return
                
                # Debug logging (User can see what AI sees)
                print(f"DEBUG: AI Scan detected {len(screen_text)} chars. Snippet: {screen_text[:60].replace('\\n', ' ')}...")
                
                # 1. Check parent-defined keywords
                for kw_obj in self.restricted_keywords:
                    keyword = kw_obj.get("name", "").lower().strip()
                    level = kw_obj.get("level", 2)
                    if keyword and self.check_violation_match(keyword, screen_text):
                        self.process_ai_violation(keyword, level, is_global=False, snippet=screen_text[:100], full_text=screen_text)
                        return

                # 2. Check Global Safety Rules (Proactive AI)
                for keyword, level in GLOBAL_SAFETY_RULES.items():
                    if self.check_violation_match(keyword, screen_text):
                        self.process_ai_violation(keyword, level, is_global=True, snippet=screen_text[:100], full_text=screen_text)
                        return
                        
                # 3. Every 10 seconds, do an autonomous general screen scan for unknown threats
                import time
                if time.time() - getattr(self, 'last_general_ai_scan', 0) > 10:
                    global CHILD_AGE
                    self.last_general_ai_scan = time.time()
                    print(f"🤖 Launching autonomous proactive scan on screen text...")
                    t = ProactiveGroqScannerThread(screen_text, CHILD_AGE)
                    t.result_signal.connect(self.handle_proactive_scan_result)
                    self._active_Groq_checks.append(t)
                    t.start()
                    
            else:
                print("DEBUG: AI Scan - No text detected on screen.")

        except ImportError:
            if not hasattr(self, "_winocr_error_shown"):
                print("⚠️ AI Guard Warning: 'winocr' module not found. OCR features disabled.")
                self._winocr_error_shown = True
        except Exception as e:
            # print(f"DEBUG: AI Scan Exception: {e}")
            pass

    def process_ai_violation(self, keyword, level, is_global=False, snippet="", full_text=""):
        # AI LEARNING: Check if this word has been demoted by the parent
        if self.false_positive_history.get(keyword, 0) >= 3:
            if level > 1:
                level = 1 # Force warning only
                print(f"🧠 AI Learning: Level demoted for '{keyword}'")

        # CONTEXTUAL ANALYSIS: Check if it's a safe context
        if hasattr(self, 'found_safe_context') and self.found_safe_context and level > 1:
            print(f"🧠 AI Context: Safe context detected. Lowering severity for '{keyword}'")
            level = 1

        # Store for learning
        self.last_ai_violation = {
            "keyword": keyword,
            "timestamp": time.time(),
            "snippet": snippet
        }

        # Level 3 always block instantly for safety
        if level == 3:
            self._execute_violation_action(keyword, level, is_global, source="AI Proactive Guard", explanation="Local instant block")
            return
            
        # For Level 1 and 2, let's ask Groq to verify context asynchronously
        global CHILD_AGE
        print(f"🕵️‍♂️ Asking Groq to verify violation context for '{keyword}' async...")
        thread = GroqSafetyCheckThread(full_text, keyword, level, is_global, CHILD_AGE)
        thread.result_signal.connect(self.handle_Groq_safety_result)
        self._active_Groq_checks.append(thread)
        thread.start()

    def handle_Groq_safety_result(self, is_safe, explanation, keyword, level, is_global):
        # Cleanup finished threads
        self._active_Groq_checks = [t for t in self._active_Groq_checks if not t.isFinished()]
        
        if is_safe:
            print(f"✅ Groq AI verified '{keyword}' is safe in this context: {explanation}")
        else:
            print(f"❌ Groq AI confirmed violation for '{keyword}': {explanation}")
            self._execute_violation_action(keyword, level, is_global, source="Groq Smart Guard", explanation=explanation)

    def handle_proactive_scan_result(self, is_harmful, extracted_keyword, level, explanation):
        self._active_Groq_checks = [t for t in self._active_Groq_checks if not t.isFinished()]
        
        if is_harmful and extracted_keyword:
            print(f"🚨 Autonomous AI detected NEW harmful content: '{extracted_keyword}'")
            self._execute_violation_action(extracted_keyword, level, is_global=True, source="Autonomous AI Guard", explanation=explanation)

    def _execute_violation_action(self, keyword, level, is_global, source, explanation):
        msg = f"{source}: Found '{keyword}' [Level {level}] - {explanation}"
        print(f"⚠️ {msg}")
        
        if level == 1: # Warning (Monitor Only)
            self._warning_active_this_cycle = True
            self.warning_signal.emit(f"Warning: Inappropriate content detected.")
            self.log_violation("MONITOR", f"AI detected mild content: {keyword} ({source})")
            print(f"ℹ️ AI Silent Monitor: '{keyword}' logged to server (Level 1)")
            return
            
        if level == 2: # Restricted (Filter)
            self.log_violation("WINDOW_CLOSED", f"AI closed window for: {keyword} ({source})")
            self.close_active_window()
        elif level == 3: # Lock
            self.log_violation("SYSTEM_LOCKED", f"AI locked system for harmful content: {keyword} ({source})")
            self.close_active_window()
            self.lock_system_signal.emit()
            
        # 3. Sync to server if it's a global rule (Proactive block)
        if is_global:
            self.sync_new_ai_keyword(keyword, level)

    def sync_new_ai_keyword(self, keyword, level):
        """Register a newly detected global safety word with the server"""
        try:
            # Check if we already have it locally to avoid redundant API calls
            if any(k.get("name", "").lower() == keyword.lower() for k in self.restricted_keywords):
                return

            payload = {
                "device_id": DEVICE_ID,
                "keyword": keyword,
                "severity_level": level
            }
            resp = requests.post(f"{API_BASE}/client/add_keyword/", json=payload, timeout=5)
            if resp.status_code == 201:
                print(f"✅ Successfully synced new AI keyword to server: {keyword}")
                # Optimistically add to local list
                self.restricted_keywords.append({"name": keyword, "level": level})
            elif resp.status_code == 200:
                print(f"ℹ️ Keyword '{keyword}' already registered on server.")
        except Exception as e:
            print(f"❌ Error syncing keyword: {e}")
            
    def sync_rules(self):
        try:
            resp = requests.get(f"{API_BASE}/client/sync/", params={"device_id": DEVICE_ID}, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                self.restricted_apps = data.get("apps", [])
                self.restricted_keywords = data.get("keywords", [])
                allowed_apps = data.get("allowed_apps", [])
                self.rules_synced.emit(allowed_apps)
                
                # Remote Force Lock
                if data.get("force_lock_down"):
                    print("⚠️ REMOTE LOCK SIGNAL RECEIVED!")
                    self.log_violation("SYSTEM_LOCKED", "Remote lock activated")
                    self.lock_system_signal.emit()
                    
                # Fetch Reports
                try:
                    rep_resp = requests.get(f"{API_BASE}/client/reports/", params={"device_id": DEVICE_ID}, timeout=5)
                    if rep_resp.status_code == 200:
                        self.reports_synced.emit(rep_resp.json())
                except:
                    pass
            elif resp.status_code == 404:
                print("Device ID not registered on Backend. Monitoring paused.")
        except Exception as e:
            pass # Keep quiet on connection errors
            
    def enforce_content_restrictions(self):
        if not self.restricted_keywords:
            return
            
        try:
            # Get active window title natively
            hwnd = ctypes.windll.user32.GetForegroundWindow()
            active_window_title = self.get_active_window_title()
            
            if not active_window_title:
                return

            # 0. WHITELIST CHECK: Don't block admin dashboard
            if self.is_content_whitelisted(active_window_title, is_ocr=False):
                return

            # SELF-PRESERVATION: Don't block the terminal or the app itself
            my_pid = os.getpid()
            console_hwnd = ctypes.windll.kernel32.GetConsoleWindow()
            
            # 1. Is it the console window?
            if hwnd == console_hwnd:
                return
                
            # 2. Does it belong to our PID or ANY parent PID?
            window_pid = ctypes.c_ulong()
            ctypes.windll.user32.GetWindowThreadProcessId(hwnd, ctypes.byref(window_pid))
            
            if window_pid.value == my_pid:
                return
                
            # Check all parent PIDs (e.g., cmd.exe, powershell.exe, python.exe)
            try:
                curr = psutil.Process(my_pid)
                while curr.parent():
                    curr = curr.parent()
                    if window_pid.value == curr.pid:
                        return
            except:
                pass

            # 3. Check for app-specific window title (Safety)
            if "antigravity" in active_window_title or "kiosk" in active_window_title or "🛡️" in active_window_title:
                return

            # Check for blocked keywords in the window title
            for kw_obj in self.restricted_keywords:
                keyword = kw_obj.get("name", "").lower()
                level = kw_obj.get("level", 2)
                
                if keyword and self.check_violation_match(keyword, active_window_title):
                    print(f"Violation (Keyword): {keyword} [Level {level}]")
                    
                    if level == 1: # Warning (Silent Monitor)
                        self._warning_active_this_cycle = True
                        self.warning_signal.emit(f"Restricted Content Detected. Please close this window.")
                        self.log_violation("MONITOR", f"Accessed mild content: {keyword} (Level 1)")
                        print(f"ℹ️ Window Silent Monitor: '{keyword}' logged (Level 1)")
                        time.sleep(2) # Cooldown
                        return # Exit this iteration of the loop
                    elif level == 2: # Close App
                        print(f"Closing window: {active_window_title}")
                        self.log_violation("WINDOW_CLOSED", f"Closed window containing: {keyword}")
                        self.close_active_window()
                    elif level == 3: # Lock System
                        print(f"Locking system due to: {keyword}")
                        self.log_violation("SYSTEM_LOCKED", f"Content Tracker detected keyword: {keyword}")
                        self.close_active_window()
                        self.lock_system_signal.emit()
                    
                    time.sleep(2) # Cooldown
                    return
        except Exception as e:
            pass

    def close_active_window(self):
        """Forcefully closes the foreground window using Win32 API"""
        hwnd = ctypes.windll.user32.GetForegroundWindow()
        if hwnd:
            # Self-Preservation Logic
            my_pid = os.getpid()
            console_hwnd = ctypes.windll.kernel32.GetConsoleWindow()
            if hwnd == console_hwnd:
                return
                
            window_pid = ctypes.c_ulong()
            ctypes.windll.user32.GetWindowThreadProcessId(hwnd, ctypes.byref(window_pid))
            if window_pid.value == my_pid:
                return
                
            try:
                curr = psutil.Process(my_pid)
                while curr.parent():
                    curr = curr.parent()
                    if window_pid.value == curr.pid:
                        return
            except:
                pass
                
            try:
                # Attempt to forcefully kill the process
                proc = psutil.Process(window_pid.value)
                proc.kill()
            except:
                pass
                
            # Fallback to Win32 close message
            ctypes.windll.user32.PostMessageW(hwnd, 0x0112, 0xF060, 0) # SC_CLOSE

    def enforce_app_restrictions(self):
        if not self.restricted_apps:
            return
            
        # 1. Get current active window title to check against app list
        active_title = self.get_active_window_title()
        
        # 0. WHITELIST CHECK
        if self.is_content_whitelisted(active_title, is_ocr=False):
            return

        # 2. Iterate processes
        for proc in psutil.process_iter(['pid', 'name']):
            try:
                pinfo = proc.info
                pname = pinfo['name']
                if not pname: continue
                pname_lower = pname.lower()
                
                # PROTECT OURSELVES: Don't kill our own process or the parent tree
                if pinfo['pid'] == os.getpid():
                    continue
                try:
                    curr = psutil.Process(os.getpid())
                    is_in_tree = False
                    while curr.parent():
                        curr = curr.parent()
                        if pinfo['pid'] == curr.pid:
                            is_in_tree = True
                            break
                    if is_in_tree:
                        continue
                except:
                    pass
                
                # Check each restricted app
                for app_obj in self.restricted_apps:
                    target_name = app_obj.get("name", "").lower()
                    if not target_name: continue
                    level = app_obj.get("level", 2)
                    
                    # Match if target is in process name OR target is in active window title
                    is_match = (target_name in pname_lower) or (active_title and target_name in active_title)
                    
                    if is_match:
                        print(f"Violation (App): {pname} / '{active_title}' matched '{target_name}' [Level {level}]")
                        
                        if level == 1: # Warning
                            self.log_violation("WARNING", f"User opened restricted app/window: {target_name}")
                            self.warning_signal.emit(f"Warning: Application '{target_name}' is restricted.")
                            # Don't kill, just warn (cooldown handled by return below)
                        elif level == 2: # Close
                            print(f"Terminating/Closing {pname}...")
                            proc.kill()
                            self.log_violation("APP_CLOSED", f"Terminated {pname} (matched {target_name})")
                        elif level == 3: # Lock
                            print(f"Locking due to app: {pname}")
                            self.log_violation("SYSTEM_LOCKED", f"Terminated {pname} and locked system")
                            proc.kill()
                            self.lock_system_signal.emit()
                        
                        time.sleep(1)
                        return # Processed one violation, next loop will catch others
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                pass
                
    def log_violation(self, action, details):
        try:
            payload = {
                "device_id": DEVICE_ID,
                "action_taken": action,
                "details": details
            }
            requests.post(f"{API_BASE}/client/log/", json=payload, timeout=5)
        except Exception:
            pass

class WarningOverlay(QWidget):
    def __init__(self, message):
        super().__init__()
        self.setWindowFlags(
            Qt.WindowType.FramelessWindowHint | 
            Qt.WindowType.WindowStaysOnTopHint | 
            Qt.WindowType.Tool |
            Qt.WindowType.WindowDoesNotAcceptFocus
        )
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
        
        # UI Setup
        layout = QVBoxLayout()
        self.container = QFrame()
        self.container.setObjectName("WarningContainer")
        self.container.setStyleSheet("""
            #WarningContainer {
                background-color: qlineargradient(x1:0, y1:0, x2:1, y2:0, stop:0 rgba(255, 152, 0, 0.95), stop:1 rgba(245, 124, 0, 0.95));
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 20px;
            }
        """)
        
        shadow_warn = QGraphicsDropShadowEffect()
        shadow_warn.setBlurRadius(25)
        shadow_warn.setYOffset(8)
        shadow_warn.setColor(QColor(0, 0, 0, 150))
        self.container.setGraphicsEffect(shadow_warn)
        
        container_layout = QHBoxLayout()
        icon_label = QLabel("⚠️")
        icon_label.setFont(QFont("Segoe UI", 24))
        
        self.text_label = QLabel(message)
        self.text_label.setFont(QFont("Segoe UI", 13, QFont.Weight.Bold))
        self.text_label.setStyleSheet("color: white; padding: 10px; border: none; background: transparent;")
        
        container_layout.addWidget(icon_label)
        container_layout.addWidget(self.text_label)
        self.container.setLayout(container_layout)
        
        layout.addWidget(self.container)
        self.setLayout(layout)
        
        # Position in center of screen
        screen = QApplication.primaryScreen().geometry()
        self.setFixedSize(500, 150)
        x = (screen.width() - self.width()) // 2
        y = (screen.height() - self.height()) // 2
        self.move(x, y)

    def fade_out(self):
        self.close()

class TutorWorkerThread(QThread):
    response_signal = pyqtSignal(str)
    
    def __init__(self, messages_history):
        super().__init__()
        self.messages_history = messages_history
        
    def run(self):
        reply = ai_api.chat_with_tutor(self.messages_history)
        self.response_signal.emit(reply)

class AITutorWidget(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowFlags(Qt.WindowType.Window | Qt.WindowType.WindowStaysOnTopHint)
        self.setWindowTitle("Antigravity 🎓 AI Learning Tutor")
        self.setFixedSize(600, 700)
        self.setStyleSheet("background-color: #f0f2f5; color: #333;")
        
        self.messages_history = []
        
        layout = QVBoxLayout()
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)
        
        # Header
        header = QLabel("Chat with your AI Tutor")
        header.setFont(QFont("Segoe UI", 18, QFont.Weight.Bold))
        header.setAlignment(Qt.AlignmentFlag.AlignCenter)
        header.setStyleSheet("color: #2196F3;")
        
        # Chat area
        self.chat_area = QTextEdit()
        self.chat_area.setReadOnly(True)
        self.chat_area.setFont(QFont("Segoe UI", 12))
        self.chat_area.setStyleSheet("""
            QTextEdit {
                background: white; 
                border-radius: 10px; 
                padding: 10px; 
                border: 1px solid #ccc;
            }
        """)
        
        # Input area
        input_layout = QHBoxLayout()
        self.input_field = QLineEdit()
        self.input_field.setPlaceholderText("Ask a question about science, history, or anything else!")
        self.input_field.setFont(QFont("Segoe UI", 12))
        self.input_field.setStyleSheet("padding: 10px; border-radius: 20px; border: 1px solid #ccc;")
        self.input_field.returnPressed.connect(self.send_message)
        
        self.send_btn = QPushButton("Send")
        self.send_btn.setStyleSheet("""
            QPushButton {
                background-color: #2196F3; color: white; border-radius: 20px; padding: 10px 30px; font-weight: bold; font-size: 14px;
            }
            QPushButton:hover { background-color: #1976D2; }
            QPushButton:disabled { background-color: #90CAF9; }
        """)
        self.send_btn.clicked.connect(self.send_message)
        
        input_layout.addWidget(self.input_field)
        input_layout.addWidget(self.send_btn)
        
        layout.addWidget(header)
        layout.addWidget(self.chat_area)
        layout.addLayout(input_layout)
        self.setLayout(layout)
        
        # Initial greeting
        self.add_message("Tutor", "Hi there! 👋 I'm your AI Tutor. What would you like to learn about today?")

    def add_message(self, sender, text):
        color = "#2196F3" if sender == "You" else "#4CAF50"
        bold = "<b>"
        self.chat_area.append(f"<span style='color:{color};'>{bold}{sender}:{bold.replace('<', '</')}</span> {text}<br><br>")

    def send_message(self):
        text = self.input_field.text().strip()
        if not text: return
        
        self.add_message("You", text)
        self.messages_history.append({"role": "user", "content": text})
        self.input_field.clear()
        
        # Disable input while waiting
        self.input_field.setEnabled(False)
        self.send_btn.setEnabled(False)
        
        self.worker = TutorWorkerThread(self.messages_history)
        self.worker.response_signal.connect(self.handle_response)
        self.worker.start()

    def handle_response(self, reply):
        self.add_message("Tutor", reply)
        self.messages_history.append({"role": "assistant", "content": reply})
        self.input_field.setEnabled(True)
        self.send_btn.setEnabled(True)
        self.input_field.setFocus()

class SchoolReportsWidget(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowFlags(Qt.WindowType.Window | Qt.WindowType.WindowStaysOnTopHint)
        self.setWindowTitle("Antigravity 📋 School Reports")
        self.setFixedSize(600, 500)
        self.setStyleSheet("background-color: #f0f2f5; color: #333;")
        
        layout = QVBoxLayout()
        header = QLabel("📋 Your School Reports")
        header.setFont(QFont("Segoe UI", 18, QFont.Weight.Bold))
        header.setAlignment(Qt.AlignmentFlag.AlignCenter)
        header.setStyleSheet("color: #2196F3; margin: 10px 0;")
        
        self.reports_area = QTextEdit()
        self.reports_area.setReadOnly(True)
        self.reports_area.setFont(QFont("Segoe UI", 12))
        self.reports_area.setStyleSheet("background-color: white; border-radius: 10px; padding: 10px;")
        
        layout.addWidget(header)
        layout.addWidget(self.reports_area)
        self.setLayout(layout)
        
    def update_reports(self, reports):
        self.reports_area.clear()
        if not reports:
            self.reports_area.append("No school reports available at this time.")
            return
            
        for r in reports:
            color = "#2196F3" if r.get('report_type') == 'Academic' else "#FF9800"
            title = r.get('title', 'Report')
            date = r.get('created_at', '')[:10]
            content = r.get('content', '')
            school = r.get('school_name', '')
            
            html = f"""
            <div style="margin-bottom: 15px; border-bottom: 1px solid #ccc; padding-bottom: 10px;">
                <h3 style="color: {color}; margin-bottom: 5px;">{title} ({r.get('report_type')})</h3>
                <p style="margin: 0; font-size: 10pt; color: #666;">From: {school} | Date: {date}</p>
                <p style="margin-top: 10px;">{content}</p>
            </div>
            """
            self.reports_area.append(html)

class RestoreKioskButton(QWidget):
    def __init__(self, main_window):
        super().__init__()
        self.main_window = main_window
        self.setWindowFlags(
            Qt.WindowType.FramelessWindowHint | 
            Qt.WindowType.WindowStaysOnTopHint | 
            Qt.WindowType.Tool
        )
        self.setWindowTitle("Antigravity Restore Button")
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
        
        layout = QVBoxLayout()
        self.btn = QPushButton("🔙 Back to Kiosk Desktop")
        self.btn.setStyleSheet("""
            QPushButton {
                background-color: #f44336;
                color: white;
                font-weight: bold;
                font-size: 14px;
                border: 2px solid white;
                border-radius: 10px;
                padding: 10px 20px;
            }
            QPushButton:hover {
                background-color: #d32f2f;
            }
        """)
        self.btn.clicked.connect(self.restore)
        self.btn.setCursor(Qt.CursorShape.PointingHandCursor)
        
        layout.addWidget(self.btn)
        self.setLayout(layout)
        
        # Position at top right
        screen = QApplication.primaryScreen().geometry()
        self.setFixedSize(250, 80)
        self.move(screen.width() - self.width() - 20, 20)
        
    def restore(self):
        self.main_window.restore_from_admin()
        self.close()

class KioskWindow(QWidget):
    def __init__(self):
        super().__init__()
        self.allowed_apps = [] # Local cache of approved apps
        self._exit_requested = False
        self._admin_requested = False
        self.current_theme_index = 0
        self.themes = [
            {"name": "Glass Cyan", "bg": "Background2.png", "color": "#1a1a2e"},
            {"name": "Deep Space", "bg": "SpaceBg.png", "color": "#0b0c10"},
            {"name": "Superhero", "bg": "HeroBg.png", "color": "#4a0000"}
        ]
        
        self.cached_reports = []
        self._last_raw_apps = [] # For caching age-filter results
        self._last_filtered_apps = []
        
        self.initUI()
        set_taskbar_visibility(False)
        
        # Start Blocker Thread
        self.blocker_thread = BlockerThread()
        self.blocker_thread.lock_system_signal.connect(self.trigger_penalty_lock)
        self.blocker_thread.warning_signal.connect(self.show_warning)
        self.blocker_thread.clear_warning_signal.connect(self.hide_warning)
        self.blocker_thread.rules_synced.connect(self.update_app_grid)
        self.blocker_thread.reports_synced.connect(self.update_cached_reports)
        self.blocker_thread.start()
        
        # Start Real-time Sync Listener
        self.sync_listener = SyncListenerThread(DEVICE_ID, WS_BASE)
        self.sync_listener.sync_requested.connect(self.blocker_thread.sync_rules)
        self.sync_listener.start()
        
        self.initTray()
        self.add_to_startup()

    def initTray(self):
        self.tray_icon = QSystemTrayIcon(self)
        icon = self.style().standardIcon(QStyle.StandardPixmap.SP_MessageBoxInformation)
        self.tray_icon.setIcon(icon)
        self.tray_icon.setToolTip("Antigravity Parental Control")
        
        self.tray_menu = QMenu()
        lock_action = QAction("Lock System", self)
        lock_action.triggered.connect(self.trigger_lock)
        
        exit_action = QAction("Exit Antigravity", self)
        exit_action.triggered.connect(self.request_exit)
        
        self.tray_menu.addAction(lock_action)
        self.tray_menu.addSeparator()
        self.tray_menu.addAction(exit_action)
        
        self.tray_icon.setContextMenu(self.tray_menu)
        self.tray_icon.show()

    def update_cached_reports(self, reports):
        self.cached_reports = reports
        if hasattr(self, 'reports_widget') and self.reports_widget.isVisible():
            self.reports_widget.update_reports(reports)
            
    def open_reports(self):
        if not hasattr(self, 'reports_widget'):
            self.reports_widget = SchoolReportsWidget()
        self.reports_widget.update_reports(self.cached_reports)
        self.reports_widget.show()
        """Opens the Django reports viewer page for this child"""
        import webbrowser
        reports_url = f"{API_BASE}/reports/view/{CHILD_NAME}"
        print(f"📊 Opening Reports: {reports_url}")
        webbrowser.open(reports_url)

    def open_learning_game(self):
        """Opens the AI generated learning game"""
        print("🎮 Opening Learning Game...")
        self.game_window = LearningGameWindow(self)
        self.game_window.exec()
        
    def request_exit(self):
        self.trigger_lock()
        self.lock_title.setText("🚪 Exit to Desktop")
        self.password_input.setPlaceholderText("Password to Exit Kiosk")
        self._exit_requested = True
        self._admin_requested = False

    def request_admin(self):
        self.trigger_lock()
        self.lock_title.setText("⚙️ Admin Dashboard")
        self.password_input.setPlaceholderText("Password to Open Dashboard")
        self._admin_requested = True
        self._exit_requested = False
        self._timer_requested = False

    def request_timer(self):
        self.trigger_lock()
        self.lock_title.setText("⏱️ Set Usage Timer")
        self.password_input.setPlaceholderText("Password to Set Timer")
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self._timer_requested = True
        self._exit_requested = False
        self._admin_requested = False
        self._timer_setting_time = False

    def add_to_startup(self):
        """Adds the script to Windows Startup via Registry"""
        try:
            key_path = r"Software\Microsoft\Windows\CurrentVersion\Run"
            app_name = "AntigravityParentalControl"
            script_path = os.path.abspath(sys.argv[0])
            if script_path.endswith(".py"):
                cmd = f'"{sys.executable}" "{script_path}"'
            else:
                cmd = f'"{script_path}"'
                
            key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_SET_VALUE)
            winreg.SetValueEx(key, app_name, 0, winreg.REG_SZ, cmd)
            winreg.CloseKey(key)
        except Exception as e:
            print(f"Failed to add to startup: {e}")

    def show_warning(self, message):
        """Shows a modern persistent warning overlay"""
        if hasattr(self, 'warning_win') and self.warning_win is not None:
            # Update existing warning if visible instead of recreating rapidly
            if self.warning_win.isVisible():
                self.warning_win.text_label.setText(message)
                return
            self.warning_win.close()
            
        self.warning_win = WarningOverlay(message)
        self.warning_win.show()

    def hide_warning(self):
        """Hides the warning instantly when screen clears"""
        if hasattr(self, 'warning_win') and self.warning_win is not None:
            self.warning_win.close()
            self.warning_win = None

    def initUI(self):
        # Set frameless and stay on top
        self.setWindowFlags(
            Qt.WindowType.FramelessWindowHint
        )
        self.setWindowTitle("Antigravity Kiosk")
        self.showFullScreen()
        
        self.setObjectName("KioskMainWindow")
        self.setAttribute(Qt.WidgetAttribute.WA_StyledBackground, True)
        self.apply_theme()
        
        # Main Layout
        self.main_layout = QVBoxLayout()
        self.main_layout.setContentsMargins(0, 0, 0, 0)
        self.main_layout.setSpacing(0)
        
        # --- Top Bar ---
        self.top_bar_wrapper = QFrame()
        self.top_bar_wrapper.setFixedHeight(100)
        self.top_bar_wrapper.setStyleSheet("background: transparent;")
        wrapper_layout = QHBoxLayout(self.top_bar_wrapper)
        wrapper_layout.setContentsMargins(40, 20, 40, 0)
        
        self.top_bar = QFrame()
        self.top_bar.setStyleSheet("""
            QFrame {
                background-color: rgba(20, 24, 40, 0.85);
                border: 1px solid rgba(255, 255, 255, 0.15);
                border-radius: 35px;
            }
        """)
        shadow_top = QGraphicsDropShadowEffect()
        shadow_top.setBlurRadius(25)
        shadow_top.setXOffset(0)
        shadow_top.setYOffset(10)
        shadow_top.setColor(QColor(0, 0, 0, 150))
        self.top_bar.setGraphicsEffect(shadow_top)
        
        wrapper_layout.addWidget(self.top_bar)
        
        top_layout = QHBoxLayout(self.top_bar)
        top_layout.setContentsMargins(30, 0, 30, 0)
        
        logo_label = QLabel("🛡️ Antigravity OS")
        logo_label.setFont(QFont("Segoe UI", 18, QFont.Weight.Bold))
        logo_label.setStyleSheet("color: #00E5FF; background: transparent; border: none; font-weight: 800; letter-spacing: 1px;")
        
        self.theme_btn = QPushButton("🎨 Theme")
        self.theme_btn.setFixedWidth(130)
        self.theme_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.theme_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(255, 235, 59, 0.15);
                color: #FFEE58;
                border: 1px solid rgba(255, 235, 59, 0.5);
                border-radius: 18px;
                padding: 10px;
                margin-right: 10px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: rgba(255, 235, 59, 0.35); border: 1px solid #FFEE58; }
        """)
        self.theme_btn.clicked.connect(self.cycle_theme)
        
        self.mascot_btn = QPushButton("🤖 Chat with AI Tutor")
        self.mascot_btn.setFixedWidth(200)
        self.mascot_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.mascot_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(156, 39, 176, 0.25);
                color: #E040FB;
                border: 2px solid rgba(156, 39, 176, 0.8);
                border-radius: 20px;
                padding: 10px;
                margin-right: 10px;
                font-weight: bold;
                font-size: 14px;
            }
            QPushButton:hover { background-color: rgba(156, 39, 176, 0.45); }
        """)
        self.mascot_btn.clicked.connect(self.open_tutor)
        
        self.play_btn = QPushButton("🎮 Play & Learn")
        self.play_btn.setFixedWidth(160)
        self.play_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.play_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(76, 175, 80, 0.15);
                color: #69F0AE;
                border: 1px solid rgba(76, 175, 80, 0.5);
                border-radius: 18px;
                padding: 10px;
                margin-right: 10px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: rgba(76, 175, 80, 0.35); border: 1px solid #69F0AE; }
        """)
        self.play_btn.clicked.connect(self.open_learning_game)
        
        self.parent_settings_btn = QPushButton("⚙️ Parent Menu")
        self.parent_settings_btn.setFixedWidth(160)
        self.parent_settings_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.parent_settings_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(33, 150, 243, 0.15);
                color: #448AFF;
                border: 1px solid rgba(33, 150, 243, 0.5);
                border-radius: 18px;
                padding: 10px;
                margin-right: 10px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: rgba(33, 150, 243, 0.35); border: 1px solid #448AFF; }
        """)
        self.parent_settings_btn.clicked.connect(self.request_admin)

        self.timer_btn = QPushButton("⏱️ Set Usage Timer")
        self.timer_btn.setFixedWidth(150)
        self.timer_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.timer_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(255, 152, 0, 0.15);
                color: #FFAB40;
                border: 1px solid rgba(255, 152, 0, 0.5);
                border-radius: 18px;
                padding: 10px;
                margin-right: 10px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: rgba(255, 152, 0, 0.35); border: 1px solid #FFAB40; }
        """)
        self.timer_btn.clicked.connect(self.request_timer)

        self.exit_btn = QPushButton("Exit Parent Controls")
        self.exit_btn.setFixedWidth(170)
        self.exit_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.exit_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(244, 67, 54, 0.15);
                color: #FF5252;
                border: 1px solid rgba(244, 67, 54, 0.5);
                border-radius: 18px;
                padding: 10px;
                margin-right: 10px;
                font-weight: bold;
            }
            QPushButton:hover { background-color: rgba(244, 67, 54, 0.35); border: 1px solid #FF5252; }
        """)
        self.exit_btn.clicked.connect(self.request_exit)
        
        self.timer_label = QLabel("")
        self.timer_label.setFont(QFont("Segoe UI", 16, QFont.Weight.Bold))
        self.timer_label.setStyleSheet("color: #FF9800; margin-right: 20px;")
        
        top_layout.addWidget(logo_label)
        top_layout.addStretch()
        top_layout.addWidget(self.timer_label)
        top_layout.addWidget(self.theme_btn)
        top_layout.addWidget(self.mascot_btn)
        top_layout.addWidget(self.play_btn)
        top_layout.addWidget(self.parent_settings_btn)
        top_layout.addWidget(self.exit_btn)
        
        # --- Desktop Area ---
        desktop_container = QWidget()
        desktop_container.setStyleSheet("background: transparent;")
        desktop_layout = QVBoxLayout(desktop_container)
        desktop_layout.setContentsMargins(50, 20, 50, 20)
        
        # Welcome Text
        import datetime
        hour = datetime.datetime.now().hour
        greeting = "Good Evening" if hour >= 18 else "Good Afternoon" if hour >= 12 else "Good Morning"
        global CHILD_NAME
        welcome_label = QLabel(f"{greeting}, {CHILD_NAME}")
        welcome_label.setFont(QFont("Segoe UI", 42, QFont.Weight.Bold))
        welcome_label.setStyleSheet("color: rgba(255, 255, 255, 0.85); background: transparent; border: none;")
        welcome_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        shadow_welcome = QGraphicsDropShadowEffect()
        shadow_welcome.setBlurRadius(15)
        shadow_welcome.setXOffset(0)
        shadow_welcome.setYOffset(4)
        shadow_welcome.setColor(QColor(0, 0, 0, 100))
        welcome_label.setGraphicsEffect(shadow_welcome)
        
        desktop_layout.addWidget(welcome_label)
        
        self.stats_label = QLabel("🏆 AI Tutor Score: Loading...")
        self.stats_label.setFont(QFont("Segoe UI", 16, QFont.Weight.Bold))
        self.stats_label.setStyleSheet("color: #69F0AE; background: transparent; border: none;")
        self.stats_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        desktop_layout.addWidget(self.stats_label)
        
        desktop_layout.addSpacing(30)
        
        self.grid_widget = QWidget()
        self.grid_widget.setStyleSheet("background: transparent;")
        self.app_grid = QGridLayout(self.grid_widget)
        self.app_grid.setSpacing(30)
        self.app_grid.setAlignment(Qt.AlignmentFlag.AlignTop | Qt.AlignmentFlag.AlignLeft)
        
        desktop_layout.addWidget(self.grid_widget)
        desktop_layout.addStretch()

        self.scroll_area = QScrollArea()
        self.scroll_area.setWidgetResizable(True)
        self.scroll_area.setStyleSheet("QScrollArea { background: transparent; border: none; } QWidget { background: transparent; }")
        self.scroll_area.setWidget(desktop_container)
        
        # --- Lock Overlay (Optional/Hidden by default) ---
        self.lock_overlay = QFrame(self)
        self.lock_overlay.setStyleSheet("background-color: rgba(0, 0, 0, 0.85);")
        self.lock_overlay.hide()
        
        # Re-use existing lock UI components for the password overlay
        lock_layout = QVBoxLayout(self.lock_overlay)
        lock_layout.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        pass_container = QFrame()
        pass_container.setFixedSize(450, 350)
        pass_container.setStyleSheet("""
            QFrame {
                background-color: rgba(20, 24, 40, 0.95);
                border: 1px solid rgba(0, 188, 212, 0.4);
                border-radius: 24px;
            }
        """)
        shadow_pass = QGraphicsDropShadowEffect()
        shadow_pass.setBlurRadius(30)
        shadow_pass.setYOffset(10)
        shadow_pass.setColor(QColor(0, 0, 0, 180))
        pass_container.setGraphicsEffect(shadow_pass)
        
        pass_layout = QVBoxLayout(pass_container)
        pass_layout.setContentsMargins(40, 40, 40, 40)
        
        self.lock_title = QLabel("🔐 Security Verification")
        self.lock_title.setFont(QFont("Segoe UI", 18, QFont.Weight.Bold))
        self.lock_title.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.lock_title.setStyleSheet("color: white; border: none; background: transparent;")
        
        self.password_input = QLineEdit()
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self.password_input.setPlaceholderText("Enter Parent Password")
        self.password_input.setStyleSheet("""
            QLineEdit {
                padding: 15px;
                border-radius: 12px;
                background: rgba(255, 255, 255, 0.05);
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.2);
                font-size: 16px;
            }
            QLineEdit:focus { border: 2px solid #00BCD4; }
        """)
        self.password_input.returnPressed.connect(self.check_password)
        
        unlock_btn = QPushButton("Confirm")
        unlock_btn.setFixedHeight(50)
        unlock_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        unlock_btn.setStyleSheet("""
            QPushButton {
                background-color: #00BCD4;
                color: white;
                border-radius: 12px;
                font-weight: bold;
                font-size: 16px;
                border: none;
            }
            QPushButton:hover { background-color: #0097A7; }
        """)
        unlock_btn.clicked.connect(self.check_password)
        
        self.cancel_btn = QPushButton("Cancel")
        self.cancel_btn.setStyleSheet("background: transparent; color: #888; margin-top: 10px;")
        self.cancel_btn.clicked.connect(self.hide_lock_overlay)
        
        pass_layout.addWidget(self.lock_title)
        pass_layout.addSpacing(20)
        pass_layout.addWidget(self.password_input)
        pass_layout.addSpacing(20)
        pass_layout.addWidget(unlock_btn)
        pass_layout.addWidget(self.cancel_btn)
        
        lock_layout.addWidget(pass_container)
        
        # --- Taskbar ---
        self.taskbar_wrapper = QFrame()
        self.taskbar_wrapper.setFixedHeight(110)
        self.taskbar_wrapper.setStyleSheet("background: transparent;")
        tw_layout = QHBoxLayout(self.taskbar_wrapper)
        tw_layout.setContentsMargins(0, 0, 0, 30)
        tw_layout.setAlignment(Qt.AlignmentFlag.AlignHCenter)
        
        self.taskbar = QFrame()
        self.taskbar.setFixedHeight(80)
        self.taskbar.setMinimumWidth(300)
        self.taskbar.setStyleSheet("""
            QFrame {
                background-color: rgba(0, 0, 0, 0.65);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 25px;
            }
        """)
        shadow_tb = QGraphicsDropShadowEffect()
        shadow_tb.setBlurRadius(25)
        shadow_tb.setYOffset(10)
        shadow_tb.setColor(QColor(0, 0, 0, 150))
        self.taskbar.setGraphicsEffect(shadow_tb)
        
        taskbar_main_layout = QHBoxLayout(self.taskbar)
        taskbar_main_layout.setContentsMargins(25, 0, 25, 0)
        
        tw_layout.addWidget(self.taskbar)
        
        # Container for just the running app buttons
        self.taskbar_apps_container = QFrame()
        self.taskbar_apps_container.setStyleSheet("background: transparent; border: none;")
        self.taskbar_layout = QHBoxLayout(self.taskbar_apps_container)
        self.taskbar_layout.setContentsMargins(0, 0, 0, 0)
        self.taskbar_layout.setSpacing(15)
        
        # Clock Widget
        self.clock_label = QLabel()
        self.clock_label.setStyleSheet("""
            QLabel {
                color: white;
                font-size: 14px;
                font-weight: bold;
                background-color: rgba(255, 255, 255, 0.05);
                border-radius: 12px;
                padding: 5px 15px;
            }
        """)
        
        taskbar_main_layout.addWidget(self.taskbar_apps_container)
        taskbar_main_layout.addSpacing(20)
        taskbar_main_layout.addWidget(self.clock_label, 0, Qt.AlignmentFlag.AlignRight | Qt.AlignmentFlag.AlignVCenter)
        
        # Assemble Main UI
        self.main_layout.addWidget(self.top_bar_wrapper)
        self.main_layout.addWidget(self.scroll_area)
        self.main_layout.addWidget(self.taskbar_wrapper)
        self.setLayout(self.main_layout)
        
        # Taskbar Auto-Refresh Timer
        self.taskbar_timer = QTimer(self)
        self.taskbar_timer.timeout.connect(self.refresh_taskbar)
        self.taskbar_timer.start(2500) # Check for running apps every 2.5s
        
        # Clock Auto-Refresh Timer
        self.clock_timer = QTimer(self)
        self.clock_timer.timeout.connect(self.update_clock)
        self.clock_timer.start(1000)
        self.update_clock() # initial call

        # Stats Auto-Refresh Timer
        self.stats_timer = QTimer(self)
        self.stats_timer.timeout.connect(self.load_user_stats)
        self.stats_timer.start(30000) # Check learning progress every 30s
        QTimer.singleShot(1000, self.load_user_stats) # Initial load after 1s

    def trigger_lock(self, voluntary=True):
        """Show the password overlay on top of the desktop"""
        # Only clear and reset if it's not already visible
        if self.lock_overlay.isHidden():
            self.password_input.clear()
            
        self.cancel_btn.setVisible(voluntary)
        
        self.lock_overlay.show()
        self.lock_overlay.setGeometry(self.rect())
        self.lock_overlay.raise_()
        
        # Force window to the top
        self.activateWindow()
        self.raise_()
        
        self.password_input.setFocus()

    def trigger_penalty_lock(self):
        """Called when AI blocker forces a system lock"""
        self.trigger_lock(voluntary=False)
        self.lock_title.setText("🚨 Security Verification")
        self.password_input.setPlaceholderText("Enter Parent Password to Unlock")

    def hide_lock_overlay(self):
        self.lock_overlay.hide()
        self._exit_requested = False
        self._admin_requested = False
        self._timer_requested = False
        self._timer_setting_time = False
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)

    def open_tutor(self):
        if not hasattr(self, 'tutor_window'):
            self.tutor_window = AITutorWidget()
        self.tutor_window.show()
        self.tutor_window.activateWindow()
        self.tutor_window.raise_()

    def update_app_grid(self, allowed_apps):
        """Dynamically repopulate the desktop with allowed apps, filtered by child age"""
        global CHILD_AGE
        
        # Performance Cache: Only run AI Filter if the raw list from server changed
        if hasattr(self, '_last_raw_apps') and self._last_raw_apps == allowed_apps:
            # print("DEBUG: Using cached age-filtered apps.")
            filtered_apps = self._last_filtered_apps
        else:
            print("🧠 AI Age Filter: Apps changed. Re-evaluating with Groq...")
            filtered_apps = ai_api.filter_apps_by_age(allowed_apps, CHILD_AGE)
            self._last_raw_apps = list(allowed_apps)
            self._last_filtered_apps = list(filtered_apps)
        
        if hasattr(self, 'allowed_apps') and self.allowed_apps == filtered_apps:
            return
            
        self.allowed_apps = filtered_apps
        print(f"🖥️ Updating Kiosk Desktop with {len(filtered_apps)} apps (filtered from {len(allowed_apps)} for age {CHILD_AGE}).")
        
        # Clear existing grid
        while self.app_grid.count():
            item = self.app_grid.takeAt(0)
            if item is not None:
                widget = item.widget()
                if widget is not None:
                    widget.hide()
                    widget.setParent(None)
                    widget.deleteLater()
        
        
        # Add icons
        cols = 6 # Max columns
        global CHILD_TOTAL_SCORE
        for i, app in enumerate(filtered_apps):
            widget = AppIconWidget(app['name'], app['exe_path'], app.get('unlock_score', 0), CHILD_TOTAL_SCORE)
            widget.clicked.connect(self.launch_app)
            row = i // cols
            col = i % cols
            self.app_grid.addWidget(widget, row, col)

    def cycle_theme(self):
        self.current_theme_index = (self.current_theme_index + 1) % len(self.themes)
        self.apply_theme()
        
    def apply_theme(self):
        import os
        theme = self.themes[self.current_theme_index]
        # In a real app we would have the actual images, using Background2.png for all as fallback
        bg_file = theme['bg'] if os.path.exists(os.path.join(os.path.dirname(__file__), "asserts", theme['bg'])) else "Background2.png"
        bg_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "asserts", bg_file)).replace("\\", "/")
        self.setStyleSheet(f"""
            #KioskMainWindow {{
                border-image: url('{bg_path}') 0 0 0 0 stretch stretch;
                background-color: {theme['color']};
            }}
            QWidget {{ color: white; }}
        """)
        if hasattr(self, 'theme_btn'):
            self.theme_btn.setText(f"🎨 Theme: {theme['name']}")

    def load_user_stats(self):
        try:
            import requests
            global DEVICE_ID, CHILD_TOTAL_SCORE
            resp = requests.get(f"{API_BASE}/client/learning-progress/?device_id={DEVICE_ID}", timeout=5)
            if resp.status_code == 200:
                progress = resp.json()
                total_score = sum(p.get('score', 0) for p in progress)
                total_q = sum(p.get('total_questions', 0) for p in progress)
                CHILD_TOTAL_SCORE = total_score
                self.stats_label.setText(f"🏆 AI Tutor Score: {total_score} / {total_q}")
                # Refresh grid to unlock apps if they crossed threshold
                if hasattr(self, '_last_raw_apps') and self._last_raw_apps:
                    self.update_app_grid(self._last_raw_apps)
            else:
                self.stats_label.setText("🏆 AI Tutor Score: 0")
        except Exception as e:
            print("Failed to load user stats:", e)
            self.stats_label.setText("🏆 AI Tutor Score: Offline")

    def get_running_allowed_windows(self):
        """Finds all visible running windows matched to allowed apps"""
        if not hasattr(self, 'allowed_apps') or not self.allowed_apps:
            return []
            
        EnumWindows = ctypes.windll.user32.EnumWindows
        EnumWindowsProc = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)
        GetWindowText = ctypes.windll.user32.GetWindowTextW
        GetWindowTextLength = ctypes.windll.user32.GetWindowTextLengthW
        IsWindowVisible = ctypes.windll.user32.IsWindowVisible
        GetWindowThreadProcessId = ctypes.windll.user32.GetWindowThreadProcessId

        running_apps = []
        found_pids = set()

        def enum_cb(hwnd, lParam):
            if IsWindowVisible(hwnd):
                length = GetWindowTextLength(hwnd)
                if length > 0:
                    pid = ctypes.c_ulong()
                    GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                    
                    if pid.value in found_pids:
                        return True
                        
                    try:
                        p = psutil.Process(pid.value)
                        exe_name = p.name().lower()
                        
                        # Protect our own system windows
                        if p.pid == os.getpid():
                            return True
                            
                        # Check against allowed apps
                        for app in self.allowed_apps:
                            resolved_path = resolve_exe_path(app['exe_path'])
                            allowed_exe = os.path.basename(resolved_path).lower()
                            
                            if exe_name == allowed_exe or app['name'].lower() in p.name().lower():
                                buff = ctypes.create_unicode_buffer(length + 1)
                                GetWindowText(hwnd, buff, length + 1)
                                running_apps.append({
                                    "hwnd": hwnd,
                                    "title": buff.value,
                                    "exe": resolved_path,
                                    "name": app['name']
                                })
                                found_pids.add(pid.value)
                                break
                    except:
                        pass
            return True

        EnumWindows(EnumWindowsProc(enum_cb), 0)
        return running_apps

    def switch_to_app(self, hwnd):
        """Restores and brings the requested application to the front"""
        ctypes.windll.user32.ShowWindow(hwnd, 9) # SW_RESTORE
        ctypes.windll.user32.SetForegroundWindow(hwnd)

    def refresh_taskbar(self):
        if not hasattr(self, 'allowed_apps') or not self.allowed_apps:
            return
            
        running_windows = self.get_running_allowed_windows()
        
        # Clear existing taskbar items
        while self.taskbar_layout.count():
            child = self.taskbar_layout.takeAt(0)
            if child.widget():
                child.widget().deleteLater()
            elif child.spacerItem():
                pass # let it go
                
        # Re-add stretch for center alignment
        self.taskbar_layout.addStretch()
        
        for win in running_windows:
            btn = QPushButton()
            btn.setFixedSize(50, 50)
            btn.setCursor(Qt.CursorShape.PointingHandCursor)
            btn.setToolTip(win['title'])
            btn.setStyleSheet("""
                QPushButton {
                    background-color: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                }
                QPushButton:hover { background-color: rgba(255, 255, 255, 0.2); }
            """)
            
            # Extract and set icon natively
            try:
                from PyQt6.QtWidgets import QFileIconProvider
                from PyQt6.QtCore import QFileInfo, QSize
                if os.path.exists(win['exe']):
                    provider = QFileIconProvider()
                    icon = provider.icon(QFileInfo(win['exe']))
                    btn.setIcon(icon)
                    btn.setIconSize(QSize(36, 36))
            except:
                btn.setText("?")
                btn.setStyleSheet("color: white; font-weight: bold; font-size: 16px;")
                
            # Closure for hwnd
            btn.clicked.connect(lambda checked, h=win['hwnd']: self.switch_to_app(h))
            self.taskbar_layout.addWidget(btn)
            
        self.taskbar_layout.addStretch()

    def get_current_desktop_name(self):
        """Helper to get the name of the desktop this thread is currently attached to"""
        try:
            h_thread_desktop = ctypes.windll.user32.GetThreadDesktop(ctypes.windll.kernel32.GetCurrentThreadId())
            # UOI_NAME = 2
            name_buffer = ctypes.create_unicode_buffer(512)
            ctypes.windll.user32.GetUserObjectInformationW(
                h_thread_desktop, 2, name_buffer, ctypes.sizeof(name_buffer), None
            )
            return name_buffer.value
        except Exception as e:
            print(f"Error detecting desktop name: {e}")
            return "Default"

    def launch_app(self, exe_path):
        """Safely launch an allowed application and ensures it opens in the correct desktop"""
        try:
            print(f"🚀 Launching allowed app: {exe_path}")
            
            # 1. Detect current desktop to ensure subprocess opens here
            desktop_name = self.get_current_desktop_name()
            print(f"🖥️ Target Desktop: {desktop_name}")
            
            # 2. Setup StartupInfo to target the desktop
            # This ensures the app opens on the custom desktop, not the default one
            si = subprocess.STARTUPINFO()
            si.lpDesktop = desktop_name if desktop_name else "Default"
            
            # 3. Start the process
            subprocess.Popen(exe_path, shell=True, startupinfo=si)
            
            # 4. Optional: Give a small grace period where we don't try to re-assert ourselves
            if hasattr(self, 'blocker_thread'):
                self.blocker_thread.pause_until = time.time() + 5 # 5s grace to let app window appear
                
        except Exception as e:
            QMessageBox.critical(self, "Error", f"Failed to launch application: {e}")

    def check_password(self):
        input_pass = self.password_input.text().strip()
        
        # State: Entering minutes for the timer
        if getattr(self, '_timer_setting_time', False):
            if input_pass.isdigit() and int(input_pass) > 0:
                minutes = int(input_pass)
                self.remaining_seconds = minutes * 60
                
                if hasattr(self, 'usage_timer'):
                    self.usage_timer.stop()
                    
                self.usage_timer = QTimer(self)
                self.usage_timer.timeout.connect(self.update_timer_display)
                self.usage_timer.start(1000) # Every 1 second
                
                self.update_timer_display() # Initial show
                
                self.hide_lock_overlay()
                self.tray_icon.showMessage(
                    "Timer Set",
                    f"Usage time restricted to {minutes} minutes.",
                    QSystemTrayIcon.MessageIcon.Information,
                    3000
                )
            else:
                QMessageBox.warning(self, "Invalid Input", "Please enter a valid number of minutes (e.g., 60).")
                self.password_input.clear()
            return
            
        # In a real app, this would be a hash check or synced from server
        if input_pass == "admin123":
            print("🔑 Access Granted.")
            
            if hasattr(self, 'blocker_thread'):
                self.blocker_thread.report_unlock()

            if hasattr(self, '_timer_requested') and self._timer_requested:
                self.password_input.clear()
                self.password_input.setEchoMode(QLineEdit.EchoMode.Normal)
                self.lock_title.setText("⏱️ Enter Minutes")
                self.password_input.setPlaceholderText("e.g. 60")
                self._timer_requested = False
                self._timer_setting_time = True
                return

            if hasattr(self, '_exit_requested') and self._exit_requested:
                print("🚪 Exit authorized. Returning to Windows Desktop.")
                
                # IMPORTANT: Attempt to switch back to Default desktop if stuck
                try:
                    h_default = ctypes.windll.user32.OpenDesktopW("Default", 0, False, 0x01E1) # GENERIC_ALL
                    if h_default:
                        print("🖥️ Switching back to Default Desktop.")
                        ctypes.windll.user32.SwitchDesktop(h_default)
                        ctypes.windll.user32.CloseDesktop(h_default)
                except Exception as e:
                    print(f"Desktop switch failed: {e}")

                if hasattr(self, 'blocker_thread'):
                    self.blocker_thread.stop()
                
                set_taskbar_visibility(True)
                
                # Force kill the application
                os._exit(0)
                return

            if hasattr(self, '_admin_requested') and self._admin_requested:
                self.hide_lock_overlay()
                self.open_admin_dashboard()
                return
                
            # If it was just an AI lock overlay, hide it and resume
            self.hide_lock_overlay()
            if hasattr(self, 'blocker_thread'):
                # Give 15s grace period
                self.blocker_thread.pause_until = time.time() + 15
                
            self.tray_icon.showMessage(
                "Antigravity",
                "App Unlocked. 15s grace period active.",
                QSystemTrayIcon.MessageIcon.Information,
                3000
            )
        else:
            print(f"❌ Access Denied: Incorrect password attempt.")
            QMessageBox.warning(self, "Access Denied", "Incorrect password. Please try again.")
            self.password_input.clear()

    def open_admin_dashboard(self):
        """Opens the management dashboard in the default browser"""
        import webbrowser
        dashboard_url = "http://localhost:5173"
        print(f"🌐 Opening Admin Dashboard: {dashboard_url}")
        
        # Give grace period in blocker thread
        if hasattr(self, 'blocker_thread'):
            self.blocker_thread.pause_until = time.time() + 3600 # 1 hour grace for parent to use dashboard
            
        webbrowser.open(dashboard_url)
        
        # Briefly minimize to allow browser to be seen
        self.showMinimized()
        set_taskbar_visibility(True)
        
        self.restore_btn = RestoreKioskButton(self)
        self.restore_btn.show()
        
        self.tray_icon.showMessage(
            "Admin Dashboard",
            "Dashboard opened. Click 'Back to Kiosk Desktop' to return.",
            QSystemTrayIcon.MessageIcon.Information,
            3000
        )

    def restore_from_admin(self):
        """Restores Kiosk and hides taskbar after admin dashboard grace period"""
        self.showFullScreen()
        set_taskbar_visibility(False)
        if hasattr(self, 'blocker_thread'):
            self.blocker_thread.pause_until = 0 # End grace period immediately

    def trigger_timer_lock(self):
        """Triggers the strict lock mechanism when the timer expires"""
        print("⏰ Timer expired! Locking system.")
        if hasattr(self, 'blocker_thread'):
            self.blocker_thread.log_violation("SYSTEM_LOCKED", "Usage time limit expired.")
            
        self.trigger_lock(voluntary=False)
        self.lock_title.setText("⏰ Time's Up!")
        self.password_input.setPlaceholderText("Parent Password to Unlock")
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self._timer_requested = False
        self._exit_requested = False
        self._admin_requested = False
        self._timer_setting_time = False

    def update_timer_display(self):
        """Updates the timer label and handles timeout"""
        if hasattr(self, 'remaining_seconds') and self.remaining_seconds > 0:
            self.remaining_seconds -= 1
            mins, secs = divmod(self.remaining_seconds, 60)
            hours, mins = divmod(mins, 60)
            if hours > 0:
                self.timer_label.setText(f"⏳ {hours:02d}:{mins:02d}:{secs:02d}")
            else:
                self.timer_label.setText(f"⏳ {mins:02d}:{secs:02d}")
                
            if self.remaining_seconds <= 60:
                self.timer_label.setStyleSheet("color: #f44336; margin-right: 20px;") # turning red when 1 min left
            
            if self.remaining_seconds == 0:
                self.usage_timer.stop()
                self.timer_label.setText("")
                self.trigger_timer_lock()

    def update_clock(self):
        """Updates the taskbar clock"""
        import datetime
        now = datetime.datetime.now()
        # Example: 10:45 AM | Oct 25
        time_str = now.strftime("%I:%M %p").lstrip("0")
        date_str = now.strftime("%b %d")
        self.clock_label.setText(f"{time_str} • {date_str}")
        self.clock_label.setAlignment(Qt.AlignmentFlag.AlignCenter)

    # Block Alt+F4 and other close events
    def closeEvent(self, event):
        event.ignore()
            
    # Keyboard event interception (basic)
    def keyPressEvent(self, event: QKeyEvent):
        super().keyPressEvent(event)


class LearningGameWindow(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setFixedSize(700, 550)
        self.setWindowFlags(Qt.WindowType.FramelessWindowHint | Qt.WindowType.Dialog)
        self.setStyleSheet("""
            QDialog {
                background-color: rgba(20, 24, 40, 0.98);
                border: 1px solid rgba(0, 188, 212, 0.5);
                border-radius: 20px;
            }
        """)
        
        shadow = QGraphicsDropShadowEffect()
        shadow.setBlurRadius(40)
        shadow.setYOffset(10)
        shadow.setColor(QColor(0, 0, 0, 200))
        self.setGraphicsEffect(shadow)
        
        self.layout = QVBoxLayout(self)
        self.layout.setContentsMargins(40, 40, 40, 40)
        
        self.title = QLabel("🎮 Generating AI Quiz...")
        self.title.setFont(QFont("Segoe UI", 22, QFont.Weight.Bold))
        self.title.setStyleSheet("color: white; border: none; background: transparent;")
        self.title.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.layout.addWidget(self.title)
        
        self.question_label = QLabel("Fetching your school reports to personalize your game...")
        self.question_label.setFont(QFont("Segoe UI", 16))
        self.question_label.setStyleSheet("color: #00E5FF; border: none; background: transparent;")
        self.question_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.question_label.setWordWrap(True)
        self.layout.addWidget(self.question_label)
        
        self.options_layout = QVBoxLayout()
        self.options_layout.setSpacing(15)
        self.layout.addLayout(self.options_layout)
        
        self.layout.addStretch()
        
        self.close_btn = QPushButton("Cancel")
        self.close_btn.setFixedHeight(45)
        self.close_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.close_btn.setStyleSheet("""
            QPushButton {
                background-color: rgba(244, 67, 54, 0.15);
                color: #FF5252;
                border: 1px solid rgba(244, 67, 54, 0.5);
                border-radius: 12px;
                font-weight: bold;
                font-size: 16px;
            }
            QPushButton:hover { background-color: rgba(244, 67, 54, 0.35); border: 1px solid #FF5252; }
        """)
        self.close_btn.clicked.connect(self.close)
        self.layout.addWidget(self.close_btn)
        
        self.quiz_data = []
        self.current_q_idx = 0
        self.score = 0
        
        # Start fetching
        QTimer.singleShot(100, self.load_game)

    def load_game(self):
        import requests
        global DEVICE_ID, CHILD_AGE

        reports_text = ""
        try:
            print(f"Fetching reports from {API_BASE}/client/reports/?device_id={DEVICE_ID}")
            resp = requests.get(f"{API_BASE}/client/reports/?device_id={DEVICE_ID}", timeout=5)
            if resp.status_code == 200:
                reports = resp.json()
                for r in reports:
                    reports_text += f"- {r.get('title')}: {r.get('content')}\n"
        except Exception as e:
            print("Could not fetch reports for game:", e)
            
        import ai_api
        self.quiz_data = ai_api.generate_learning_quiz(CHILD_AGE, reports_text)
        
        if not self.quiz_data:
            self.title.setText("⚠️ Oops!")
            self.question_label.setText("Could not generate a game right now. Please try again later.")
            return
            
        self.show_question()

    def show_question(self):
        if self.current_q_idx >= len(self.quiz_data):
            self.show_results()
            return
            
        q = self.quiz_data[self.current_q_idx]
        self.title.setText(f"Question {self.current_q_idx + 1} of {len(self.quiz_data)}")
        self.question_label.setText(q.get('question', ''))
        
        # Clear old options
        while self.options_layout.count():
            item = self.options_layout.takeAt(0)
            if item.widget():
                item.widget().deleteLater()
                
        for opt in q.get('options', []):
            btn = QPushButton(opt)
            btn.setFixedHeight(55)
            btn.setCursor(Qt.CursorShape.PointingHandCursor)
            btn.setStyleSheet("""
                QPushButton {
                    background-color: rgba(255, 255, 255, 0.08);
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 12px;
                    font-size: 16px;
                }
                QPushButton:hover { background-color: rgba(0, 188, 212, 0.2); border: 1px solid #00BCD4; }
            """)
            btn.clicked.connect(lambda _, ans=opt, correct=q.get('answer'): self.check_answer(ans, correct))
            self.options_layout.addWidget(btn)

    def check_answer(self, selected, correct):
        sender = self.sender()
        if selected.strip().lower() == correct.strip().lower():
            self.score += 1
            sender.setStyleSheet("background-color: #4CAF50; color: white; border-radius: 12px; font-size: 16px; font-weight: bold; border: none;")
        else:
            sender.setStyleSheet("background-color: #f44336; color: white; border-radius: 12px; font-size: 16px; font-weight: bold; border: none;")
            
        # Disable all buttons
        for i in range(self.options_layout.count()):
            w = self.options_layout.itemAt(i).widget()
            if w:
                w.setEnabled(False)
                # Highlight correct answer
                if w.text().strip().lower() == correct.strip().lower():
                    w.setStyleSheet("background-color: #4CAF50; color: white; border-radius: 12px; font-size: 16px; font-weight: bold; border: none;")
                    
        self.current_q_idx += 1
        QTimer.singleShot(2000, self.show_question)

    def show_results(self):
        self.title.setText("🎉 Quiz Complete!")
        
        # Clear options
        while self.options_layout.count():
            item = self.options_layout.takeAt(0)
            if item.widget():
                item.widget().deleteLater()
                
        percent = (self.score / len(self.quiz_data)) * 100
        msg = f"You scored {self.score} out of {len(self.quiz_data)} ({percent:.0f}%)!\n\n"
        if percent == 100:
            msg += "Perfect score! You're a genius! 🌟"
        elif percent >= 70:
            msg += "Great job! Keep up the good work! 👍"
        else:
            msg += "Good try! Keep studying and you'll get it next time! 💪"
            
        self.question_label.setText(msg)
        self.close_btn.setText("Back to Desktop")
        
        # Send to backend
        try:
            import requests
            global DEVICE_ID
            payload = {
                'device_id': DEVICE_ID,
                'score': self.score,
                'total_questions': len(self.quiz_data)
            }
            requests.post(f"{API_BASE}/client/learning-progress/", json=payload, timeout=5)
        except Exception as e:
            print("Failed to save learning progress:", e)


class ChildSelectorWindow(QWidget):
    """Full-screen splash screen shown on startup, asking the parent which child is using the device."""
    profile_selected = pyqtSignal(str, int, str)  # device_id, age, name

    def __init__(self):
        super().__init__()
        self.profiles = []
        self.selected_profile = None
        self.setWindowFlags(Qt.WindowType.FramelessWindowHint | Qt.WindowType.WindowStaysOnTopHint)
        self.showFullScreen()
        self._build_ui()
        self._fetch_profiles()

    def _build_ui(self):
        import os
        bg_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "asserts", "Background2.png")).replace("\\", "/")
        self.setObjectName("SelectorWindow")
        self.setAttribute(Qt.WidgetAttribute.WA_StyledBackground, True)
        self.setStyleSheet(f"""
            #SelectorWindow {{
                border-image: url('{bg_path}') 0 0 0 0 stretch stretch;
                background-color: #0d1117;
            }}
            QWidget {{ color: white; }}
        """)

        outer = QVBoxLayout(self)
        outer.setAlignment(Qt.AlignmentFlag.AlignCenter)
        outer.setContentsMargins(60, 60, 60, 60)

        # Glass card container
        card = QFrame()
        card.setFixedWidth(680)
        card.setStyleSheet("""
            QFrame {
                background-color: rgba(20, 24, 40, 0.90);
                border: 1px solid rgba(0, 188, 212, 0.4);
                border-radius: 24px;
            }
        """)
        shadow_card = QGraphicsDropShadowEffect()
        shadow_card.setBlurRadius(40)
        shadow_card.setYOffset(10)
        shadow_card.setColor(QColor(0, 0, 0, 180))
        card.setGraphicsEffect(shadow_card)
        
        card_layout = QVBoxLayout(card)
        card_layout.setSpacing(20)
        card_layout.setContentsMargins(40, 40, 40, 40)

        # Header
        logo = QLabel("🛡️ Antigravity Parental Control")
        logo.setFont(QFont("Segoe UI", 14, QFont.Weight.Bold))
        logo.setStyleSheet("color: #00BCD4; border: none; background: transparent;")
        logo.setAlignment(Qt.AlignmentFlag.AlignCenter)

        title = QLabel("Who is using this computer?")
        title.setFont(QFont("Segoe UI", 22, QFont.Weight.Bold))
        title.setStyleSheet("color: white; border: none; background: transparent;")
        title.setAlignment(Qt.AlignmentFlag.AlignCenter)

        subtitle = QLabel("Please select a child profile, then enter the parent password to confirm.")
        subtitle.setFont(QFont("Segoe UI", 10))
        subtitle.setStyleSheet("color: rgba(255,255,255,0.65); border: none; background: transparent;")
        subtitle.setAlignment(Qt.AlignmentFlag.AlignCenter)
        subtitle.setWordWrap(True)

        # Profiles grid
        self.profiles_frame = QFrame()
        self.profiles_frame.setStyleSheet("background: transparent; border: none;")
        self.profiles_layout = QHBoxLayout(self.profiles_frame)
        self.profiles_layout.setSpacing(16)
        self.profiles_layout.setAlignment(Qt.AlignmentFlag.AlignCenter)

        self.status_label = QLabel("Loading profiles...")
        self.status_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.status_label.setStyleSheet("color: rgba(255,255,255,0.5); font-size: 13px;")

        # Password entry (hidden until profile selected)
        self.password_section = QFrame()
        self.password_section.setStyleSheet("background: transparent; border: none;")
        self.password_section.setVisible(False)
        pw_layout = QVBoxLayout(self.password_section)
        pw_layout.setSpacing(12)

        self.selected_label = QLabel("")
        self.selected_label.setFont(QFont("Segoe UI", 13, QFont.Weight.Bold))
        self.selected_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.selected_label.setStyleSheet("color: #4CAF50;")

        self.password_input = QLineEdit()
        self.password_input.setPlaceholderText("Enter Parent Password to Confirm")
        self.password_input.setEchoMode(QLineEdit.EchoMode.Password)
        self.password_input.setFixedHeight(50)
        self.password_input.setStyleSheet("""
            QLineEdit {
                background-color: rgba(255,255,255,0.08);
                border: 1px solid rgba(0, 188, 212, 0.4);
                border-radius: 12px;
                padding: 10px 16px;
                color: white;
                font-size: 15px;
            }
            QLineEdit:focus { border: 2px solid #00BCD4; }
        """)
        self.password_input.returnPressed.connect(self._confirm_selection)

        self.error_label = QLabel("")
        self.error_label.setStyleSheet("color: #f44336; font-size: 12px;")
        self.error_label.setAlignment(Qt.AlignmentFlag.AlignCenter)

        confirm_btn = QPushButton("✅ Start Session")
        confirm_btn.setFixedHeight(50)
        confirm_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        confirm_btn.setStyleSheet("""
            QPushButton {
                background: qlineargradient(x1:0,y1:0,x2:1,y2:0, stop:0 #00BCD4, stop:1 #0097A7);
                color: white; font-size: 15px; font-weight: bold;
                border-radius: 12px;
                border: none;
            }
            QPushButton:hover { background: #00838F; }
        """)
        confirm_btn.clicked.connect(self._confirm_selection)

        back_btn = QPushButton("← Back")
        back_btn.setFixedHeight(36)
        back_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        back_btn.setStyleSheet("""
            QPushButton { background: transparent; color: rgba(255,255,255,0.5); border: none; font-size: 12px; }
            QPushButton:hover { color: white; }
        """)
        back_btn.clicked.connect(self._go_back)

        pw_layout.addWidget(self.selected_label)
        pw_layout.addWidget(self.password_input)
        pw_layout.addWidget(self.error_label)
        pw_layout.addWidget(confirm_btn)
        pw_layout.addWidget(back_btn)

        card_layout.addWidget(logo)
        card_layout.addWidget(title)
        card_layout.addWidget(subtitle)
        card_layout.addWidget(self.profiles_frame)
        card_layout.addWidget(self.status_label)
        card_layout.addWidget(self.password_section)

        outer.addStretch()
        outer.addWidget(card, 0, Qt.AlignmentFlag.AlignHCenter)
        outer.addStretch()
        self.setLayout(outer)

    def _fetch_profiles(self):
        try:
            resp = requests.get(f"{API_BASE}/client/profiles/", timeout=6)
            if resp.status_code == 200:
                self.profiles = resp.json()
                self._populate_profiles()
            else:
                self.status_label.setText(f"⚠️ Server error: {resp.status_code}")
        except Exception as e:
            self.status_label.setText(f"⚠️ Could not reach server: {e}")

    def _populate_profiles(self):
        # Remove existing buttons
        while self.profiles_layout.count():
            item = self.profiles_layout.takeAt(0)
            if item.widget():
                item.widget().deleteLater()

        if not self.profiles:
            self.status_label.setText("No child profiles found. Please register a child on the dashboard first.")
            return

        self.status_label.setText("")
        avatars = ["👦", "👧", "🧒", "👼", "🐣"]
        for idx, profile in enumerate(self.profiles):
            btn = QPushButton(f"{avatars[idx % len(avatars)]}\n{profile['name']}\nAge: {profile['age']}")
            btn.setFixedSize(130, 130)
            btn.setCursor(Qt.CursorShape.PointingHandCursor)
            btn.setStyleSheet("""
                QPushButton {
                    background-color: rgba(0, 188, 212, 0.1);
                    border: 1px solid rgba(0, 188, 212, 0.3);
                    border-radius: 20px;
                    color: white;
                    font-size: 14px;
                    font-weight: bold;
                    padding: 10px;
                }
                QPushButton:hover {
                    background-color: rgba(0, 188, 212, 0.3);
                    border: 2px solid #00BCD4;
                }
            """)
            btn.clicked.connect(lambda _, p=profile: self._select_profile(p))
            self.profiles_layout.addWidget(btn)

    def _select_profile(self, profile):
        self.selected_profile = profile
        self.profiles_frame.setVisible(False)
        self.status_label.setVisible(False)
        self.selected_label.setText(f"Starting session for: {profile['name']} (Age {profile['age']})")
        self.password_section.setVisible(True)
        self.password_input.setFocus()

    def _go_back(self):
        self.selected_profile = None
        self.password_input.clear()
        self.error_label.setText("")
        self.password_section.setVisible(False)
        self.profiles_frame.setVisible(True)
        self.status_label.setVisible(True)

    def _confirm_selection(self):
        if not self.selected_profile:
            return
        password = self.password_input.text()
        # Verify password via Django API
        try:
            resp = requests.post(
                f"{API_BASE}/auth/token/",
                json={"username": "admin", "password": password},
                timeout=6
            )
            if resp.status_code == 200:
                self.profile_selected.emit(
                    self.selected_profile['device_id'],
                    self.selected_profile['age'],
                    self.selected_profile['name']
                )
                self.close()
            else:
                self.error_label.setText("❌ Incorrect password. Please try again.")
                self.password_input.clear()
        except Exception as e:
            self.error_label.setText(f"⚠️ Connection error: {e}")


if __name__ == '__main__':
    # Handle CTRL+C to close the application correctly
    signal.signal(signal.SIGINT, signal.SIG_DFL)
    
    app = QApplication(sys.argv)
    app.setQuitOnLastWindowClosed(False)

    kiosk_window = None

    def launch_kiosk(device_id, age, name):
        global DEVICE_ID, CHILD_AGE, CHILD_NAME, kiosk_window
        DEVICE_ID = device_id
        CHILD_AGE = age
        CHILD_NAME = name
        print(f"🚀 Launching Kiosk for: {name} (Age {age}) | Device: {device_id}")
        kiosk_window = KioskWindow()
        kiosk_window.show()

    selector = ChildSelectorWindow()
    selector.profile_selected.connect(launch_kiosk)
    selector.show()

    # Periodic timer to allow Python to process SIGINT signals
    timer = QTimer()
    timer.start(500)
    timer.timeout.connect(lambda: None)

    sys.exit(app.exec())
