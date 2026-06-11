import sys
import os
from PIL import Image
import pytesseract

img_path = r"d:\Blostem-projects\chatbot\img\1.png"
print(f"Checking image: {img_path}")
if not os.path.exists(img_path):
    print("Image does not exist!")
    sys.exit(1)

try:
    img = Image.open(img_path)
    print("Image loaded successfully.")
    text = pytesseract.image_to_string(img)
    print("--- OCR Text ---")
    print(text)
    print("----------------")
except Exception as e:
    print("Error during OCR:", e)
