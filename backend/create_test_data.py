import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend_api.settings")
django.setup()

from django.contrib.auth.models import User
from restrictions.models import ChildProfile, RestrictedApp, RestrictedKeyword

# Create a test parent user
parent, created = User.objects.get_or_create(username='test_parent', email='parent@example.com')
if created:
    parent.set_password('parent123')
    parent.save()
    print("Created test parent user.")

# Create the specific test device profile expected by main.py
child, created = ChildProfile.objects.get_or_create(
    device_id='test_device_1',
    defaults={'parent': parent, 'name': 'Test Child PC', 'is_monitoring_active': True}
)

if created:
    print("Created ChildProfile: test_device_1")
else:
    print("ChildProfile test_device_1 already exists.")

# Ensure some sample restrictions exist
RestrictedApp.objects.get_or_create(child=child, app_name='notepad.exe', defaults={'is_blocked': True})
RestrictedKeyword.objects.get_or_create(child=child, keyword='facebook', defaults={'severity_level': 3})
RestrictedKeyword.objects.get_or_create(child=child, keyword='youtube', defaults={'severity_level': 2})
RestrictedKeyword.objects.get_or_create(child=child, keyword='proxy', defaults={'severity_level': 3})

print("Database seeded with test_device_1, test apps, and test keywords!")
