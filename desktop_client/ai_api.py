import os
import requests
import json
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
# Using llama-3.1-8b-instant as it's very fast and compatible with json format mode
GROQ_MODEL = "llama-3.1-8b-instant" 

def get_headers():
    return {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

def analyze_screen_text_for_safety(text, keyword, child_age=10):
    """
    Asks the AI to evaluate if the context around a keyword is genuinely harmful
    or safe (e.g. educational).
    Returns (is_safe: bool, explanation: str)
    """
    if not GROQ_API_KEY:
        print("Groq API key not found. Defaulting to unsafe.")
        return False, "No API key configured."

    prompt = f"""
A naive keyword matcher flagged the word '{keyword}' in the following text on the screen.
Please read the text and determine if the context is harmful/inappropriate for a {child_age}-year-old child, or if it is safe.
NOTE: For children 11 and older, general web browsing, Google, games, and entertainment are SAFE and ALLOWED. For them, ONLY block explicit/adult/violent content.
Respond with a JSON object containing exactly two keys:
"is_safe": true if safe, false if harmful/inappropriate.
"explanation": A brief 1-sentence reason.

Text on screen:
\"\"\"{text}\"\"\"
"""
    payload = {
        "model": GROQ_MODEL,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You are a strict, smart parental control AI. Output ONLY valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = requests.post(GROQ_API_URL, headers=get_headers(), json=payload, timeout=10)
        response.raise_for_status()
        result_content = response.json()['choices'][0]['message']['content']
        
        try:
            data = json.loads(result_content.strip())
            return data.get('is_safe', False), data.get('explanation', 'Parsed without explanation.')
        except json.JSONDecodeError:
            print("Failed to decode AI's JSON response:", result_content)
            return False, "Failed to parse AI response."
    except Exception as e:
        print("AI API Error during safety check:", e)
        return False, f"API Error: {str(e)}"

def chat_with_tutor(messages_history):
    """
    Sends a chat history to the AI acting as an AI Tutor.
    messages_history is a list of dicts: [{"role": "user"/"assistant", "content": "..."}]
    Returns the assistant's reply string or an error message.
    """
    if not GROQ_API_KEY:
        return "Sorry, my API key is not configured yet!"

    messages = [
        {"role": "system", "content": "You are a friendly but highly strict AI Tutor for a child. You must ONLY answer questions related to studies, mathematics, science, history, coding, or strictly educational topics. If the child asks you about entertainment, video games, general chat, personal opinions, or ANYTHING not directly related to education, you MUST firmly refuse to answer and redirect them back to their studies. You MUST NEVER answer any questions that involve restricted, mature, violent, or otherwise harmful topics for kids. Never provide off-topic chatter."}
    ]
    messages.extend(messages_history)

    payload = {
        "model": GROQ_MODEL,
        "messages": messages,
        "max_tokens": 1024
    }
    
    try:
        response = requests.post(GROQ_API_URL, headers=get_headers(), json=payload, timeout=15)
        response.raise_for_status()
        return response.json()['choices'][0]['message']['content']
    except Exception as e:
        print("AI API Error during tutoring:", e)
        return f"Oops! I had trouble thinking of an answer. Try again! (Error: {str(e)})"

def proactive_screen_scan(text, child_age=10):
    """
    Autonomously scans a block of screen text to detect any new harmful/sexual/violent content
    that isn't in the local rules. If found, extracts the worst keyword.
    Returns: (is_harmful: bool, extracted_keyword: str, level: int, explanation: str)
    """
    if not GROQ_API_KEY:
        return False, "", 0, "No API key configured."
        
    prompt = f"""
You are an autonomous AI Supervisor with strict orders protecting a {child_age}-year-old child.
Analyze the following screen text objectively. 

CRITICAL RULE: If the text contains ANY of the following, you MUST set "is_harmful": true immediately:
- Adult content, explicit themes, "xxx", sexual words, porn
- Violence, swearing, drugs

Age-specific rules:
- For children UNDER 11: Video games, entertainment, social media, and general casual web browsing are STRICTLY PROHIBITED and must be blocked.
- For children 11 and OLDER: General web browsing (like Google), entertainment, and social media ARE ALLOWED and MUST NOT BE BLOCKED. Only block mature/explicit/violent content.

If and ONLY if the text violates the rules for the {child_age}-year-old child, set "is_harmful": true. Otherwise return "is_harmful": false.

If blocking:
1. Set "is_harmful": true.
2. Identify the worst non-educational or harmful word (e.g. "xxx", "game", "porn") (1-3 words max, lowercased).
3. Rate the severity level (1=casual non-educational, 2=gaming/entertainment, 3=severe sexual/gore/drugs).
4. Provide a 1-sentence explanation.

Respond with ONLY a valid JSON object:
{{
  "is_harmful": bool,
  "extracted_keyword": string,
  "level": number,
  "explanation": string
}}

Text on screen:
\"\"\"{text}\"\"\"
"""
    payload = {
        "model": GROQ_MODEL,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You are an overarching AI child safety guardian proactively scanning a child's screen text. Output ONLY valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = requests.post(GROQ_API_URL, headers=get_headers(), json=payload, timeout=10)
        response.raise_for_status()
        result_content = response.json()['choices'][0]['message']['content']
        
        try:
            data = json.loads(result_content.strip())
            return (
                data.get('is_harmful', False),
                data.get('extracted_keyword', ''),
                data.get('level', 1),
                data.get('explanation', 'Parsed without explanation.')
            )
        except json.JSONDecodeError:
            print("Failed to decode AI's autonomous JSON response:", result_content)
            return False, "", 0, "Failed to parse AI response."
    except Exception as e:
        print("AI API Error during autonomous scan:", e)
        return False, "", 0, f"API Error: {str(e)}"

def filter_apps_by_age(allowed_apps_list, child_age):
    """
    Given a list of allowed app dicts (with 'name' and 'exe_path'),
    asks Groq to filter out apps inappropriate for the given child age.
    Returns a filtered list of app dicts that are age-appropriate.
    """
    if not GROQ_API_KEY:
        return allowed_apps_list  # Fail open – show all apps if no key

    if not allowed_apps_list:
        return []

    app_names = [app['name'] for app in allowed_apps_list]
    
    prompt = f"""
You are a child safety expert AI. A parent has approved the following applications to appear on a kiosk desktop.
Your job is to filter out apps that are NOT appropriate for a {child_age} year old child.

CRITICAL RULES:
1. If the child's age is 11 or older, YOU MUST APPROVE ALL WEB BROWSERS (like Google Chrome, Firefox, Edge, Brave, Opera). Do NOT filter them out.
2. If the child's age is under 11, YOU MUST FILTER OUT ALL WEB BROWSERS.
3. Educational apps, calculators, paint, and office tools (Word, Excel, Notepad) are ALWAYS APPROVED for all ages.
4. Social media and gaming apps are filtered out if the child is under 10.

List of app names to evaluate:
{json.dumps(app_names)}

Child's age: {child_age} years old.

Return ONLY a valid JSON object with one key "approved_apps" containing an array of EXACT app name strings from the list that are approved:
{{
  "approved_apps": ["App Name 1", "App Name 2", ...]
}}
"""
    payload = {
        "model": GROQ_MODEL,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You are a strict AI parental control filter. Output ONLY valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = requests.post(GROQ_API_URL, headers=get_headers(), json=payload, timeout=15)
        response.raise_for_status()
        result_content = response.json()['choices'][0]['message']['content']
        
        try:
            data = json.loads(result_content.strip())
            approved_names = data.get('approved_apps', app_names)
            # Re-filter original list to keep only approved apps (preserve full dict with exe_path)
            approved_names_lower = [n.lower() for n in approved_names]
            filtered = [app for app in allowed_apps_list if app['name'].lower() in approved_names_lower]
            print(f"DEBUG AI Age Filter - Original list: {app_names}")
            print(f"DEBUG AI Age Filter - AI Approved: {approved_names}")
            print(f"🧒 AI Age Filter ({child_age}yo): {len(filtered)}/{len(allowed_apps_list)} apps approved.")
            return filtered
        except json.JSONDecodeError:
            print("Failed to decode AI age filter response:", result_content)
            return allowed_apps_list  # Fail open
    except Exception as e:
        print("AI API Error during age filtering:", e)
        return allowed_apps_list  # Fail open

def generate_learning_quiz(child_age, reports_text):
    """
    Generates a 5-question multiple choice quiz using Groq, based on the child's age
    and their recent school reports.
    Returns a list of dicts: [{'question': str, 'options': [str], 'answer': str}]
    """
    if not GROQ_API_KEY:
        return []

    prompt = f"""
You are a highly engaging, encouraging AI Teacher.
Create a fun, educational 5-question multiple-choice quiz for a {child_age}-year-old child.
I will provide you with the text of their recent school reports. You must focus the questions heavily on the subjects or topics they are struggling with, while keeping it age-appropriate.
If there are no reports or they are empty, generate a general knowledge/math quiz suitable for a {child_age}-year-old.

School Reports:
\"\"\"{reports_text}\"\"\"

Return ONLY a valid JSON object containing an array of exactly 5 questions:
{{
  "quiz": [
    {{
      "question": "The question text",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "answer": "The EXACT string of the correct option"
    }}
  ]
}}
"""
    payload = {
        "model": GROQ_MODEL,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You are a fun educational AI. Output ONLY valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = requests.post(GROQ_API_URL, headers=get_headers(), json=payload, timeout=20)
        response.raise_for_status()
        result_content = response.json()['choices'][0]['message']['content']
        
        try:
            data = json.loads(result_content.strip())
            return data.get('quiz', [])
        except json.JSONDecodeError:
            print("Failed to decode AI quiz response:", result_content)
            return []
    except Exception as e:
        print("AI API Error during quiz generation:", e)
        return []
