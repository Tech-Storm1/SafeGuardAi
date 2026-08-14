from django.db import models
from django.contrib.auth.models import User

class SchoolProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='school_profile')
    school_name = models.CharField(max_length=255)
    address = models.TextField(blank=True, null=True)
    contact_email = models.EmailField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.school_name

class ChildProfile(models.Model):
    """Profile for the child being monitored"""
    parent = models.ForeignKey(User, on_delete=models.CASCADE, related_name='children')
    school = models.ForeignKey(SchoolProfile, null=True, blank=True, on_delete=models.SET_NULL, related_name='students')
    name = models.CharField(max_length=100)
    date_of_birth = models.DateField(null=True, blank=True)
    age = models.IntegerField(default=10, help_text="Age of the child for AI safety filtering (can be calculated from DOB)")
    device_id = models.CharField(max_length=255, unique=True, help_text="Unique hardware ID of the child's PC")
    fcm_token = models.CharField(max_length=512, null=True, blank=True, help_text="Firebase Cloud Messaging token for push notifications")
    is_monitoring_active = models.BooleanField(default=True)
    force_lock_down = models.BooleanField(default=False, help_text="If true, the client will immediately show the lock screen")
    timer_end = models.DateTimeField(null=True, blank=True, help_text="Desktop timer end time")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} (Age: {self.age}, Parent: {self.parent.username})"

class ChildReport(models.Model):
    """Academic or behavioral reports from the school"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='reports')
    school = models.ForeignKey(SchoolProfile, on_delete=models.CASCADE, related_name='reports_issued')
    title = models.CharField(max_length=200)
    report_type = models.CharField(max_length=50, choices=[('Academic', 'Academic'), ('Behavioral', 'Behavioral'), ('Other', 'Other')], default='Academic')
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.report_type} Report: {self.title} for {self.child.name}"

class AcademicMark(models.Model):
    """Academic marks for tests and exams uploaded by the school"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='academic_marks')
    school = models.ForeignKey(SchoolProfile, on_delete=models.CASCADE, related_name='marks_issued')
    exam_name = models.CharField(max_length=200)
    subject = models.CharField(max_length=100)
    marks_obtained = models.FloatField()
    total_marks = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.subject} - {self.exam_name} ({self.child.name})"

class ChatMessage(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_messages')
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"From {self.sender.username} to {self.receiver.username} at {self.timestamp}"

class LearningProgress(models.Model):
    """Stores the results of AI generated learning games"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='learning_progress')
    score = models.IntegerField()
    total_questions = models.IntegerField()
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-completed_at']

    def __str__(self):
        return f"{self.child.name} - Score: {self.score}/{self.total_questions}"

class RestrictedKeyword(models.Model):
    """Words or phrases that are blocked across the system"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='restricted_keywords')
    keyword = models.CharField(max_length=100)
    severity_level = models.IntegerField(default=1, choices=[
        (1, 'Low - Warning Only'),
        (2, 'Medium - Close App'),
        (3, 'High - Lock System')
    ])
    added_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='keywords_added')
    category = models.CharField(max_length=50, choices=[('Academic', 'Academic'), ('General', 'General')], default='General')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['child', 'keyword']

    def __str__(self):
        return self.keyword

class RestrictedApp(models.Model):
    """Specific windows/applications that are blocked (e.g., 'chrome.exe' or 'Task Manager')"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='restricted_apps')
    app_name = models.CharField(max_length=255, help_text="Executable name or Window Title")
    is_blocked = models.BooleanField(default=True)
    severity_level = models.IntegerField(default=2, choices=[
        (1, 'Low - Warning Only'),
        (2, 'Medium - Close App'),
        (3, 'High - Lock System')
    ])
    added_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='apps_added')
    category = models.CharField(max_length=50, choices=[('Academic', 'Academic'), ('General', 'General')], default='General')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['child', 'app_name']

    def __str__(self):
        return self.app_name

class AllowedApp(models.Model):
    """Applications that ARE permitted to be shown on the Kiosk Desktop"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='allowed_apps')
    name = models.CharField(max_length=100, help_text="Display name for the app icon")
    exe_path = models.CharField(max_length=512, help_text="Full path to the executable or command")
    unlock_score = models.IntegerField(default=0, help_text="AI Tutor Score required to unlock this app")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['child', 'name']

    def __str__(self):
        return f"{self.name} ({self.child.name})"

class ActivityLog(models.Model):
    """Logs sent from the Python desktop client when a violation occurs"""
    child = models.ForeignKey(ChildProfile, on_delete=models.CASCADE, related_name='activity_logs')
    timestamp = models.DateTimeField(auto_now_add=True)
    
    ACTION_CHOICES = [
        ('WARNING', 'Warning/Detection'),
        ('APP_CLOSED', 'App Force Closed'),
        ('WINDOW_CLOSED', 'Window Closed'),
        ('SYSTEM_LOCKED', 'System Locked'),
        ('TAMPERING', 'Bypass Attempt')
    ]
    action_taken = models.CharField(max_length=20, choices=ACTION_CHOICES)
    
    details = models.TextField(help_text="JSON payload of detection details, OCR text, or app name")
    screenshot_url = models.URLField(blank=True, null=True, help_text="Link to uploaded screenshot evidence")
    
    # Optional references
    matched_keyword = models.ForeignKey(RestrictedKeyword, null=True, blank=True, on_delete=models.SET_NULL)
    matched_app = models.ForeignKey(RestrictedApp, null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.child.name} - {self.action_taken} at {self.timestamp}"
