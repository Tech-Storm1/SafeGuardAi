import sys
print("Starting OCR diagnostics...")
try:
    import builtins
    print("Loading EasyOCR...")
    import easyocr
    reader = easyocr.Reader(['en'], gpu=False)
    print("EasyOCR initialized successfully!")
    
    from PIL import ImageGrab
    import numpy as np
    
    print("Taking screenshot...")
    screenshot = ImageGrab.grab()
    img_array = np.array(screenshot)
    
    print("Running readtext...")
    results = reader.readtext(img_array, detail=0)
    text_on_screen = " ".join(results).lower()
    print("Detected Text Snippet:", text_on_screen[:200])
    print("OCR is fully working.")
except Exception as e:
    print("Diagnostic Error:", e)
