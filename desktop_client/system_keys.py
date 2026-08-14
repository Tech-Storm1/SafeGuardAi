import keyboard
import atexit

def disable_system_keys():
    # To be safe, clear any existing hooks
    try:
        keyboard.unhook_all()
    except Exception:
        pass
    
    try:
        keyboard.block_key('left windows')
        keyboard.block_key('right windows')
        
        # Block alt-tab and other shortcuts by adding a suppressed hotkey that does nothing
        keyboard.add_hotkey('alt+tab', lambda: None, suppress=True)
        keyboard.add_hotkey('alt+esc', lambda: None, suppress=True)
        keyboard.add_hotkey('ctrl+esc', lambda: None, suppress=True)
    except Exception as e:
        print(f"Error blocking system keys: {e}")

def enable_system_keys():
    try:
        keyboard.unhook_all()
    except Exception:
        pass

atexit.register(enable_system_keys)
