import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
CLAUDE_API_URL = "https://api.anthropic.com/v1/messages"
CLAUDE_MODEL = "claude-3-haiku-20240307"

def get_headers():
    return {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
    }

prompt = "Hello"
payload = {
    "model": CLAUDE_MODEL,
    "max_tokens": 150,
    "system": "You are a strict parental control AI. Output ONLY valid JSON.",
    "messages": [
        {"role": "user", "content": prompt}
    ]
}

response = requests.post(CLAUDE_API_URL, headers=get_headers(), json=payload, timeout=10)
print(response.status_code)
print(response.text)
