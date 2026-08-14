import winreg
import os
import sys
import psutil

def check_registry():
    key_path = r"Software\Microsoft\Windows\CurrentVersion\Run"
    app_name = "AntigravityParentalControl"
    try:
        key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path, 0, winreg.KEY_READ)
        value, _ = winreg.QueryValueEx(key, app_name)
        winreg.CloseKey(key)
        print(f"✅ Registry entry found: {value}")
        return True
    except FileNotFoundError:
        print(f"❌ Registry entry '{app_name}' not found.")
        return False
    except Exception as e:
        print(f"❌ Error checking registry: {e}")
        return False

def check_pid_logic():
    my_pid = os.getpid()
    parent = psutil.Process(my_pid).parent()
    print(f"ℹ️ Current PID: {my_pid}")
    if parent:
        print(f"ℹ️ Parent PID (Terminal): {parent.pid} ({parent.name()})")
    
    # Simulate the check used in main.py
    # This is just a sanity check for the libraries used
    import ctypes
    hwnd = ctypes.windll.user32.GetForegroundWindow()
    window_pid = ctypes.c_ulong()
    ctypes.windll.user32.GetWindowThreadProcessId(hwnd, ctypes.byref(window_pid))
    print(f"ℹ️ Foreground Window PID: {window_pid.value}")
    
    if window_pid.value == my_pid:
        print("✅ Correctly identified foreground window as belonging to this process.")
    elif parent and window_pid.value == parent.pid:
        print("✅ Correctly identified foreground window as belonging to the parent (terminal).")
    else:
        print("ℹ️ Foreground window belongs to another process.")

if __name__ == "__main__":
    print("--- Antigravity Persistence Verification ---")
    check_registry()
    check_pid_logic()
    print("-------------------------------------------")
