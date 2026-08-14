import firebase_admin
from firebase_admin import credentials, messaging
import os
from django.conf import settings

def initialize_firebase():
    if not firebase_admin._apps:
        cred_path = os.path.join(settings.BASE_DIR, 'service-account.json')
        if not os.path.exists(cred_path):
            print(f"Firebase credential file not found at {cred_path}")
            return
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred)

def send_fcm_notification(token, title, body, data=None):
    if not token:
        return None
    initialize_firebase()
    
    # Data must be strings for FCM
    if data:
        data = {k: str(v) for k, v in data.items()}
    
    message = messaging.Message(
        notification=messaging.Notification(
            title=title,
            body=body,
        ),
        data=data or {},
        token=token,
    )
    try:
        response = messaging.send(message)
        print('Successfully sent message:', response)
        return response
    except Exception as e:
        print('Error sending message:', e)
        return None
