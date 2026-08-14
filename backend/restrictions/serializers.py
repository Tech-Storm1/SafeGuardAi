from rest_framework import serializers
from .models import (
    ChildProfile, RestrictedKeyword, RestrictedApp, 
    ActivityLog, AllowedApp, SchoolProfile, ChildReport, LearningProgress,
    AcademicMark, ChatMessage
)

class SchoolProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = SchoolProfile
        fields = ['id', 'school_name', 'address', 'contact_email']
        read_only_fields = ['id']

class AcademicMarkSerializer(serializers.ModelSerializer):
    child_name = serializers.CharField(source='child.name', read_only=True)
    school_name = serializers.CharField(source='school.school_name', read_only=True)

    class Meta:
        model = AcademicMark
        fields = ['id', 'child', 'child_name', 'school', 'school_name', 'exam_name', 'subject', 'marks_obtained', 'total_marks', 'created_at']
        read_only_fields = ['id', 'school', 'created_at']

class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id', 'sender', 'receiver', 'content', 'timestamp']
        read_only_fields = ['id', 'sender', 'timestamp']

class ChildReportSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source='school.school_name', read_only=True)
    child_name = serializers.CharField(source='child.name', read_only=True)
    class Meta:
        model = ChildReport
        fields = ['id', 'child', 'child_name', 'school', 'school_name', 'title', 'report_type', 'content', 'created_at']
        read_only_fields = ['id', 'created_at', 'school']

class LearningProgressSerializer(serializers.ModelSerializer):
    child_name = serializers.CharField(source='child.name', read_only=True)
    class Meta:
        model = LearningProgress
        fields = ['id', 'child', 'child_name', 'score', 'total_questions', 'completed_at']
        read_only_fields = ['id', 'completed_at']

class ChildProfileSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source='school.school_name', read_only=True)
    class Meta:
        model = ChildProfile
        fields = ['id', 'name', 'age', 'date_of_birth', 'device_id', 'is_monitoring_active', 'force_lock_down', 'school', 'school_name', 'created_at']
        read_only_fields = ['id', 'created_at']
        
    def create(self, validated_data):
        from datetime import date
        # Calculate age if DOB is provided
        dob = validated_data.get('date_of_birth')
        if dob:
            today = date.today()
            age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
            validated_data['age'] = age
            
        # Assign the parent automatically if not already provided (e.g. from viewset or school link)
        if 'parent' not in validated_data:
            validated_data['parent'] = self.context['request'].user
            
        return super().create(validated_data)


class RestrictedKeywordSerializer(serializers.ModelSerializer):
    added_by_name = serializers.CharField(source='added_by.username', read_only=True)
    class Meta:
        model = RestrictedKeyword
        fields = ['id', 'child', 'keyword', 'severity_level', 'category', 'added_by_name', 'created_at']
        read_only_fields = ['id', 'created_at', 'category']


class RestrictedAppSerializer(serializers.ModelSerializer):
    added_by_name = serializers.CharField(source='added_by.username', read_only=True)
    class Meta:
        model = RestrictedApp
        fields = ['id', 'child', 'app_name', 'is_blocked', 'severity_level', 'category', 'added_by_name', 'created_at']
        read_only_fields = ['id', 'created_at', 'category']


class AllowedAppSerializer(serializers.ModelSerializer):
    class Meta:
        model = AllowedApp
        fields = ['id', 'child', 'name', 'exe_path', 'unlock_score', 'created_at']
        read_only_fields = ['id', 'created_at']


class ActivityLogSerializer(serializers.ModelSerializer):
    child_name = serializers.CharField(source='child.name', read_only=True)
    class Meta:
        model = ActivityLog
        fields = [
            'id', 'child', 'child_name', 'timestamp', 'action_taken', 
            'details', 'screenshot_url', 'matched_keyword', 'matched_app'
        ]
        read_only_fields = ['id', 'timestamp']


class RestrictionItemSerializer(serializers.Serializer):
    name = serializers.CharField()
    level = serializers.IntegerField()

class AllowedAppItemSerializer(serializers.Serializer):
    name = serializers.CharField()
    exe_path = serializers.CharField()
    unlock_score = serializers.IntegerField(default=0)

class ClientSyncSerializer(serializers.Serializer):
    """
    Serializer optimized for the Python Desktop Client to 
    quickly fetch all rules for its device_id in one request.
    """
    is_monitoring_active = serializers.BooleanField()
    force_lock_down = serializers.BooleanField()
    keywords = RestrictionItemSerializer(many=True)
    apps = RestrictionItemSerializer(many=True)
    allowed_apps = AllowedAppItemSerializer(many=True)
