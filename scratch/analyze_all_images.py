import os
import base64
import requests
import json
import sys
import time

# Configure stdout for UTF-8
sys.stdout.reconfigure(encoding='utf-8')

API_KEY = os.environ.get("GEMINI_API_KEY", "")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key={API_KEY}"

artifact_dir = r"C:\Users\yashr\.gemini\antigravity\brain\5d23302b-91ac-4bbe-894b-2585dd659d60"
output_file = os.path.join(artifact_dir, "image_analysis.md")

def analyze_image(image_path, img_num):
    print(f"Analyzing {image_path} ({img_num}/12)...")
    if not os.path.exists(image_path):
        print(f"File {image_path} not found.")
        return f"## Screen {img_num} ({os.path.basename(image_path)})\n\nFile not found.\n"

    with open(image_path, "rb") as image_file:
        image_data = base64.b64encode(image_file.read()).decode("utf-8")

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": (
                            f"You are a UX and UI analyst. Analyze this mobile screen screenshot of the Blostem Fixed Deposit onboarding/booking flow (Image {img_num}.png).\n"
                            "Extract and list:\n"
                            "1. The exact screen title, subtitle, headers, and all text elements visible.\n"
                            "2. Any questions, input fields, dropdowns, placeholder texts, or buttons.\n"
                            "3. The step number (if visible, e.g. Step X of Y).\n"
                            "4. A detailed description of the UI layout, colors, elements, and its placement.\n"
                            "Return the description clearly in markdown format."
                        )
                    },
                    {
                        "inlineData": {
                            "mimeType": "image/png",
                            "data": image_data
                        }
                    }
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 1024
        }
    }

    headers = {"Content-Type": "application/json"}
    
    # Retry logic
    for attempt in range(3):
        try:
            response = requests.post(URL, json=payload, headers=headers, timeout=30)
            if response.status_code == 200:
                res_json = response.json()
                return res_json['candidates'][0]['content']['parts'][0]['text']
            else:
                print(f"Attempt {attempt+1} failed: {response.status_code} - {response.text}")
                time.sleep(2)
        except Exception as e:
            print(f"Attempt {attempt+1} encountered error: {e}")
            time.sleep(2)
            
    return f"## Screen {img_num} ({os.path.basename(image_path)})\n\nFailed to analyze this image after 3 attempts.\n"

markdown_content = "# Blostem FD Journey Onboarding Screens Analysis (1-12)\n\n"
markdown_content += "This document lists the detailed UI analysis of the 12 screenshots representing the fixed deposit booking journey.\n\n"

for i in range(1, 13):
    img_path = f"d:\\Blostem-projects\\chatbot\\img\\{i}.png"
    desc = analyze_image(img_path, i)
    if desc:
        markdown_content += f"# Screen {i}: {os.path.basename(img_path)}\n\n{desc}\n\n---\n\n"
        # Write incrementally in case of failures
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(markdown_content)

print(f"Analysis completed. Saved to {output_file}")
