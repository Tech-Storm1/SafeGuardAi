"""
ASGI config for backend_api project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from django.urls import path
from restrictions.consumers import SyncConsumer, ChatConsumer

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_api.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter([
            path("ws/sync/<str:device_id>/", SyncConsumer.as_asgi()),
            path("ws/chat/<int:user_id>/", ChatConsumer.as_asgi()),
        ])
    ),
})
