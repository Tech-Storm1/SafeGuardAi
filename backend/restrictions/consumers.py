import json
from channels.generic.websocket import AsyncWebsocketConsumer

class SyncConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.device_id = self.scope['url_route']['kwargs']['device_id']
        self.group_name = f"sync_{self.device_id}"

        # Join group
        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()
        print(f"Device {self.device_id} connected for sync.")

    async def disconnect(self, close_code):
        # Leave group
        await self.channel_layer.group_discard(
            self.group_name,
            self.channel_name
        )

    # Receive message from room group
    async def sync_message(self, event):
        message = event['message']

        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'sync',
            'message': message
        }))

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user_id = self.scope['url_route']['kwargs']['user_id']
        self.group_name = f"chat_user_{self.user_id}"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )
        await self.accept()
        print(f"User {self.user_id} connected to chat.")

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        from asgiref.sync import sync_to_async
        from .models import ChatMessage
        from django.contrib.auth.models import User
        
        data = json.loads(text_data)
        receiver_id = data.get('receiver_id')
        content = data.get('content')

        if receiver_id and content:
            # Save to DB asynchronously
            try:
                sender = await sync_to_async(User.objects.get)(id=self.user_id)
                receiver = await sync_to_async(User.objects.get)(id=receiver_id)
                msg = await sync_to_async(ChatMessage.objects.create)(
                    sender=sender, 
                    receiver=receiver, 
                    content=content
                )
                
                payload = {
                    'type': 'chat_message',
                    'message': {
                        'id': msg.id,
                        'sender': sender.id,
                        'receiver': receiver.id,
                        'content': content,
                        'timestamp': msg.timestamp.isoformat()
                    }
                }
                
                # Send to receiver's group
                await self.channel_layer.group_send(f"chat_user_{receiver_id}", payload)
                # Send back to sender's group to sync across their tabs
                await self.channel_layer.group_send(self.group_name, payload)
            except Exception as e:
                print("Error saving message:", e)

    async def chat_message(self, event):
        message = event['message']
        await self.send(text_data=json.dumps({
            'type': 'chat',
            'message': message
        }))
