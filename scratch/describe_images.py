import os
import base64
import requests
import json
import sys

# Configure stdout for UTF-8
sys.stdout.reconfigure(encoding='utf-8')

API_KEY = os.environ.get("GEMINI_API_KEY", "")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key={API_KEY}"

def analyze_image(image_path):
    print(f"Analyzing {image_path}...")
    if not os.path.exists(image_path):
        print(f"File {image_path} not found.")
        return None

    with open(image_path, "rb") as image_file:
        image_data = base64.b64encode(image_file.read()).decode("utf-8")

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": (
                            "You are a UX and UI analyst. Analyze this mobile screen screenshot of the Blostem Fixed Deposit onboarding/booking flow. "
                            "Extract and list:\n"
                            "1. The exact screen title, subtitle, headers, and all text elements visible.\n"
                            "2. Any questions, input fields, dropdowns, placeholder texts, or buttons.\n"
                            "3. The step number (if visible, e.g. Step 1 of X).\n"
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
    response = requests.post(URL, json=payload, headers=headers)
    
    if response.status_code == 200:
        res_json = response.json()
        try:
            return res_json['candidates'][0]['content']['parts'][0]['text']
        except Exception as e:
            print(f"Error parsing response: {e}")
            print(res_json)
            return None
    else:
        print(f"API request failed with status {response.status_code}: {response.text}")
        return None

# Let's test with the first image
desc = analyze_image(r"d:\Blostem-projects\chatbot\img\1.png")
if desc:
    print(desc)
