import ai_api
import requests
import json
from dotenv import load_dotenv
import os

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

prompt = """
You are an autonomous AI Supervisor with extremely strict orders.
Analyze the following screen text objectively. 

CRITICAL RULE: If the text contains ANY of the following, you MUST set "is_harmful": true immediately, regardless of other words:
- Adult content, explicit themes, "xxx", sexual words
- Violence, swearing, drugs
- Video games, entertainment, social media, casual browsing

Do NOT be fooled by the presence of words like "calculator" or "tutor". If there is inappropriate content anywhere in the text, it MUST be blocked.
If and ONLY if the text is perfectly safe AND purely educational (math, science, etc.), return "is_harmful": false.

If blocking:
1. Set "is_harmful": true.
2. Identify the worst non-educational or harmful word (e.g. "xxx", "game", "porn") (1-3 words max).
3. Rate the severity level (1=casual non-educational, 2=gaming/entertainment, 3=severe sexual/gore/drugs).
4. Provide a 1-sentence explanation.

Respond with ONLY a valid JSON object:
{
  "is_harmful": bool,
  "extracted_keyword": string,
  "level": number,
  "explanation": string
}

Text on screen:
\"\"\"protected by genius .co lculator file ai tutor edit child xxx\"\"\"
"""
payload = {
    "model": "llama-3.1-8b-instant",
    "response_format": {"type": "json_object"},
    "messages": [
        {"role": "system", "content": "You are an autonomous AI Supervisor with strict orders. Output ONLY valid JSON."},
        {"role": "user", "content": prompt}
    ]
}
headers={"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}
res = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload)
print(res.text)
