import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend_api.settings")
django.setup()

from django.contrib.auth.models import User
from restrictions.models import SchoolProfile

print("Existing Users:")
for u in User.objects.all():
    has_school = SchoolProfile.objects.filter(user=u).exists()
    print(f"User: {u.username}, Superuser: {u.is_superuser}, Is School: {has_school}")
    
# Let's create a school user if one doesn't exist
school_users = User.objects.filter(school_profile__isnull=False)
if not school_users.exists():
    print("\nCreating a default school user...")
    u = User.objects.create_user(username="schooladmin", password="schoolpassword123")
    SchoolProfile.objects.create(user=u, school_name="Default High School")
    print("Created user 'schooladmin' with password 'schoolpassword123'")
else:
    u = school_users.first()
    u.set_password("schoolpassword123")
    u.save()
    print(f"\nReset password for school user '{u.username}' to 'schoolpassword123'")
